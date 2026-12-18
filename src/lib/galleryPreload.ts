import { ARCHIVE_PHOTOS, PROJECTS } from '@/data/portfolio';

let assetsWarmed = false;

/**
 * Gently pre-loads cover & archive WebPs one-by-one during browser idle slices
 * so initial scroll and 60fps+ animations never compete with simultaneous image decodes.
 */
export function warmGalleryAssets(): void {
  if (assetsWarmed || typeof window === 'undefined') return;
  assetsWarmed = true;

  const urls = [
    ...PROJECTS.map((p) => p.cover.webp || p.cover.jpg),
    ...ARCHIVE_PHOTOS.map((p) => p.webp || p.jpg),
  ];

  const scheduleIdle = (fn: () => void) => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (typeof win.requestIdleCallback === 'function') {
      win.requestIdleCallback(fn, { timeout: 2500 });
    } else {
      window.setTimeout(fn, 180);
    }
  };

  let idx = 0;
  const loadNext = () => {
    if (idx >= urls.length) return;
    const src = urls[idx++];
    const img = new Image();
    img.decoding = 'async';
    if ('fetchPriority' in img) {
      (img as HTMLImageElement & { fetchPriority: string }).fetchPriority = 'low';
    }
    const queueFollowing = () => scheduleIdle(loadNext);
    img.onload = queueFollowing;
    img.onerror = queueFollowing;
    img.src = src;
  };

  scheduleIdle(loadNext);
}
