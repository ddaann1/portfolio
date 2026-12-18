// Browser compatibility bootstrap (imported first in main.tsx before Motion & Liquid Glass):
// On Safari/WebKit:
// - Disable Safari's buggy native `ScrollTimeline`/`ViewTimeline` so `motion/react` `useScroll`
//   uses its reliable JS scroll driver instead of freezing opacity/transforms on Safari.
// - Polyfill `CanvasRenderingContext2D.prototype.roundRect` / `Path2D.prototype.roundRect` for Safari 15.
// - Respects user `prefers-reduced-motion` natively (WCAG 2.3.3).

if (typeof window !== 'undefined') {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isSafari = /Safari/i.test(ua) && !/Chrome|Chromium|CriOS|Edg|OPR|Firefox|FxiOS/i.test(ua);

  // 1. Safari ScrollTimeline/ViewTimeline guard so motion/react useScroll never freezes in Safari
  if (isSafari) {
    try {
      const win = window as unknown as Record<string, unknown>;
      if ('ScrollTimeline' in win) {
        Object.defineProperty(win, 'ScrollTimeline', {
          value: undefined,
          configurable: true,
          writable: true,
        });
      }
      if ('ViewTimeline' in win) {
        Object.defineProperty(win, 'ViewTimeline', {
          value: undefined,
          configurable: true,
          writable: true,
        });
      }
    } catch {
      // Ignore if non-configurable in a locked-down browser environment
    }
  }

  // 4. Polyfill roundRect on CanvasRenderingContext2D and Path2D for older Safari (15.x)
  const drawRoundRect = function (
    this: CanvasRenderingContext2D | Path2D,
    x: number,
    y: number,
    w: number,
    h: number,
    radii?: number | DOMPointInit | Iterable<number | DOMPointInit>
  ) {
    const raw =
      typeof radii === 'number'
        ? radii
        : Array.isArray(radii)
        ? typeof radii[0] === 'number'
          ? radii[0]
          : 0
        : 0;
    const r = Math.max(0, Math.min(raw, Math.abs(w) / 2, Math.abs(h) / 2));
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    this.closePath();
  };

  if (
    typeof CanvasRenderingContext2D !== 'undefined' &&
    typeof CanvasRenderingContext2D.prototype.roundRect !== 'function'
  ) {
    CanvasRenderingContext2D.prototype.roundRect = drawRoundRect as CanvasRenderingContext2D['roundRect'];
  }
  if (typeof Path2D !== 'undefined' && typeof Path2D.prototype.roundRect !== 'function') {
    Path2D.prototype.roundRect = drawRoundRect as Path2D['roundRect'];
  }
}
