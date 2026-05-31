import { useEffect, useState } from 'react';
import { animate } from 'framer-motion';

export function AnimatedCounter({ 
  value, 
  duration = 1.5,
  formatter = (val: number) => Math.round(val).toLocaleString('pt-BR')
}: { 
  value: number; 
  duration?: number;
  formatter?: (val: number) => string;
}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const controls = animate(0, value, {
      duration,
      ease: "easeOut",
      onUpdate(v) {
        setCount(v);
      }
    });
    return () => controls.stop();
  }, [value, duration]);

  return <span>{formatter(count)}</span>;
}
