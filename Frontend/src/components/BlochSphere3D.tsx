import { Canvas } from "@react-three/fiber";
import { OrbitControls, Line, Sphere, Html } from "@react-three/drei";
import { BlochVector } from "@/types/quantum";
import * as THREE from "three";

interface BlochSphere3DProps {
  vector: BlochVector;
  className?: string;
}

const BlochSphereScene = ({ vector }: { vector: BlochVector }) => {
  // Create axis lines
  const xAxis: [number, number, number][] = [[-1.2, 0, 0], [1.2, 0, 0]];
  const yAxis: [number, number, number][] = [[0, -1.2, 0], [0, 1.2, 0]];
  const zAxis: [number, number, number][] = [[0, 0, -1.2], [0, 0, 1.2]];
  
  // State vector
  const stateVector: [number, number, number][] = [
    [0, 0, 0],
    [vector.x, vector.y, vector.z],
  ];

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <pointLight position={[-10, -10, -5]} intensity={0.5} />

      {/* Bloch sphere */}
      <Sphere args={[1, 32, 32]}>
        <meshStandardMaterial color="#10b981" opacity={0.1} transparent wireframe />
      </Sphere>

      {/* Axes */}
      <Line points={xAxis} color="red" lineWidth={2} />
      <Line points={yAxis} color="green" lineWidth={2} />
      <Line points={zAxis} color="blue" lineWidth={2} />

      {/* Axis labels */}
      <Html position={[1.3, 0, 0]}>
        <div className="text-red-500 font-bold text-sm">X</div>
      </Html>
      <Html position={[0, 1.3, 0]}>
        <div className="text-green-500 font-bold text-sm">Y</div>
      </Html>
      <Html position={[0, 0, 1.3]}>
        <div className="text-blue-500 font-bold text-sm">Z</div>
      </Html>

      {/* State poles */}
      <Html position={[0, 0, 1.1]}>
        <div className="text-primary font-bold">|0⟩</div>
      </Html>
      <Html position={[0, 0, -1.1]}>
        <div className="text-primary font-bold">|1⟩</div>
      </Html>

      {/* State vector */}
      <Line points={stateVector} color="#10b981" lineWidth={3} />
      
      {/* State point */}
      <Sphere args={[0.06, 16, 16]} position={[vector.x, vector.y, vector.z]}>
        <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.5} />
      </Sphere>

      <OrbitControls enablePan={false} enableZoom={true} minDistance={2} maxDistance={5} />
    </>
  );
};

export const BlochSphere3D = ({ vector, className = "" }: BlochSphere3DProps) => {
  return (
    <div className={`w-full h-full ${className}`}>
      <Canvas camera={{ position: [2, 2, 2], fov: 50 }}>
        <BlochSphereScene vector={vector} />
      </Canvas>
    </div>
  );
};
