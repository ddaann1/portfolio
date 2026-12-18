import { memo, useEffect, useRef } from 'react';

/**
 * Monochrome scroll-drawn optical rangefinder ink sketch (Anidoodle-inspired).
 * Uses native IntersectionObserver + CSS stroke-dashoffset (zero GSAP bundle cost).
 */
export const AnidoodleInkMark = memo(function AnidoodleInkMark() {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const paths = Array.from(svg.querySelectorAll<SVGGeometryElement>('.ink-stroke'));
    paths.forEach((p, idx) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
      p.style.transition = `stroke-dashoffset 1.15s cubic-bezier(0.22, 1, 0.36, 1) ${idx * 140}ms`;
    });

    if (typeof IntersectionObserver === 'undefined') {
      paths.forEach((p) => {
        p.style.strokeDashoffset = '0';
      });
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          paths.forEach((p) => {
            p.style.strokeDashoffset = '0';
          });
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.1 }
    );

    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 220 96"
      fill="none"
      aria-hidden="true"
      className="h-16 w-40 text-[var(--tinta)] opacity-85"
    >
      <path
        className="ink-stroke"
        d="M14 28 C14 17, 19 14, 34 14 L52 14 M168 14 L188 14 C202 14, 206 18, 206 30 M206 66 C206 78, 201 82, 187 82 L166 82 M52 82 L32 82 C18 82, 14 77, 14 64"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle
        className="ink-stroke"
        cx="110"
        cy="48"
        r="24"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        className="ink-stroke"
        d="M110 31 C119 31, 127 39, 127 48 C127 57, 119 65, 110 65 C101 65, 93 57, 93 48"
        stroke="#A1A1AA"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        className="ink-stroke"
        d="M66 48 L80 48 M140 48 L154 48 M110 16 L110 22 M110 74 L110 80"
        stroke="#A1A1AA"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
});
