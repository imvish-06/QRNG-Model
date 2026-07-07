# backend/models.py
import numpy as np
import zlib
import torch
import torch.nn as nn
from Crypto.Cipher import AES
from Crypto.Util import Counter

# ---- constants (keep in sync with frontend env) ----
WINDOW_SIZE = 256
STRIDE = 64

# ---- Model defs (copy of what you used in notebook) ----
class SmallTransformerAE(nn.Module):
    def __init__(self, seq_len=WINDOW_SIZE, d_model=128, nhead=4, num_layers=3, dim_feedforward=256, dropout=0.2):
        super().__init__()
        self.seq_len = seq_len
        self.d_model = d_model
        self.input_proj = nn.Linear(1, d_model)
        encoder_layer = nn.TransformerEncoderLayer(d_model, nhead, dim_feedforward, dropout, batch_first=True)
        self.encoder = nn.TransformerEncoder(encoder_layer, num_layers=num_layers)
        self.latent = nn.Sequential(nn.AdaptiveAvgPool1d(1), nn.Flatten(), nn.Linear(d_model, d_model//2), nn.ReLU())
        self.decoder_latent = nn.Linear(d_model//2, d_model * seq_len)
        self.output_proj = nn.Linear(d_model, 1)

    def forward(self, x):
        B = x.size(0)
        x_in = x.unsqueeze(-1)               # (B, seq_len, 1)
        h = self.input_proj(x_in)            # (B, seq_len, d_model)
        h_enc = self.encoder(h)              # (B, seq_len, d_model)
        pooled = self.latent(h_enc.transpose(1,2))  # (B, d_model//2)
        dec = self.decoder_latent(pooled).view(B, self.seq_len, self.d_model)
        out = self.output_proj(dec).squeeze(-1)     # (B, seq_len)
        return torch.sigmoid(out)

class CompactVAE(nn.Module):
    def __init__(self, seq_len=WINDOW_SIZE, hidden_dim=256, latent_dim=32):
        super().__init__()
        self.seq_len = seq_len
        self.encoder = nn.Sequential(
            nn.Linear(seq_len, hidden_dim),
            nn.ReLU(),
            nn.Linear(hidden_dim, hidden_dim//2),
            nn.ReLU()
        )
        self.fc_mu = nn.Linear(hidden_dim//2, latent_dim)
        self.fc_logvar = nn.Linear(hidden_dim//2, latent_dim)
        self.decoder = nn.Sequential(
            nn.Linear(latent_dim, hidden_dim//2),
            nn.ReLU(),
            nn.Linear(hidden_dim//2, seq_len),
            nn.Sigmoid()
        )

    def reparameterize(self, mu, logvar):
        std = torch.exp(0.5 * logvar)
        eps = torch.randn_like(std)
        return mu + eps * std

    def forward(self, x):
        h = self.encoder(x)
        mu = self.fc_mu(h)
        logvar = self.fc_logvar(h)
        z = self.reparameterize(mu, logvar)
        return self.decoder(z), mu, logvar

class VAEWrapper(nn.Module):
    def __init__(self, vae):
        super().__init__()
        self.vae = vae
    def forward(self, x):
        recon, _, _ = self.vae(x)
        return recon

# ---- helpers ----
def sliding_windows(sequence, window_size=WINDOW_SIZE, stride=STRIDE):
    out = []
    L = sequence.shape[0]
    start = 0
    while start + window_size <= L:
        out.append(sequence[start:start+window_size])
        start += stride
    return out

def shannon_entropy_window(win):
    vals, counts = np.unique((win*255).astype(np.uint8), return_counts=True)
    probs = counts / counts.sum()
    return float(-np.sum(probs * np.log2(probs + 1e-12)))

def compression_ratio_window(win):
    b = (win * 255).astype(np.uint8).tobytes()
    comp = zlib.compress(b)
    return len(comp) / max(1, len(b))

# ---- main predictor used by the FastAPI app ----
def predict_sample(sample_bytes_or_uint8,
                   window_size=WINDOW_SIZE,
                   stride=STRIDE,
                   ae_model=None,
                   vae_model_wrapper=None,
                   ensemble_clf=None,
                   device=torch.device("cpu"),
                   ensemble_thr=0.5):
    """
    Input: sample_bytes_or_uint8: either bytes or numpy uint8 array
    Returns dictionary with per-window probs, ensemble prob and label
    Requires: ae_model (torch), vae_model_wrapper (torch), optional sklearn ensemble_clf
    """

    # convert to np.uint8 array
    if isinstance(sample_bytes_or_uint8, (bytes, bytearray)):
        arr = np.frombuffer(sample_bytes_or_uint8, dtype=np.uint8)
    else:
        arr = np.array(sample_bytes_or_uint8, dtype=np.uint8)

    # basic input checks
    if arr.size == 0:
        return {"error": "input empty"}

    # if shorter than one window, pad by repeating (handle single-element arrays safely)
    if arr.size < window_size:
        # tile needs positive repeat count; ensure len(arr) > 0
        rep = np.tile(arr, int(np.ceil(window_size / max(1, arr.size))))
        arr = rep[:window_size]

    # sliding windows
    windows = sliding_windows(arr, window_size=window_size, stride=stride)
    if len(windows) == 0:
        return {"error": "no windows produced (input too short)"}

    # normalize windows to [0,1]
    Xw = np.stack(windows, axis=0).astype(np.float32) / 255.0

    # sanity: require models
    if ae_model is None or vae_model_wrapper is None:
        return {"error": "models not provided"}

    # move models to device and eval
    ae_model.to(device).eval()
    vae_model_wrapper.to(device).eval()

    ae_errors = []
    vae_errors = []

    with torch.no_grad():
        batch = 128
        for i in range(0, len(Xw), batch):
            xb = torch.tensor(Xw[i:i+batch], dtype=torch.float32, device=device)
            # transformer AE output shape (B, seq)
            ae_out = ae_model(xb).cpu()
            bx = xb.cpu()
            # compute per-window MSE (mean over time dimension)
            recon_err = ((bx - ae_out) ** 2).mean(dim=1).numpy()
            ae_errors.extend(recon_err.tolist())

            # VAE reconstruction
            vae_out = vae_model_wrapper(xb).cpu()
            v_err = ((bx - vae_out) ** 2).mean(dim=1).numpy()
            vae_errors.extend(v_err.tolist())

    # convert to numpy float arrays (safe)
    ae_errors = np.array(ae_errors, dtype=float)
    vae_errors = np.array(vae_errors, dtype=float)

    # features: AE_err, VAE_err, entropy, compression
    ent = np.array([shannon_entropy_window(w) for w in Xw])
    comp = np.array([compression_ratio_window(w) for w in Xw])
    F = np.stack([ae_errors, vae_errors, ent, comp], axis=1)

    # ensemble probability per-window (if ensemble available)
    if ensemble_clf is not None:
        try:
            per_window_probs = ensemble_clf.predict_proba(F)[:,1]
            sample_prob = float(per_window_probs.mean())
        except Exception:
            # fallback: normalize AE errors using np.ptp (NumPy 2.0-safe)
            denom = float(np.ptp(ae_errors))
            if denom <= 0:
                denom = 1.0
            per_window_probs = (ae_errors - ae_errors.min()) / (denom + 1e-12)
            sample_prob = float(per_window_probs.mean())
    else:
        # fallback: normalize AE errors using np.ptp (NumPy 2.0-safe)
        denom = float(np.ptp(ae_errors))
        if denom <= 0:
            denom = 1.0
        per_window_probs = (ae_errors - ae_errors.min()) / (denom + 1e-12)
        sample_prob = float(per_window_probs.mean())

    label = int(sample_prob >= ensemble_thr)

    return {
        "n_windows": len(Xw),
        "ae_errors_mean": float(ae_errors.mean()) if ae_errors.size else 0.0,
        "vae_errors_mean": float(vae_errors.mean()) if vae_errors.size else 0.0,
        "ensemble_sample_prob": float(sample_prob),
        "ensemble_label": int(label),
        "per_window_probs": per_window_probs.tolist()
    }
