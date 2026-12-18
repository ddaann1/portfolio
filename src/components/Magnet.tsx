import { memo, useRef, type ReactNode } from 'react';

interface MagnetProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

/**
 * Zero-reflow Magnet wrapper: caches bounding box on pointerenter so high-frequency
 * pointermove events (120-1000Hz) never trigger synchronous layout recalculations.
 */
export const Magnet = memo(function Magnet({
  children,
  strength = 0.24,
  className = '',
}: MagnetProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const rectRef = useRef<{ cx: number; cyDoc: number } | null>(null);
  const reducedRef = useRef<boolean | null>(null);

  const handleEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !wrapRef.current) return;
    if (reducedRef.current === null) {
      reducedRef.current = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    }
    if (reducedRef.current) return;
    const r = wrapRef.current.getBoundingClientRect();
    rectRef.current = {
      cx: r.left + r.width * 0.5,
      cyDoc: r.top + window.scrollY + r.height * 0.5,
    };
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !wrapRef.current || reducedRef.current) return;
    if (!rectRef.current) {
      handleEnter(e);
      if (!rectRef.current) return;
    }
    const dx = (e.clientX - rectRef.current.cx) * strength;
    const dy = (e.clientY + window.scrollY - rectRef.current.cyDoc) * strength;
    wrapRef.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleLeave = () => {
    rectRef.current = null;
    if (!wrapRef.current) return;
    wrapRef.current.style.transform = 'translate3d(0, 0, 0)';
  };

  return (
    <div
      ref={wrapRef}
      className={`magnet-wrap ${className}`}
      onPointerEnter={handleEnter}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {children}
    </div>
  );
});
