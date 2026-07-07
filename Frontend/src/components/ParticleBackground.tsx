import { useEffect, useState } from "react";

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  type: 'atom' | 'proton';
}

export const ParticleBackground = () => {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const particleCount = 30;
    const newParticles: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      newParticles.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 4 + 2,
        duration: Math.random() * 20 + 15,
        delay: Math.random() * 5,
        type: Math.random() > 0.5 ? 'atom' : 'proton'
      });
    }

    setParticles(newParticles);
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute animate-float"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            animationDuration: `${particle.duration}s`,
            animationDelay: `${particle.delay}s`,
          }}
        >
          {particle.type === 'atom' ? (
            <div className="relative w-full h-full">
              <div className="absolute inset-0 rounded-full bg-primary/20 blur-sm" />
              <div className="absolute inset-0 rounded-full border border-primary/40" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1/3 h-1/3 rounded-full bg-primary/60" />
            </div>
          ) : (
            <div className="relative w-full h-full">
              <div className="absolute inset-0 rounded-full bg-accent/30 blur-sm animate-pulse" style={{ animationDuration: '3s' }} />
              <div className="absolute inset-0 rounded-full bg-accent/50" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
