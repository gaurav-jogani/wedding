import { useEffect, useState } from 'react';

// Falling rose petals across the whole page (generated client-side so they're random each visit).
export default function Petals() {
  const [petals, setPetals] = useState([]);

  useEffect(() => {
    setPetals(
      Array.from({ length: 22 }, (_, id) => ({
        id,
        left: `${Math.random() * 100}%`,
        animationDuration: `${10 + Math.random() * 13}s`,
        animationDelay: `${-Math.random() * 22}s`,
        opacity: 0.35 + Math.random() * 0.48,
        transform: `scale(${0.55 + Math.random() * 0.8})`,
      })),
    );
  }, []);

  return (
    <div id="petal-layer" aria-hidden="true">
      {petals.map(({ id, ...style }) => (
        <i key={id} className="petal" style={style} />
      ))}
    </div>
  );
}
