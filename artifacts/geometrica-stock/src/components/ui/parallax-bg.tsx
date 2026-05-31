import { useEffect, useState } from 'react';

export function ParallaxBg() {
  const [particles, setParticles] = useState<{ id: number; left: number; top: number; delay: number; duration: number; size: number }[]>([]);

  useEffect(() => {
    const newParticles = Array.from({ length: 20 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 10 + Math.random() * 20,
      size: 2 + Math.random() * 4,
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
      <div className="absolute inset-0 bg-background opacity-90 mix-blend-multiply" />
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            radial-gradient(circle at 15% 50%, rgba(20, 216, 255, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 85% 30%, rgba(92, 225, 230, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 50% 80%, rgba(255, 181, 71, 0.05) 0%, transparent 40%)
          `
        }}
      />
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle"
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
