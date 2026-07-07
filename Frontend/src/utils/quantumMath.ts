import { Complex, QuantumState, BlochVector, ExpectationValues, ValidationResult } from "@/types/quantum";

export const parseComplex = (input: string): Complex => {
  const trimmed = input.trim().replace(/\s+/g, "");
  
  // Handle pure imaginary (i or -i)
  if (trimmed === "i") return { real: 0, imag: 1 };
  if (trimmed === "-i") return { real: 0, imag: -1 };
  
  // Handle coefficient followed by i (e.g., "0.5i", "-0.3i")
  const imagOnlyMatch = trimmed.match(/^([+-]?\d*\.?\d+)i$/);
  if (imagOnlyMatch) {
    return { real: 0, imag: parseFloat(imagOnlyMatch[1]) };
  }
  
  // Handle complex number (e.g., "0.5+0.3i", "0.7-0.2i")
  const complexMatch = trimmed.match(/^([+-]?\d*\.?\d+)([+-]\d*\.?\d+)i$/);
  if (complexMatch) {
    return {
      real: parseFloat(complexMatch[1]),
      imag: parseFloat(complexMatch[2]),
    };
  }
  
  // Handle real number only
  const realMatch = trimmed.match(/^([+-]?\d*\.?\d+)$/);
  if (realMatch) {
    return { real: parseFloat(realMatch[1]), imag: 0 };
  }
  
  throw new Error("Invalid complex number format");
};

export const complexMagnitude = (c: Complex): number => {
  return Math.sqrt(c.real * c.real + c.imag * c.imag);
};

export const complexConjugate = (c: Complex): Complex => {
  return { real: c.real, imag: -c.imag };
};

export const complexMultiply = (a: Complex, b: Complex): Complex => {
  return {
    real: a.real * b.real - a.imag * b.imag,
    imag: a.real * b.imag + a.imag * b.real,
  };
};

export const complexPhase = (c: Complex): number => {
  return Math.atan2(c.imag, c.real);
};

export const validateQuantumState = (alpha: Complex, beta: Complex): ValidationResult => {
  const norm = complexMagnitude(alpha) ** 2 + complexMagnitude(beta) ** 2;
  const tolerance = 0.001;
  
  if (Math.abs(norm - 1) < tolerance) {
    return {
      isValid: true,
      message: "Valid quantum state! Normalization: " + norm.toFixed(6),
      norm,
    };
  }
  
  return {
    isValid: false,
    message: `Not normalized. Current norm: ${norm.toFixed(6)}. Use 'Normalize' to fix.`,
    norm,
  };
};

export const normalizeQuantumState = (alpha: Complex, beta: Complex): { alpha: Complex; beta: Complex } => {
  const norm = Math.sqrt(complexMagnitude(alpha) ** 2 + complexMagnitude(beta) ** 2);
  
  if (norm === 0) {
    return { alpha: { real: 1, imag: 0 }, beta: { real: 0, imag: 0 } };
  }
  
  return {
    alpha: { real: alpha.real / norm, imag: alpha.imag / norm },
    beta: { real: beta.real / norm, imag: beta.imag / norm },
  };
};

export const computeBlochAngles = (alpha: Complex, beta: Complex): { theta: number; phi: number } => {
  const probAlpha = complexMagnitude(alpha) ** 2;
  const theta = 2 * Math.acos(Math.sqrt(probAlpha));
  
  const betaPhase = complexPhase(beta);
  const alphaPhase = complexPhase(alpha);
  const phi = betaPhase - alphaPhase;
  
  return { theta, phi };
};

export const computeBlochVector = (theta: number, phi: number): BlochVector => {
  return {
    x: Math.sin(theta) * Math.cos(phi),
    y: Math.sin(theta) * Math.sin(phi),
    z: Math.cos(theta),
  };
};

export const computeExpectationValues = (alpha: Complex, beta: Complex): ExpectationValues => {
  // Normalize first
  const { alpha: normAlpha, beta: normBeta } = normalizeQuantumState(alpha, beta);
  
  // Compute Pauli expectation values
  const alphaConj = complexConjugate(normAlpha);
  const betaConj = complexConjugate(normBeta);
  
  // <X> = 2 * Re(alpha* * beta)
  const alphaBeta = complexMultiply(alphaConj, normBeta);
  const x = 2 * alphaBeta.real;
  
  // <Y> = 2 * Im(alpha* * beta)
  const y = 2 * alphaBeta.imag;
  
  // <Z> = |alpha|^2 - |beta|^2
  const z = complexMagnitude(normAlpha) ** 2 - complexMagnitude(normBeta) ** 2;
  
  return { x, y, z };
};

export const computeFidelityToZero = (alpha: Complex, beta: Complex): number => {
  // Fidelity to |0⟩ is |alpha|^2
  const { alpha: normAlpha } = normalizeQuantumState(alpha, beta);
  return complexMagnitude(normAlpha) ** 2;
};

export const createQuantumState = (alpha: Complex, beta: Complex, notes?: string): QuantumState => {
  const { alpha: normAlpha, beta: normBeta } = normalizeQuantumState(alpha, beta);
  const { theta, phi } = computeBlochAngles(normAlpha, normBeta);
  const norm = complexMagnitude(alpha) ** 2 + complexMagnitude(beta) ** 2;
  
  return {
    alpha,
    beta,
    norm,
    theta,
    phi,
    globalPhase: complexPhase(alpha),
    probAlpha: complexMagnitude(alpha) ** 2,
    probBeta: complexMagnitude(beta) ** 2,
    timestamp: new Date(),
    notes,
  };
};

export const formatComplex = (c: Complex): string => {
  if (c.imag === 0) return c.real.toFixed(4);
  if (c.real === 0) return `${c.imag.toFixed(4)}i`;
  const sign = c.imag >= 0 ? "+" : "";
  return `${c.real.toFixed(4)}${sign}${c.imag.toFixed(4)}i`;
};
