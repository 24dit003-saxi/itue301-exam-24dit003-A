import { useEffect, useRef, useState } from 'react';

export default function ParcelCursorFollower() {
  const parcelRef = useRef(null);
  const [trail, setTrail] = useState([]);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let lastTrailTime = 0;
    let rafId = 0;
    let trailCounter = 0;

    function onMouseMove(e) {
      targetX = e.clientX;
      targetY = e.clientY;

      const now = performance.now();
      if (now - lastTrailTime > 55) {
        lastTrailTime = now;
        trailCounter += 1;
        const dotId = trailCounter;
        const x = e.clientX;
        const y = e.clientY;
        setTrail((prev) => [...prev.slice(-9), { id: dotId, x, y }]);
        window.setTimeout(() => {
          setTrail((prev) => prev.filter((dot) => dot.id !== dotId));
        }, 480);
      }
    }

    function animate() {
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      currentX += dx * 0.2;
      currentY += dy * 0.2;

      const tilt = Math.max(-18, Math.min(18, dx * 0.45));
      if (parcelRef.current) {
        parcelRef.current.style.transform = `translate3d(${currentX + 16}px, ${currentY + 14}px, 0) rotate(${tilt.toFixed(1)}deg)`;
      }
      rafId = window.requestAnimationFrame(animate);
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div className="cursor-stage" aria-hidden="true">
      {trail.map((dot) => (
        <span
          key={dot.id}
          className="cursor-trail-dot"
          style={{ left: `${dot.x}px`, top: `${dot.y}px` }}
        />
      ))}
      <div ref={parcelRef} className="cursor-parcel">
        <svg width="34" height="34" viewBox="0 0 40 40" fill="none">
          {/* Little wings on the flying parcel */}
          <path d="M5 17C1 13 2 9 8 11L12 15" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M35 17C39 13 38 9 32 11L28 15" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Cute 3D Parcel Box */}
          <polygon points="20,6 33,13 20,20 7,13" fill="#fde68a" stroke="#d97706" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="7,13 20,20 20,33 7,26" fill="#f59e0b" stroke="#b45309" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="33,13 20,20 20,33 33,26" fill="#fbbf24" stroke="#b45309" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Tape ribbon */}
          <polygon points="17,7.5 23,10.5 14,15.5 8,12.5" fill="#ffffff" fillOpacity="0.7" />
        </svg>
      </div>
    </div>
  );
}
