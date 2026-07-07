import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Download, AlertCircle, CheckCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";
import html2canvas from "html2canvas";
import {
  parseComplex,
  validateQuantumState,
  normalizeQuantumState,
  computeBlochAngles,
  computeBlochVector,
  formatComplex,
  createQuantumState,
} from "@/utils/quantumMath";
import { Complex } from "@/types/quantum";

type PredictResult = {
  n_windows?: number;
  ae_errors_mean?: number;
  vae_errors_mean?: number;
  ensemble_sample_prob?: number;
  ensemble_label?: number;
  per_window_probs?: number[];
  error?: string;
};

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const API_BASE = API_URL.endsWith("/") ? API_URL.slice(0, -1) : API_URL;

// --- helper to compute mean safely ---
const mean = (arr?: number[]) => {
  if (!arr || arr.length === 0) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
};

const QubitValidator: React.FC = () => {
  const [alphaInput, setAlphaInput] = useState("0.707");
  const [betaInput, setBetaInput] = useState("0.707");
  const [alpha, setAlpha] = useState<Complex>({ real: 0.707, imag: 0 });
  const [beta, setBeta] = useState<Complex>({ real: 0.707, imag: 0 });
  const [validationMessage, setValidationMessage] = useState("");
  const [isValid, setIsValid] = useState(false);

  // backend interaction
  const [hexString, setHexString] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [predictResult, setPredictResult] = useState<PredictResult | null>(null);

  // latency + timestamp
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [lastResultTimestamp, setLastResultTimestamp] = useState<string | null>(null);

  const safeGetHistory = () => {
    try {
      const raw = localStorage.getItem("quantumHistory");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const handleValidate = () => {
    try {
      const parsedAlpha = parseComplex(alphaInput);
      const parsedBeta = parseComplex(betaInput);

      setAlpha(parsedAlpha);
      setBeta(parsedBeta);

      const result = validateQuantumState(parsedAlpha, parsedBeta);
      setValidationMessage(result.message || (result.isValid ? "Valid quantum state" : "Invalid state"));
      setIsValid(Boolean(result.isValid));

      if (result.isValid) {
        toast.success("Valid quantum state!");

        // Save to history with timestamp
        const state = {
          ...createQuantumState(parsedAlpha, parsedBeta),
          timestamp: new Date().toISOString(),
        };
        const history = safeGetHistory();
        history.push(state);
        localStorage.setItem("quantumHistory", JSON.stringify(history));
      } else {
        toast.error("Quantum state invalid (not normalized or invalid phase).");
      }
    } catch (err) {
      console.error(err);
      setValidationMessage("Error: Invalid complex number format");
      setIsValid(false);
      toast.error("Invalid input format");
    }
  };

  const handleNormalize = () => {
    try {
      const parsedAlpha = parseComplex(alphaInput);
      const parsedBeta = parseComplex(betaInput);

      const normalized = normalizeQuantumState(parsedAlpha, parsedBeta);

      setAlpha(normalized.alpha);
      setBeta(normalized.beta);
      setAlphaInput(formatComplex(normalized.alpha));
      setBetaInput(formatComplex(normalized.beta));

      const result = validateQuantumState(normalized.alpha, normalized.beta);
      setValidationMessage(result.message || "State normalized");
      setIsValid(Boolean(result.isValid ?? true));

      toast.success("State normalized successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Error normalizing state");
      setValidationMessage("Error normalizing state");
      setIsValid(false);
    }
  };

  const handleDownloadPNG = async () => {
    try {
      const element = document.getElementById("visualization-container");
      if (!element) {
        toast.error("Visualization area not found");
        return;
      }

      const canvas = await html2canvas(element);
      const link = document.createElement("a");
      link.download = `quantum-state-${Date.now()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      toast.success("PNG exported successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Error exporting PNG");
    }
  };

  const handleDownloadHTML = () => {
    try {
      const { theta, phi } = computeBlochAngles(alpha, beta);
      const probAlpha = alpha.real ** 2 + alpha.imag ** 2;
      const probBeta = beta.real ** 2 + beta.imag ** 2;

      const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Quantum State Report - ${new Date().toISOString()}</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; }
    h1 { color: #10b981; }
    .section { margin: 20px 0; padding: 15px; background: #f9fafb; border-radius: 8px; }
    .label { font-weight: bold; color: #374151; }
    .value { color: #111827; font-family: monospace; }
  </style>
</head>
<body>
  <h1>Quantum State Validation Report</h1>
  <div class="section">
    <h2>State Amplitudes</h2>
    <p><span class="label">α (Alpha):</span> <span class="value">${formatComplex(alpha)}</span></p>
    <p><span class="label">β (Beta):</span> <span class="value">${formatComplex(beta)}</span></p>
  </div>
  <div class="section">
    <h2>Probabilities</h2>
    <p><span class="label">|α|²:</span> <span class="value">${probAlpha.toFixed(8)}</span></p>
    <p><span class="label">|β|²:</span> <span class="value">${probBeta.toFixed(8)}</span></p>
  </div>
  <div class="section">
    <h2>Geometric Coordinates</h2>
    <p><span class="label">θ (Theta):</span> <span class="value">${theta.toFixed(6)} rad (${(theta * 180 / Math.PI).toFixed(4)}°)</span></p>
    <p><span class="label">φ (Phi):</span> <span class="value">${phi.toFixed(6)} rad (${(phi * 180 / Math.PI).toFixed(4)}°)</span></p>
  </div>
  <div class="section">
    <h2>Validation</h2>
    <p><span class="label">Status:</span> <span class="value">${validationMessage}</span></p>
    <p><span class="label">Timestamp:</span> <span class="value">${new Date().toISOString()}</span></p>
  </div>
</body>
</html>`;

      const blob = new Blob([html], { type: "text/html" });
      const link = document.createElement("a");
      link.download = `quantum-state-report-${Date.now()}.html`;
      link.href = URL.createObjectURL(blob);
      link.click();

      toast.success("HTML report exported!");
    } catch (err) {
      console.error(err);
      toast.error("Error exporting HTML");
    }
  };

  // call backend predict endpoint (with latency measuring)
  const callPredictAPI = async (opts?: { useFile?: boolean }) => {
    setLoading(true);
    setPredictResult(null);
    setLatencyMs(null);
    setLastResultTimestamp(null);

    try {
      const form = new FormData();

      if (opts?.useFile && file) {
        form.append("file", file, file.name);
      } else {
        // send hex string (strip whitespace)
        form.append("hex_string", (hexString || "").replace(/\s+/g, ""));
      }
      // ask verbose for full info
      form.append("return_verbose", "true");

      // start timer
      const t0 = performance.now();
      const res = await fetch(`${API_BASE}/predict`, {
        method: "POST",
        body: form,
      });
      const t1 = performance.now();

      // compute latency
      const tookMs = Math.max(0, t1 - t0);
      setLatencyMs(tookMs);
      setLastResultTimestamp(new Date().toISOString());

      const data = await res.json();
      if (!res.ok) {
        const err = data?.error || data?.detail || JSON.stringify(data);
        toast.error(`Predict error: ${err}`);
        setPredictResult({ error: String(err) });
      } else {
        setPredictResult(data);
        toast.success("Prediction received");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network or server error");
      setPredictResult({ error: "Network/server error" });
    } finally {
      setLoading(false);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    if (f) setHexString(""); // clear hex if file selected
  };

  // compute display values for the ensemble probability and UI buckets
  const computeDisplayProb = (r: PredictResult | null) => {
    if (!r) return 0;
    if (typeof r.ensemble_sample_prob === "number" && !Number.isNaN(r.ensemble_sample_prob)) {
      return Math.max(0, Math.min(1, r.ensemble_sample_prob));
    }
    if (r.per_window_probs && r.per_window_probs.length > 0) {
      return Math.max(0, Math.min(1, mean(r.per_window_probs)));
    }
    return 0;
  };

  const displayProb = computeDisplayProb(predictResult);

  // bucket thresholds (tune these if you want)
  const NORMAL_THRESHOLD = 0.40;
  const BORDERLINE_THRESHOLD = 0.70;

  let bucketLabel = "Normal";
  let bucketColor = "bg-emerald-500";
  if (displayProb >= BORDERLINE_THRESHOLD) {
    bucketLabel = "Anomaly";
    bucketColor = "bg-rose-500";
  } else if (displayProb >= NORMAL_THRESHOLD) {
    bucketLabel = "Borderline";
    bucketColor = "bg-amber-400";
  }

  const { theta, phi } = computeBlochAngles(alpha, beta);
  const blochVector = computeBlochVector(theta, phi);
  const probAlpha = alpha.real ** 2 + alpha.imag ** 2;
  const probBeta = beta.real ** 2 + beta.imag ** 2;

  // helper for copying result JSON (include latency/timestamp)
  const copyResultJson = () => {
    if (!predictResult) return;
    const payload = {
      ...(predictResult as object),
      latencyMs,
      lastResultTimestamp,
      displayProb,
      bucketLabel,
    };
    navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    toast.success("Result copied to clipboard");
  };

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-8 animate-fade-in">
          <h1 className="text-4xl font-bold mb-2">Randomness Validator</h1>
          <p className="text-lg text-muted-foreground mb-8">Interactive quantum state validation and visualization</p>
        </div>

        <div className="max-w-3xl mx-auto">
          {/* input + validation card */}
          <Card className="p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">State Amplitudes</h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="alpha">α (Alpha) - Complex Amplitude</Label>
                <Input id="alpha" value={alphaInput} onChange={(e) => setAlphaInput(e.target.value)} placeholder="e.g., 0.707, 0.5+0.5i, i" className="mt-1" />
                <p className="text-xs text-muted-foreground mt-1">Formats: 0.5, 0.5i, 0.5+0.3i, 0.5-0.3i</p>
              </div>

              <div>
                <Label htmlFor="beta">β (Beta) - Complex Amplitude</Label>
                <Input id="beta" value={betaInput} onChange={(e) => setBetaInput(e.target.value)} placeholder="e.g., 0.707, 0.5+0.5i, i" className="mt-1" />
              </div>

              <div className="flex gap-2">
                <Button onClick={handleValidate} className="flex-1">
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Validate
                </Button>
                <Button onClick={handleNormalize} variant="outline" className="flex-1">
                  <Sparkles className="mr-2 h-4 w-4" />
                  Normalize
                </Button>
              </div>

              {validationMessage && (
                <Alert variant={isValid ? "default" : "destructive"}>
                  {isValid ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                  <AlertDescription>{validationMessage}</AlertDescription>
                </Alert>
              )}
            </div>
          </Card>

          {/* backend test card */}
          <Card className="p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">QRNG Anomaly Detection (Backend)</h2>

            <div className="space-y-3">
              <div>
                <Label htmlFor="hex">Hex string (or upload file below)</Label>
                <Input
                  id="hex"
                  value={hexString}
                  onChange={(e) => {
                    setHexString(e.target.value);
                    setFile(null);
                  }}
                  placeholder="Paste hex string (no 0x). Need >= 512 hex chars (256 bytes) for full windows."
                  className="mt-1"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Tip: hex length must be at least <strong>512 characters</strong> to produce 256-byte windows.
                </p>
              </div>

              <div>
                <Label htmlFor="file">Or upload raw bytes file</Label>
                <input id="file" type="file" onChange={onFileChange} className="mt-2" />
                {file && <div className="text-xs mt-1">Selected: {file.name} ({file.size} bytes)</div>}
              </div>

              <div className="flex gap-2 mt-3">
                <Button
                  onClick={() => {
                    if (file) {
                      callPredictAPI({ useFile: true });
                    } else {
                      callPredictAPI({ useFile: false });
                    }
                  }}
                  disabled={loading}
                  className="flex-1"
                >
                  {loading ? "Checking..." : "Check Randomness"}
                </Button>

                <Button
                  onClick={() => {
                    setPredictResult(null);
                    setHexString("");
                    setFile(null);
                    setLatencyMs(null);
                    setLastResultTimestamp(null);
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  Clear
                </Button>
              </div>

              {/* show result */}
              {predictResult && (
                <div className="mt-4">
                  {predictResult.error ? (
                    <Alert variant="destructive">
                      <AlertDescription>{predictResult.error}</AlertDescription>
                    </Alert>
                  ) : (
                    <Card className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm text-muted-foreground">Ensemble probability</div>
                          <div className="text-2xl font-bold">{(displayProb * 100).toFixed(2)}%</div>
                          <div className="text-sm">Label: {predictResult.ensemble_label === 1 ? "Anomaly" : "Normal"}</div>
                          <div className="text-xs mt-1 text-muted-foreground">
                            Confidence: <strong>{bucketLabel}</strong>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-sm">Windows: {predictResult.n_windows}</div>
                          <div className="text-sm">AE mean err: {(predictResult.ae_errors_mean ?? 0).toFixed(5)}</div>
                          <div className="text-sm">VAE mean err: {(predictResult.vae_errors_mean ?? 0).toFixed(5)}</div>
                          <div className="text-sm mt-1">Latency: {latencyMs === null ? "—" : `${latencyMs.toFixed(1)} ms`}</div>
                          <div className="text-xs text-muted-foreground">{lastResultTimestamp ?? ""}</div>
                        </div>
                      </div>

                      {/* colored progress bar */}
                      <div className="mt-3">
                        <div className="w-full bg-slate-700 h-3 rounded overflow-hidden">
                          <div
                            className={`${bucketColor} h-3`}
                            style={{ width: `${Math.round(displayProb * 100)}%`, transition: "width 300ms ease" }}
                          />
                        </div>
                      </div>

                      {predictResult.per_window_probs && (
                        <div className="mt-3 text-sm">
                          <div className="text-muted-foreground">Per-window probs (first 32 shown):</div>
                          <pre className="text-xs overflow-auto max-h-40">{JSON.stringify(predictResult.per_window_probs.slice(0, 32), null, 2)}</pre>
                        </div>
                      )}

                      <div className="flex gap-2 mt-3">
                        <Button onClick={copyResultJson} variant="outline">
                          Copy JSON
                        </Button>
                      </div>
                    </Card>
                  )}
                </div>
              )}
            </div>
          </Card>

          {/* visualization card */}
          <Card id="visualization-container" className="p-6">
            <h2 className="text-xl font-semibold mb-4">Quantum State Properties</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">|α|²:</span>
                <span className="font-mono">{probAlpha.toFixed(6)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">|β|²:</span>
                <span className="font-mono">{probBeta.toFixed(6)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">θ (Theta):</span>
                <span className="font-mono">
                  {theta.toFixed(4)} rad ({(theta * 180 / Math.PI).toFixed(2)}°)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">φ (Phi):</span>
                <span className="font-mono">
                  {phi.toFixed(4)} rad ({(phi * 180 / Math.PI).toFixed(2)}°)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Vector X:</span>
                <span className="font-mono">{blochVector.x.toFixed(4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Vector Y:</span>
                <span className="font-mono">{blochVector.y.toFixed(4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Vector Z:</span>
                <span className="font-mono">{blochVector.z.toFixed(4)}</span>
              </div>
            </div>
          </Card>

          <div className="flex gap-2">
            <Button onClick={handleDownloadPNG} variant="outline" className="flex-1">
              <Download className="mr-2 h-4 w-4" />
              Export PNG
            </Button>
            <Button onClick={handleDownloadHTML} variant="outline" className="flex-1">
              <Download className="mr-2 h-4 w-4" />
              Export HTML
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QubitValidator;
