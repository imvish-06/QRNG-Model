import { Card } from "@/components/ui/card";
import { AlertCircle, CheckCircle, Shield } from "lucide-react";

const Problem = () => {
  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto max-w-5xl animate-fade-in">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Problem Statement</h1>
          <p className="text-xl text-muted-foreground">
            Addressing Critical Security Challenges in Quantum Random Number Generation
          </p>
        </div>

        <Card className="p-8 mb-8 gradient-card">
          <div className="flex items-start gap-4 mb-6">
            <AlertCircle className="w-8 h-8 text-destructive flex-shrink-0 mt-1" />
            <div>
              <h2 className="text-2xl font-bold mb-4">The Challenge</h2>
              <p className="text-lg leading-relaxed mb-4">
                Quantum Random Number Generators (QRNGs) are essential for cryptographic security, 
                relying on the inherent unpredictability of quantum phenomena. However, environmental 
                noise, hardware imperfections, and systematic biases can compromise the randomness 
                and security of these systems.
              </p>
              <p className="text-lg leading-relaxed">
                Current monitoring systems lack real-time validation capabilities and comprehensive 
                statistical analysis, leaving critical security vulnerabilities undetected until 
                potentially catastrophic failures occur in cryptographic implementations.
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-8 mb-8">
          <div className="flex items-start gap-4 mb-6">
            <Shield className="w-8 h-8 text-primary flex-shrink-0 mt-1" />
            <div>
              <h2 className="text-2xl font-bold mb-4">Our Solution: Green Mantis</h2>
              <p className="text-lg leading-relaxed mb-4">
                Green Mantis provides a comprehensive quantum state validation platform that combines 
                real-time monitoring, interactive visualization, and AI-powered analysis to ensure 
                the integrity of quantum systems. Our approach leverages advanced computational 
                techniques to detect subtle biases and anomalies that traditional methods miss.
              </p>
              <p className="text-lg leading-relaxed">
                By mapping quantum states geometrically and applying sophisticated statistical 
                analysis, we enable researchers and security professionals to validate quantum 
                operations with unprecedented precision and confidence.
              </p>
            </div>
          </div>
        </Card>

        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-6 text-center">Why It Matters</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="p-6 text-center">
              <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-destructive/10 flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-destructive" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Security Risks</h3>
              <p className="text-sm text-muted-foreground">
                Biased QRNGs can compromise cryptographic keys, enabling potential attacks on 
                secure communications and data protection systems.
              </p>
            </Card>

            <Card className="p-6 text-center">
              <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Real-time Detection</h3>
              <p className="text-sm text-muted-foreground">
                Our AI monitoring solution identifies anomalies immediately, preventing 
                compromised data from entering production systems.
              </p>
            </Card>

            <Card className="p-6 text-center">
              <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-accent/10 flex items-center justify-center">
                <Shield className="w-6 h-6 text-accent" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Statistical Validation</h3>
              <p className="text-sm text-muted-foreground">
                Comprehensive analysis including normalization checks, fidelity measurements, 
                and historical tracking ensures system integrity.
              </p>
            </Card>
          </div>
        </div>

        <Card className="p-8 gradient-card">
          <h2 className="text-2xl font-bold mb-4">Technical Abstract</h2>
          <div className="space-y-4 text-lg leading-relaxed">
            <p>
              Green Mantis implements a multi-layered approach to quantum state validation:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>
                <strong>Amplitude Validation:</strong> Real-time normalization verification ensuring 
                |α|² + |β|² = 1 with configurable tolerance thresholds
              </li>
              <li>
                <strong>Geometric Mapping:</strong> Visual representation of quantum states 
                enabling intuitive visualization of state evolution and decoherence
              </li>
              <li>
                <strong>Statistical Analysis:</strong> Computation of expectation values ⟨X⟩, ⟨Y⟩, 
                ⟨Z⟩ and fidelity measurements against standard basis states
              </li>
              <li>
                <strong>Historical Tracking:</strong> Temporal analysis of quantum state sequences 
                for pattern detection and anomaly identification
              </li>
              <li>
                <strong>Export Capabilities:</strong> Comprehensive report generation including 
                visualizations, raw data, and statistical summaries for audit trails
              </li>
            </ul>
            <p>
              The platform operates entirely client-side, ensuring data privacy while providing 
              professional-grade analysis tools accessible to both researchers and security 
              professionals.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Problem;
