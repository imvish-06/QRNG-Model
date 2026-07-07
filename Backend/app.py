
# backend/app.py
import json
import re
import logging
from pathlib import Path
from typing import Optional, Union

import joblib
import torch
from fastapi import FastAPI, File, Form, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from models import (
    SmallTransformerAE,
    CompactVAE,
    VAEWrapper,
    predict_sample,
    WINDOW_SIZE,
    STRIDE,
)

# ---------------------
# Logging
# ---------------------
logger = logging.getLogger("uvicorn.error")

# ---------------------
# Config / Globals
# ---------------------
MODEL_DIR = Path(__file__).parent / "models_qrng"
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

app = FastAPI(title="QubitValidator API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# load models on startup
transformer_ae = None
vae_wrapper = None
ensemble_clf = None
best_thr = 0.5


# -----------------------
# Helper functions for robust checkpoint loading
# -----------------------
def extract_state_dict(ckpt):
    """
    Given a loaded checkpoint object (torch.load(...)), return a raw state_dict
    by handling common packaging patterns.
    """
    if isinstance(ckpt, dict):
        for key in ("state_dict", "model_state_dict", "model_state", "model"):
            if key in ckpt and isinstance(ckpt[key], dict):
                return ckpt[key]

        sample_keys = list(ckpt.keys())[:10]
        if sample_keys and all(isinstance(k, str) for k in sample_keys):
            return ckpt

    return ckpt


def strip_prefix_if_needed(state_dict, prefix="module."):
    """
    Remove a prefix such as 'module.' from all keys if any keys start with it.
    """
    any_prefixed = any(k.startswith(prefix) for k in state_dict.keys())
    if not any_prefixed:
        return state_dict
    new_sd = {}
    for k, v in state_dict.items():
        new_key = k[len(prefix) :] if k.startswith(prefix) else k
        new_sd[new_key] = v
    return new_sd


def safe_load_state_dict(model, ckpt_path):
    """
    Try to load a checkpoint robustly:
      1. torch.load
      2. extract nested state-dict if present
      3. strip common prefix 'module.' if needed
      4. call load_state_dict(..., strict=False)
    Returns the load result object (with missing_keys/unexpected_keys) and the final state_dict used.
    """
    raw = torch.load(ckpt_path, map_location=DEVICE)
    sd = extract_state_dict(raw)

    if not isinstance(sd, dict):
        raise RuntimeError(f"Loaded checkpoint from {ckpt_path} does not contain a state-dict-like object.")

    sd = strip_prefix_if_needed(sd, prefix="module.")
    res = model.load_state_dict(sd, strict=False)
    return res, sd


# -----------------------
# Model loading
# -----------------------
def _load():
    """
    Load transformer AE, VAE, optional ensemble classifier and threshold.
    Designed to be robust to slightly-different checkpoint formats.
    """
    global transformer_ae, vae_wrapper, ensemble_clf, best_thr

    transformer_ae = SmallTransformerAE(seq_len=WINDOW_SIZE)
    vae = CompactVAE(seq_len=WINDOW_SIZE)
    vae_wrapper = VAEWrapper(vae)

    ae_path = MODEL_DIR / "transformer_ae.pt"
    vae_path = MODEL_DIR / "vae.pt"

    # Transformer AE
    if ae_path.exists():
        try:
            print(f"Loading Transformer AE checkpoint from: {ae_path}")
            res_ae, used_sd = safe_load_state_dict(transformer_ae, ae_path)
            print("Transformer AE load result:")
            print("  missing_keys (len):", len(res_ae.missing_keys))
            print("  unexpected_keys (len):", len(res_ae.unexpected_keys))
            if res_ae.missing_keys:
                print("  Missing keys sample:", res_ae.missing_keys[:10])
            if res_ae.unexpected_keys:
                print("  Unexpected keys sample:", res_ae.unexpected_keys[:10])

            if len(res_ae.missing_keys) > 0 and len(res_ae.missing_keys) / max(1, len(used_sd)) > 0.2:
                print(
                    "WARNING: A large fraction of keys are missing for Transformer AE. "
                    "This likely indicates model architecture mismatch with the checkpoint."
                )
        except Exception as e:
            raise RuntimeError(f"Failed to load transformer AE checkpoint: {e}")
    else:
        raise FileNotFoundError(f"{ae_path} not found. Please place transformer_ae.pt in {MODEL_DIR}")

    # VAE
    if vae_path.exists():
        try:
            print(f"Loading VAE checkpoint from: {vae_path}")
            res_vae, used_sd = safe_load_state_dict(vae, vae_path)
            print("VAE load result:")
            print("  missing_keys (len):", len(res_vae.missing_keys))
            print("  unexpected_keys (len):", len(res_vae.unexpected_keys))
            if res_vae.missing_keys:
                print("  Missing keys sample:", res_vae.missing_keys[:10])
            if res_vae.unexpected_keys:
                print("  Unexpected keys sample:", res_vae.unexpected_keys[:10])

            if len(res_vae.missing_keys) > 0 and len(res_vae.missing_keys) / max(1, len(used_sd)) > 0.2:
                print("WARNING: A large fraction of keys are missing for VAE. This likely indicates mismatch.")
        except Exception as e:
            raise RuntimeError(f"Failed to load VAE checkpoint: {e}")
    else:
        raise FileNotFoundError(f"{vae_path} not found. Please place vae.pt in {MODEL_DIR}")

    transformer_ae.to(DEVICE).eval()
    vae_wrapper.to(DEVICE).eval()

    # Ensemble classifier (optional)
    ensemble_path = MODEL_DIR / "ensemble_rf.joblib"
    if ensemble_path.exists():
        try:
            ensemble_clf = joblib.load(ensemble_path)
            print(f"Ensemble classifier loaded from {ensemble_path}")
        except Exception as e:
            print(f"Warning: failed to load ensemble classifier: {e}")
            ensemble_clf = None
    else:
        ensemble_clf = None
        print("No ensemble classifier found (ensemble_rf.joblib) -- continuing without it.")

    # threshold
    thr_path = MODEL_DIR / "ensemble_best_thr.json"
    if thr_path.exists():
        try:
            raw = json.load(open(thr_path, "r"))
            best_thr = float(raw.get("best_thr", 0.5))
            print("Loaded ensemble best threshold:", best_thr)
        except Exception:
            print("Warning: failed to parse ensemble_best_thr.json; using default thr=0.5")
            best_thr = 0.5
    else:
        best_thr = 0.5
        print("No ensemble_best_thr.json found; using default thr=0.5")


# call load on startup (and print diagnostics)
_load()


# -----------------------
# API endpoints
# -----------------------
@app.get("/health")
def health():
    return {"status": "ok", "device": str(DEVICE)}


@app.post("/predict")
async def predict(
    file: Optional[Union[UploadFile, str]] = File(None),
    hex_string: Optional[str] = Form(None),
    return_verbose: bool = Form(False),
):
    """
    Accept either an uploaded file (multipart) OR a hex string via form.
    This endpoint:
     - tolerates an empty 'file' field (some clients include it empty)
     - will try to interpret a string 'file' as hex (best-effort)
     - prefers UploadFile bytes if provided
     - returns clear HTTP 400/500 errors and logs internal exceptions
    """
    try:
        raw_bytes = None

        # 1) UploadFile -> read raw bytes
        if isinstance(file, UploadFile):
            try:
                raw_bytes = await file.read()
            except Exception as e:
                logger.exception("Failed to read uploaded file")
                raise HTTPException(status_code=400, detail=f"Failed to read uploaded file: {e}")

        # 2) If file is provided as a non-empty string, try parse as hex
        elif isinstance(file, str):
            if file.strip() == "":
                # empty string -> treat as not provided
                file = None
            else:
                s = re.sub(r"\s+", "", file)
                try:
                    raw_bytes = bytes.fromhex(s)
                except Exception:
                    raw_bytes = None  # fall through to hex_string

        # 3) If no bytes yet, try hex_string form field
        if raw_bytes is None and hex_string is not None and hex_string.strip() != "":
            s = re.sub(r"\s+", "", hex_string)
            try:
                raw_bytes = bytes.fromhex(s)
            except Exception as e:
                logger.debug("Invalid hex_string provided", exc_info=e)
                raise HTTPException(status_code=400, detail=f"hex_string could not be parsed as hex: {e}")

        # 4) If still no bytes -> client didn't provide valid input
        if raw_bytes is None:
            raise HTTPException(status_code=400, detail="No valid file or hex_string provided. Provide a file upload or a hex_string (hex-encoded bytes).")

        # Basic length guard to avoid downstream errors when input is too short to form windows
        # Adjust MIN_BYTES to match your expected sample size (e.g., 1024 if dataset samples are 1024 bytes)
        MIN_BYTES = max(1, WINDOW_SIZE)  # recommend at least WINDOW_SIZE bytes to produce windows
        if len(raw_bytes) < MIN_BYTES:
            # Instead of hard failing you can choose to pad/repeat — here we return a clear 400.
            raise HTTPException(status_code=400, detail=f"Input too short ({len(raw_bytes)} bytes). At least {MIN_BYTES} bytes required to form windows.")

        # Call the prediction helper
        try:
            result = predict_sample(
                sample_bytes_or_uint8=raw_bytes,
                window_size=WINDOW_SIZE,
                stride=STRIDE,
                ae_model=transformer_ae,
                vae_model_wrapper=vae_wrapper,
                ensemble_clf=ensemble_clf,
                device=DEVICE,
                ensemble_thr=best_thr,
            )
        except HTTPException:
            # If predict_sample raised an HTTPException, re-raise
            raise
        except Exception as e:
            logger.exception("Error inside predict_sample")
            raise HTTPException(status_code=500, detail=f"Internal error evaluating sample: {e}")

        if not return_verbose:
            return {"label": result.get("ensemble_label", None), "prob": result.get("ensemble_sample_prob", None), "n_windows": result.get("n_windows", None)}

        return result

    except HTTPException:
        # re-raise HTTPException so FastAPI/uvicorn returns the expected response
        raise
    except Exception as e:
        logger.exception("Unhandled exception in /predict endpoint")
        raise HTTPException(status_code=500, detail=f"Unexpected server error: {e}")
