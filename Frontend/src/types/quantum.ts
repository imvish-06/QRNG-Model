export interface Complex {
  real: number;
  imag: number;
}

export interface QuantumState {
  alpha: Complex;
  beta: Complex;
  norm: number;
  theta: number;
  phi: number;
  globalPhase: number;
  probAlpha: number;
  probBeta: number;
  timestamp: Date;
  notes?: string;
}

export interface BlochVector {
  x: number;
  y: number;
  z: number;
}

export interface ExpectationValues {
  x: number;
  y: number;
  z: number;
}

export interface ValidationResult {
  isValid: boolean;
  message: string;
  norm: number;
}
