// Programmatic 60fps smooth scroll for anchor links and "Voltar ao topo".
// Leaves mouse wheel and touch scrolling 100% on the browser's native GPU compositor thread
// so scrolling never blocks on main-thread JS.

export class SmoothScrollController {
  private rafId = 0;
  private animStartY = 0;
  private animDelta = 0;
  private animStartTime = 0;
  private animDuration = 600;
  private attached = false;

  attach() {
    if (this.attached) return;
    this.attached = true;
    window.addEventListener('wheel', this.stop, { passive: true });
    window.addEventListener('touchstart', this.stop, { passive: true });
    window.addEventListener('mousedown', this.onMouseDown, { passive: true });
    window.addEventListener('keydown', this.onKeyDown, { passive: true });
  }

  detach() {
    if (!this.attached) return;
    this.attached = false;
    this.stop();
    window.removeEventListener('wheel', this.stop);
    window.removeEventListener('touchstart', this.stop);
    window.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('keydown', this.onKeyDown);
  }

  stop = () => {
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  };

  scrollTo(rawTargetY: number) {
    this.stop();
    const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const target = Math.max(0, Math.min(maxY, rawTargetY));
    const startY = window.scrollY;
    const delta = target - startY;
    const distance = Math.abs(delta);
    if (distance < 2) return;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      window.scrollTo({ top: target, left: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }

    this.animStartY = startY;
    this.animDelta = delta;
    this.animStartTime = performance.now();
    this.animDuration = Math.min(820, Math.max(420, distance * 0.3));
    this.rafId = window.requestAnimationFrame(this.tick);
  }

  private onMouseDown = (e: MouseEvent) => {
    if (e.clientX >= document.documentElement.clientWidth) {
      this.stop();
    }
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (
      e.key === 'PageDown' ||
      e.key === 'PageUp' ||
      e.key === 'Home' ||
      e.key === 'End' ||
      e.key === 'ArrowDown' ||
      e.key === 'ArrowUp' ||
      (e.key === ' ' &&
        !(document.activeElement instanceof HTMLInputElement) &&
        !(document.activeElement instanceof HTMLTextAreaElement))
    ) {
      this.stop();
    }
  };

  private tick = (now: number) => {
    const progress = Math.min(1, (now - this.animStartTime) / this.animDuration);
    const eased =
      progress < 0.5
        ? 8 * progress * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 4) / 2;
    const nextY = this.animStartY + this.animDelta * eased;
    window.scrollTo({ top: nextY, left: 0, behavior: 'instant' as ScrollBehavior });

    if (progress < 1) {
      this.rafId = window.requestAnimationFrame(this.tick);
    } else {
      this.rafId = 0;
    }
  };
}
