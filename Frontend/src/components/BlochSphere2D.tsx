import { BlochVector } from "@/types/quantum";
import { Card } from "@/components/ui/card";

interface BlochSphere2DProps {
  vector: BlochVector;
}

export const BlochSphere2D = ({ vector }: BlochSphere2DProps) => {
  const scale = 80; // SVG units
  const centerX = 100;
  const centerY = 100;
  
  // Project 3D vector to 2D (XZ plane)
  const x = vector.x * scale;
  const z = -vector.z * scale; // Flip Z for screen coordinates

  return (
    <Card className="p-4">
      <h3 className="text-sm font-semibold mb-2 text-center">2D Projection (XZ Plane)</h3>
      <svg viewBox="0 0 200 200" className="w-full h-auto">
        {/* Background circle */}
        <circle
          cx={centerX}
          cy={centerY}
          r={scale}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          opacity="0.3"
        />
        
        {/* Grid lines */}
        <line
          x1={centerX - scale}
          y1={centerY}
          x2={centerX + scale}
          y2={centerY}
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.2"
        />
        <line
          x1={centerX}
          y1={centerY - scale}
          x2={centerX}
          y2={centerY + scale}
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.2"
        />
        
        {/* Axes labels */}
        <text x={centerX + scale + 10} y={centerY + 5} fontSize="12" fill="currentColor">
          X
        </text>
        <text x={centerX - 5} y={centerY - scale - 10} fontSize="12" fill="currentColor">
          Z
        </text>
        
        {/* State vector */}
        <line
          x1={centerX}
          y1={centerY}
          x2={centerX + x}
          y2={centerY + z}
          stroke="hsl(var(--primary))"
          strokeWidth="3"
          markerEnd="url(#arrowhead)"
        />
        
        {/* State point */}
        <circle
          cx={centerX + x}
          cy={centerY + z}
          r="6"
          fill="hsl(var(--primary))"
        />
        
        {/* Arrow marker definition */}
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="10"
            refX="9"
            refY="3"
            orient="auto"
          >
            <polygon
              points="0 0, 10 3, 0 6"
              fill="hsl(var(--primary))"
            />
          </marker>
        </defs>
        
        {/* Pole labels */}
        <text x={centerX - 15} y={centerY - scale + 5} fontSize="14" fill="hsl(var(--primary))" fontWeight="bold">
          |0⟩
        </text>
        <text x={centerX - 15} y={centerY + scale + 15} fontSize="14" fill="hsl(var(--primary))" fontWeight="bold">
          |1⟩
        </text>
      </svg>
    </Card>
  );
};
