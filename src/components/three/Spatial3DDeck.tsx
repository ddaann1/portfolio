import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { m } from 'motion/react';
import { softSound } from '@/lib/sound';

export interface SpatialDeckItem {
  id: string;
  title: string;
  webp: string;
  jpg: string;
  width: number;
  height: number;
  alt: string;
}

interface VirtualSlot<T extends SpatialDeckItem> {
  slotKey: string;
  slotIndex: number;
  realIndex: number;
  item: T;
}

export interface SpatialDeckController {
  step: (dir: -1 | 1) => void;
  goTo: (realIndex: number) => void;
}

export interface Spatial3DDeckProps<T extends SpatialDeckItem> {
  items: readonly T[];
  mode: 'landscape' | 'portrait';
  ariaLabel: string;
  cueText: string;
  onSelectItem: (item: T, realIndex: number) => void;
  onActiveChange: (realIndex: number, direction: -1 | 1) => void;
  onHoverChange?: (realIndex: number | null) => void;
  controllerRef?: React.MutableRefObject<SpatialDeckController | null>;
}

function clamp(v: number, min: number, max: number) {
  return v < min ? min : v > max ? max : v;
}

function Spatial3DDeckInner<T extends SpatialDeckItem>({
  items,
  mode,
  ariaLabel,
  cueText,
  onSelectItem,
  onActiveChange,
  onHoverChange,
  controllerRef,
}: Spatial3DDeckProps<T>) {
  const [hasRevealed, setHasRevealed] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const dimRefs = useRef<Array<HTMLDivElement | null>>([]);
  const sheenRefs = useRef<Array<HTMLDivElement | null>>([]);

  // Single unified 60-120fps physics state (zero React state churn during drag/glide!)
  const physRef = useRef({
    current: 0,
    target: 0,
    velocity: 0,
    velSmooth: 0,
    isDragging: false,
    entryProgress: 0,
    hoveredSlot: -1,
    hoverTiltX: 0,
    hoverTiltY: 0,
    hoverTiltTargetX: 0,
    hoverTiltTargetY: 0,
    stageW: 1200,
    stageH: 480,
    lastReported: 0,
    lastTime: 0,
    rafId: 0,
    isVisible: false,
  });

  const hoverLevelsRef = useRef<number[]>([]);
  const wasDraggedRef = useRef(false);
  const isFirstFilterRef = useRef(true);
  const wheelSnapTimerRef = useRef<number>(0);

  const shouldWrap = items.length >= 3;
  const filterKey = useMemo(() => items.map((i) => i.id).join('|'), [items]);

  const slots = useMemo<VirtualSlot<T>[]>(() => {
    if (items.length === 0) return [];
    const repeats = shouldWrap && items.length < 6 ? Math.ceil(6 / items.length) : 1;
    const list: VirtualSlot<T>[] = [];
    for (let r = 0; r < repeats; r++) {
      items.forEach((item, idx) => {
        list.push({
          slotKey: `${item.id}-r${r}`,
          slotIndex: list.length,
          realIndex: idx,
          item,
        });
      });
    }
    return list;
  }, [items, shouldWrap]);

  const slotsRef = useRef(slots);
  slotsRef.current = slots;

  const itemsCountRef = useRef(items.length);
  itemsCountRef.current = items.length;

  const shouldWrapRef = useRef(shouldWrap);
  shouldWrapRef.current = shouldWrap;

  const onActiveChangeRef = useRef(onActiveChange);
  onActiveChangeRef.current = onActiveChange;

  const onHoverChangeRef = useRef(onHoverChange);
  onHoverChangeRef.current = onHoverChange;

  // Compute collision-free responsive card dimensions directly from live stage metrics.
  // Sized to the full focused resting size so the center card renders at exact 1:1 scale (z = 0, scale = 1)
  // without GPU texture upscaling or sub-pixel blur.
  const getLayoutMetrics = useCallback(
    (stageW: number, stageH: number) => {
      const isCompact = stageW < 640;
      if (mode === 'landscape') {
        const cardW = isCompact
          ? clamp(stageW * 0.84, 276, 392)
          : clamp(Math.min(stageW * 0.49, stageH * 1.26), 392, 632);
        const spacing = cardW * (isCompact ? 1.02 : 1.04);
        const zDepth = isCompact ? 120 : 175;
        return { cardW, cardH: 0, maxPortraitW: 0, spacing, zDepth, isCompact };
      } else {
        const cardH = isCompact
          ? clamp(stageH * 0.82, 250, 348)
          : clamp(stageH * 0.87, 338, 458);
        const maxPortraitW = Math.min(cardH * 0.75, isCompact ? stageW * 0.68 : 368);
        // Guaranteed gap so adjacent 3:4 & 9:16 frames NEVER overlap or collide
        const spacing = maxPortraitW + (isCompact ? 34 : 56);
        const zDepth = isCompact ? 115 : 175;
        return { cardW: 0, cardH, maxPortraitW, spacing, zDepth, isCompact };
      }
    },
    [mode]
  );

  // Paint all 3D card transforms in a single hardware-composited pass
  const paintCards = useCallback(
    (dt: number) => {
      const p = physRef.current;
      const currentSlots = slotsRef.current;
      const totalSlots = currentSlots.length;
      if (totalSlots === 0) return false;

      const { cardW, cardH, maxPortraitW, spacing, zDepth, isCompact } = getLayoutMetrics(
        p.stageW,
        p.stageH
      );
      const wrap = shouldWrapRef.current && totalSlots > 3;
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      // Smooth staggered 3D depth bloom on entrance or filter change (0 -> 1)
      let needsMore = false;
      if (p.entryProgress < 1) {
        p.entryProgress = reducedMotion ? 1 : Math.min(1, p.entryProgress + dt * 2.5);
        if (p.entryProgress < 1) needsMore = true;
      }

      // Smooth swipe velocity for subtle 3D perspective flex (zero crooked rotateZ!)
      const kVel = 1 - Math.exp(-dt * 14);
      p.velSmooth += (p.velocity - p.velSmooth) * kVel;
      if (Math.abs(p.velSmooth) > 0.004) needsMore = true;

      // Smooth desktop 3D cursor tilt
      const kTilt = 1 - Math.exp(-dt * 14);
      p.hoverTiltX += (p.hoverTiltTargetX - p.hoverTiltX) * kTilt;
      p.hoverTiltY += (p.hoverTiltTargetY - p.hoverTiltY) * kTilt;
      if (
        Math.abs(p.hoverTiltX - p.hoverTiltTargetX) > 0.02 ||
        Math.abs(p.hoverTiltY - p.hoverTiltTargetY) > 0.02
      ) {
        needsMore = true;
      } else {
        p.hoverTiltX = p.hoverTiltTargetX;
        p.hoverTiltY = p.hoverTiltTargetY;
      }

      if (hoverLevelsRef.current.length !== totalSlots) {
        hoverLevelsRef.current = new Array(totalSlots).fill(0);
      }

      const kHover = 1 - Math.exp(-dt * 16);
      const maxVisibleDist = isCompact ? 1.85 : 2.7;
      const stageCenterX = Math.round(p.stageW * 0.5);
      const stageCenterY = Math.round(p.stageH * 0.55);

      for (let i = 0; i < totalSlots; i++) {
        const cardEl = cardRefs.current[i];
        if (!cardEl) continue;

        const slot = currentSlots[i];
        let offset = slot.slotIndex - p.current;
        if (wrap) {
          const half = totalSlots / 2;
          offset = ((((offset + half) % totalSlots) + totalSlots) % totalSlots) - half;
        }

        const absDist = Math.abs(offset);
        if (absDist > maxVisibleDist + 0.55) {
          cardEl.style.visibility = 'hidden';
          cardEl.style.opacity = '0';
          continue;
        }

        const isHovered = !p.isDragging && p.hoveredSlot === i;
        const hTarget = isHovered ? 1 : 0;
        let hCurr = hoverLevelsRef.current[i] + (hTarget - hoverLevelsRef.current[i]) * kHover;
        if (Math.abs(hCurr - hTarget) > 0.004) {
          needsMore = true;
        } else {
          hCurr = hTarget;
        }
        hoverLevelsRef.current[i] = hCurr;

        const focus = Math.max(0, 1 - absDist * 0.85);

        // Compute exact borderless aspect size snapped to even integer pixels for 1:1 raster sharpness
        const ratio = slot.item.width / Math.max(slot.item.height, 1);
        let rawW: number;
        let rawH: number;
        if (mode === 'landscape') {
          rawW = cardW;
          rawH = rawW / ratio;
        } else {
          rawH = cardH;
          rawW = rawH * ratio;
          if (rawW > maxPortraitW) {
            rawW = maxPortraitW;
            rawH = rawW / ratio;
          }
        }
        const w = Math.max(2, Math.round(rawW / 2) * 2);
        const h = Math.max(2, Math.round(rawH / 2) * 2);

        cardEl.style.width = `${w}px`;
        cardEl.style.height = `${h}px`;
        cardEl.style.left = `${stageCenterX - w / 2}px`;
        cardEl.style.top = `${stageCenterY - h / 2}px`;

        // Staggered center-outward 3D depth bloom on reveal & filter transitions
        const staggerDelay = Math.min(absDist * 0.14, 0.28);
        const localT = clamp((p.entryProgress - staggerDelay) / (1 - staggerDelay), 0, 1);
        const cardEase = 1 - Math.pow(1 - localT, 3);

        const x = offset * spacing;
        const y = (1 - cardEase) * 18;
        // Center card rests at z = 0 (zero perspective upscaling); side cards recede behind it (z < 0)
        const z = -Math.pow(absDist, 1.38) * zDepth - (1 - focus) * 68 + hCurr * 8 - (1 - cardEase) * 110;

        // Clean Museum CoverFlow angle (strictly level top/bottom: zero crooked rotateZ!)
        const baseRotY = -offset * (isCompact ? 22 : 25);
        const velFlexY = clamp(p.velSmooth * 1.5, -5.5, 5.5);
        const tiltY = isHovered ? p.hoverTiltY : 0;
        const tiltX = isHovered ? p.hoverTiltX : 0;
        const rotY = baseRotY + velFlexY + tiltY;

        // Never upscale above 1.0x so the GPU always samples down from full-resolution textures
        const scale = (0.81 + focus * 0.19) * (0.88 + 0.12 * cardEase);

        const edgeFade =
          absDist > maxVisibleDist - 0.55
            ? clamp(1 - (absDist - (maxVisibleDist - 0.55)) / 0.55, 0, 1)
            : 1;
        const cardOpacity = edgeFade * cardEase;

        cardEl.style.visibility = cardOpacity > 0.01 ? 'visible' : 'hidden';
        cardEl.style.opacity = cardOpacity.toFixed(3);
        cardEl.style.zIndex = String(Math.round(100 - absDist * 20 + hCurr * 10));

        const isSettledCenter =
          Math.abs(x) < 0.05 &&
          Math.abs(y) < 0.05 &&
          Math.abs(z) < 0.05 &&
          Math.abs(rotY) < 0.01 &&
          Math.abs(tiltX) < 0.01 &&
          Math.abs(scale - 1) < 0.0005;

        cardEl.style.transform = isSettledCenter
          ? 'translate3d(0px, 0px, 0px)'
          : `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) ` +
            `rotateY(${rotY.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg) ` +
            `scale3d(${scale.toFixed(4)}, ${scale.toFixed(4)}, 1)`;

        // Pure GPU opacity veil for off-axis depth separation (zero gray border)
        const dimEl = dimRefs.current[i];
        if (dimEl) {
          const dimOpacity = clamp((1 - focus) * 0.42 * (1 - hCurr * 0.78), 0, 0.46);
          dimEl.style.opacity = dimOpacity.toFixed(3);
        }

        // Subtle optical light sheen on desktop hover or swipe peak
        const sheenEl = sheenRefs.current[i];
        if (sheenEl) {
          const swipeSheen = clamp(Math.abs(p.velSmooth) * 0.045 * focus, 0, 0.12);
          const sheenAlpha = Math.max(hCurr * 0.18, swipeSheen);
          sheenEl.style.opacity = sheenAlpha.toFixed(3);
        }
      }

      return needsMore;
    },
    [getLayoutMetrics, mode]
  );

  // Unified 60-120fps rAF spring tick (sleeps at 0% CPU/GPU when settled)
  const startLoop = useCallback(() => {
    const p = physRef.current;
    if (p.rafId) return;
    p.lastTime = performance.now();

    const tick = (now: number) => {
      const dt = clamp((now - p.lastTime) * 0.001, 0.001, 0.05);
      p.lastTime = now;

      const prev = p.current;
      // Glued 1:1 tracking while dragging; crisp critically-damped glide on release
      const stiffness = p.isDragging ? 36 : 12.5;
      p.current += (p.target - p.current) * (1 - Math.exp(-dt * stiffness));
      p.velocity = (p.current - prev) / dt;

      // Report focused card index + swipe direction to filmstrip rail
      const count = itemsCountRef.current;
      if (count > 0) {
        const normalized = shouldWrapRef.current
          ? ((Math.round(p.current) % count) + count) % count
          : clamp(Math.round(p.current), 0, count - 1);
        if (normalized !== p.lastReported) {
          const dir: -1 | 1 = p.target >= prev ? 1 : -1;
          p.lastReported = normalized;
          onActiveChangeRef.current(normalized, dir);
        }
      }

      const cardsNeedMore = paintCards(dt);
      const motionActive =
        p.isDragging ||
        Math.abs(p.target - p.current) > 0.0004 ||
        Math.abs(p.velocity) > 0.003;

      if (motionActive || cardsNeedMore) {
        p.rafId = window.requestAnimationFrame(tick);
      } else {
        p.current = p.target;
        p.velocity = 0;
        p.velSmooth = 0;
        paintCards(0.016);
        p.rafId = 0;
      }
    };

    p.rafId = window.requestAnimationFrame(tick);
  }, [paintCards]);

  // Measure stage & paint immediately on layout
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const measure = () => {
      const r = el.getBoundingClientRect();
      physRef.current.stageW = Math.max(320, r.width);
      physRef.current.stageH = Math.max(280, r.height);
      paintCards(0.016);
    };

    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [paintCards, filterKey]);

  // Early viewport entrance observer (triggers centered 3D depth bloom)
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      physRef.current.isVisible = true;
      physRef.current.entryProgress = 1;
      setHasRevealed(true);
      startLoop();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        const wasVisible = physRef.current.isVisible;
        physRef.current.isVisible = entry.isIntersecting;
        if (entry.isIntersecting && !wasVisible) {
          setHasRevealed(true);
          startLoop();
        }
      },
      { rootMargin: '120px 0px 40px 0px', threshold: 0.01 }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (physRef.current.rafId) {
        window.cancelAnimationFrame(physRef.current.rafId);
        physRef.current.rafId = 0;
      }
      window.clearTimeout(wheelSnapTimerRef.current);
    };
  }, [startLoop]);

  // Centered 3D depth-bloom transition whenever category filter changes (never off-center!)
  useEffect(() => {
    const p = physRef.current;
    p.current = 0;
    p.target = 0;
    p.velocity = 0;
    p.velSmooth = 0;
    p.hoveredSlot = -1;
    p.lastReported = 0;
    if (isFirstFilterRef.current) {
      isFirstFilterRef.current = false;
    } else if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      p.entryProgress = 0;
    } else {
      p.entryProgress = 1;
    }
    onActiveChangeRef.current(0, 1);
    onHoverChangeRef.current?.(null);
    paintCards(0.016);
    startLoop();
  }, [filterKey, paintCards, startLoop]);

  // Step & direct jump controllers
  const stepGallery = useCallback(
    (dir: -1 | 1) => {
      const count = itemsCountRef.current;
      if (count <= 1) return;
      softSound.playSwitch();
      const next = Math.round(physRef.current.target) + dir;
      physRef.current.target = shouldWrapRef.current ? next : clamp(next, 0, count - 1);
      startLoop();
    },
    [startLoop]
  );

  const goToRealIndex = useCallback(
    (targetRealIdx: number) => {
      const count = itemsCountRef.current;
      if (count <= 1) return;
      const curRounded = Math.round(physRef.current.target);
      const curReal = shouldWrapRef.current
        ? ((curRounded % count) + count) % count
        : clamp(curRounded, 0, count - 1);
      if (curReal === targetRealIdx) return;

      softSound.playSwitch();
      if (shouldWrapRef.current) {
        let delta = targetRealIdx - curReal;
        if (delta > count / 2) delta -= count;
        if (delta < -count / 2) delta += count;
        physRef.current.target = curRounded + delta;
      } else {
        physRef.current.target = clamp(targetRealIdx, 0, count - 1);
      }
      startLoop();
    },
    [startLoop]
  );

  useEffect(() => {
    if (controllerRef) {
      controllerRef.current = { step: stepGallery, goTo: goToRealIndex };
    }
    return () => {
      if (controllerRef) controllerRef.current = null;
    };
  }, [controllerRef, stepGallery, goToRealIndex]);

  // Native iOS/Android Touch + Desktop Mouse + Trackpad gesture listeners
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    let activeTouchId: number | null = null;
    let startX = 0;
    let startY = 0;
    let startTarget = 0;
    let pxPerCard = 200;
    let lastX = 0;
    let lastTime = 0;
    let flickVel = 0;
    let lockedAxis: 'none' | 'x' | 'y' = 'none';
    let mousePointerId: number | null = null;

    const getPxPerCard = () => {
      const w = physRef.current.stageW || window.innerWidth || 390;
      return mode === 'landscape'
        ? clamp(w * 0.54, 175, 270)
        : clamp(w * 0.48, 160, 240);
    };

    const applyDragDelta = (clientX: number) => {
      const now = performance.now();
      const dtMs = Math.max(4, now - lastTime);
      const instVel = ((clientX - lastX) / pxPerCard) * (1000 / dtMs);
      flickVel = flickVel * 0.45 + instVel * 0.55;
      lastX = clientX;
      lastTime = now;

      const dx = clientX - startX;
      const nextTarget = startTarget - dx / pxPerCard;
      const count = itemsCountRef.current;
      physRef.current.target = shouldWrapRef.current
        ? nextTarget
        : clamp(nextTarget, -0.22, Math.max(0, count - 0.78));
      startLoop();
    };

    const finishGesture = () => {
      const p = physRef.current;
      if (lockedAxis === 'x') {
        p.isDragging = false;
        el.classList.remove('is-dragging');
        const count = itemsCountRef.current;

        // Crisp 1-card-at-a-time flick snap (never spins wildly or glitches wraps)
        const baseSnap = Math.round(startTarget);
        const dragDelta = p.target - startTarget;
        let snapped: number;
        if (Math.abs(dragDelta) >= 0.35) {
          snapped = Math.round(p.target);
        } else if (Math.abs(flickVel) > 0.75) {
          snapped = baseSnap + (flickVel < 0 ? 1 : -1);
        } else {
          snapped = baseSnap;
        }

        p.target = shouldWrapRef.current ? snapped : clamp(snapped, 0, Math.max(0, count - 1));
        if (snapped !== baseSnap) {
          softSound.playSwitch();
        }
        startLoop();
        window.setTimeout(() => {
          wasDraggedRef.current = false;
        }, 70);
      }
      activeTouchId = null;
      mousePointerId = null;
      lockedAxis = 'none';
      flickVel = 0;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      activeTouchId = t.identifier;
      startX = t.clientX;
      startY = t.clientY;
      startTarget = Math.round(physRef.current.target);
      pxPerCard = getPxPerCard();
      lastX = t.clientX;
      lastTime = performance.now();
      flickVel = 0;
      lockedAxis = 'none';
      wasDraggedRef.current = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (activeTouchId === null) return;
      let t: Touch | undefined;
      for (let i = 0; i < e.touches.length; i++) {
        if (e.touches[i].identifier === activeTouchId) {
          t = e.touches[i];
          break;
        }
      }
      if (!t) return;

      const dx = t.clientX - startX;
      const dy = t.clientY - startY;

      if (lockedAxis === 'none') {
        if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
        if (Math.abs(dy) > Math.abs(dx) * 1.1) {
          lockedAxis = 'y';
          return;
        }
        lockedAxis = 'x';
        wasDraggedRef.current = true;
        physRef.current.isDragging = true;
        el.classList.add('is-dragging');
      }

      if (lockedAxis === 'x') {
        if (e.cancelable) e.preventDefault();
        applyDragDelta(t.clientX);
      }
    };

    const onTouchEnd = () => finishGesture();

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      mousePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      startTarget = Math.round(physRef.current.target);
      pxPerCard = getPxPerCard();
      lastX = e.clientX;
      lastTime = performance.now();
      flickVel = 0;
      lockedAxis = 'none';
      wasDraggedRef.current = false;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || mousePointerId !== e.pointerId) return;
      const dx = e.clientX - startX;
      if (lockedAxis === 'none') {
        if (Math.abs(dx) < 5) return;
        lockedAxis = 'x';
        wasDraggedRef.current = true;
        physRef.current.isDragging = true;
        el.classList.add('is-dragging');
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
      if (lockedAxis === 'x') {
        applyDragDelta(e.clientX);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (mousePointerId !== e.pointerId) return;
      if (el.hasPointerCapture?.(e.pointerId)) {
        try {
          el.releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
      finishGesture();
    };

    const onWheel = (e: WheelEvent) => {
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      if (absX <= absY || absX < 4) return;
      e.preventDefault();
      const count = itemsCountRef.current;
      const deltaCards = e.deltaX / (getPxPerCard() * 1.45);
      const nextTarget = physRef.current.target + deltaCards;
      physRef.current.target = shouldWrapRef.current
        ? nextTarget
        : clamp(nextTarget, -0.2, Math.max(0, count - 0.8));
      startLoop();

      window.clearTimeout(wheelSnapTimerRef.current);
      wheelSnapTimerRef.current = window.setTimeout(() => {
        const snapped = Math.round(physRef.current.target);
        physRef.current.target = shouldWrapRef.current
          ? snapped
          : clamp(snapped, 0, Math.max(0, itemsCountRef.current - 1));
        startLoop();
      }, 110);
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('touchcancel', onTouchEnd, { passive: true });
    el.addEventListener('pointerdown', onPointerDown, { passive: true });
    el.addEventListener('pointermove', onPointerMove, { passive: true });
    el.addEventListener('pointerup', onPointerUp, { passive: true });
    el.addEventListener('pointercancel', onPointerUp, { passive: true });
    el.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('pointercancel', onPointerUp);
      el.removeEventListener('wheel', onWheel);
    };
  }, [mode, startLoop]);

  return (
    <div
      ref={stageRef}
      className="gallery-3d-stage spatial-deck-stage"
      tabIndex={0}
      role="region"
      aria-roledescription="carrossel 3D"
      aria-label={ariaLabel}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepGallery(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepGallery(1);
        } else if ((e.key === 'Enter' || e.key === ' ') && items.length > 0) {
          e.preventDefault();
          const idx = clamp(physRef.current.lastReported, 0, items.length - 1);
          const active = items[idx];
          if (active) {
            softSound.playTap();
            onSelectItem(active, idx);
          }
        }
      }}
    >
      {/* Subtle darkroom spotlight halo behind center focused card (zero card borders!) */}
      <div className="spatial-deck-spotlight" aria-hidden="true" />

      <div className="spatial-deck-track">
        {slots.map((slot, i) => (
          <div
            key={slot.slotKey}
            ref={(node) => {
              cardRefs.current[i] = node;
            }}
            className="spatial-deck-card"
            onPointerEnter={(e) => {
              if (e.pointerType !== 'mouse' || physRef.current.isDragging) return;
              physRef.current.hoveredSlot = i;
              onHoverChangeRef.current?.(slot.realIndex);
              startLoop();
            }}
            onPointerMove={(e) => {
              if (e.pointerType !== 'mouse' || physRef.current.isDragging) return;
              if (physRef.current.hoveredSlot !== i) return;
              const r = e.currentTarget.getBoundingClientRect();
              if (r.width > 0 && r.height > 0) {
                const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
                const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
                physRef.current.hoverTiltTargetY = nx * 5.5;
                physRef.current.hoverTiltTargetX = -ny * 4.5;
                const sheenEl = sheenRefs.current[i];
                if (sheenEl) {
                  sheenEl.style.setProperty('--sx', `${((nx * 0.5 + 0.5) * 100).toFixed(0)}%`);
                  sheenEl.style.setProperty('--sy', `${((ny * 0.5 + 0.5) * 100).toFixed(0)}%`);
                }
                startLoop();
              }
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== 'mouse') return;
              if (physRef.current.hoveredSlot === i) {
                physRef.current.hoveredSlot = -1;
                physRef.current.hoverTiltTargetX = 0;
                physRef.current.hoverTiltTargetY = 0;
                onHoverChangeRef.current?.(null);
                startLoop();
              }
            }}
            onClick={() => {
              if (wasDraggedRef.current) return;
              // Tapping a side card glides it smoothly to center; tapping the center card opens it!
              const totalSlots = slotsRef.current.length;
              let offset = slot.slotIndex - physRef.current.current;
              if (shouldWrapRef.current && totalSlots > 3) {
                const half = totalSlots / 2;
                offset = ((((offset + half) % totalSlots) + totalSlots) % totalSlots) - half;
              }
              if (Math.abs(offset) > 0.42 && itemsCountRef.current > 1) {
                softSound.playSwitch();
                physRef.current.target = Math.round(physRef.current.current + offset);
                startLoop();
                return;
              }
              softSound.playTap();
              onSelectItem(slot.item, slot.realIndex);
            }}
          >
            <picture className="spatial-deck-picture">
              <source srcSet={slot.item.webp} type="image/webp" />
              <img
                src={slot.item.jpg}
                alt={slot.item.alt}
                width={slot.item.width}
                height={slot.item.height}
                loading="eager"
                decoding="async"
                draggable={false}
                className="spatial-deck-img"
              />
            </picture>
            <div
              ref={(node) => {
                dimRefs.current[i] = node;
              }}
              className="spatial-deck-dim"
              aria-hidden="true"
            />
            <div
              ref={(node) => {
                sheenRefs.current[i] = node;
              }}
              className="spatial-deck-sheen"
              aria-hidden="true"
            />
          </div>
        ))}
      </div>

      <m.div
        className="gallery-3d-cue mono-meta"
        aria-hidden="true"
        initial={{ opacity: 0, y: -8 }}
        animate={hasRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
        transition={{ duration: 0.36, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
      >
        {cueText}
      </m.div>
    </div>
  );
}

export const Spatial3DDeck = memo(Spatial3DDeckInner) as typeof Spatial3DDeckInner;
