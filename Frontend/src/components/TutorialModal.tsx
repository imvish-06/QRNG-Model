import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { HelpCircle } from "lucide-react";

export const TutorialModal = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" className="fixed bottom-6 right-6 h-12 w-12 rounded-full shadow-lg">
          <HelpCircle className="h-6 w-6" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">How to Use Green Mantis</DialogTitle>
          <DialogDescription>
            A comprehensive guide to quantum state validation and visualization
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 mt-4">
          <section>
            <h3 className="text-lg font-semibold mb-2">1. Understanding Qubits</h3>
            <p className="text-sm text-muted-foreground">
              A qubit is the fundamental unit of quantum information. It's represented by a complex
              superposition: |ψ⟩ = α|0⟩ + β|1⟩, where α and β are complex amplitudes satisfying
              |α|² + |β|² = 1.
            </p>
          </section>

          <section>
            <h3 className="text-lg font-semibold mb-2">2. Input Formats</h3>
            <p className="text-sm text-muted-foreground mb-2">
              The validator accepts various formats for complex numbers:
            </p>
            <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
              <li>Real numbers: 0.5, -0.3, 1</li>
              <li>Imaginary numbers: 0.5i, -0.3i, i</li>
              <li>Complex numbers: 0.5 + 0.3i, 0.7 - 0.2i</li>
            </ul>
          </section>

          <section>
            <h3 className="text-lg font-semibold mb-2">3. Validation Process</h3>
            <p className="text-sm text-muted-foreground">
              The system checks if |α|² + |β|² = 1. If not normalized, use the "Normalize" button
              to automatically adjust the amplitudes while preserving their relative phases.
            </p>
          </section>

          <section>
            <h3 className="text-lg font-semibold mb-2">4. Geometric Visualization</h3>
            <p className="text-sm text-muted-foreground mb-2">
              Quantum states are represented geometrically in 3D space:
            </p>
            <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
              <li>θ (theta): Polar angle (0 to π)</li>
              <li>φ (phi): Azimuthal angle (0 to 2π)</li>
              <li>North pole: |0⟩ state</li>
              <li>South pole: |1⟩ state</li>
            </ul>
          </section>

          <section>
            <h3 className="text-lg font-semibold mb-2">5. Dashboard Features</h3>
            <p className="text-sm text-muted-foreground">
              Track your quantum state history, view statistical analyses, and export comprehensive
              reports including 3D visualizations and computational data.
            </p>
          </section>

          <section>
            <h3 className="text-lg font-semibold mb-2">6. Export Options</h3>
            <p className="text-sm text-muted-foreground">
              Download PNG snapshots of visualizations, HTML reports, or complete analysis bundles
              for documentation and presentation purposes.
            </p>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
};
