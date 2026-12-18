import { useEffect, useRef } from 'react';
import { m } from 'motion/react';
import type { ArchivePhoto } from '@/data/portfolio';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from './Icons';
import { useDialogFocusTrap } from '@/lib/useDialogFocusTrap';
import { lockBodyScroll, unlockBodyScroll } from '@/lib/scrollLock';
import { softSound } from '@/lib/sound';
import { renderCleanAmp } from '@/lib/renderCleanAmp';
import { UI_COPY, useLanguage } from '@/lib/i18n';

interface PhotoLightboxProps {
  photos: readonly ArchivePhoto[];
  currentIndex: number;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export function PhotoLightbox({
  photos,
  currentIndex,
  onClose,
  onChangeIndex,
}: PhotoLightboxProps) {
  const { lang } = useLanguage();
  const copy = UI_COPY[lang].lightbox;
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const photo = photos[currentIndex];
  const total = photos.length;

  useDialogFocusTrap(dialogRef, Boolean(photo), closeBtnRef);

  useEffect(() => {
    lockBodyScroll();
    const el = dialogRef.current;

    // Prevent vertical touch scroll-bleed to the page behind on iOS Safari & Android Chrome.
    // Horizontal swipes on .lightbox-stage still work because touchstart/touchend still fire.
    const onTouchMove = (e: TouchEvent) => {
      if (e.cancelable) {
        e.preventDefault();
      }
    };

    if (el) {
      el.addEventListener('touchmove', onTouchMove, { passive: false });
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        softSound.playTap();
        onClose();
      } else if (e.key === 'ArrowRight' && total > 1) {
        e.preventDefault();
        softSound.playSwitch();
        onChangeIndex((currentIndex + 1) % total);
      } else if (e.key === 'ArrowLeft' && total > 1) {
        e.preventDefault();
        softSound.playSwitch();
        onChangeIndex((currentIndex - 1 + total) % total);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      if (el) {
        el.removeEventListener('touchmove', onTouchMove);
      }
      unlockBodyScroll();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [currentIndex, onChangeIndex, onClose, total]);

  if (!photo) return null;

  const goPrev = () => {
    softSound.playSwitch();
    onChangeIndex((currentIndex - 1 + total) % total);
  };

  const goNext = () => {
    softSound.playSwitch();
    onChangeIndex((currentIndex + 1) % total);
  };

  return (
    <m.div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`${copy.dialogAriaPrefix}: ${photo.title}`}
      className="lightbox-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          softSound.playTap();
          onClose();
        }
      }}
    >
      {/* Backdrop dismiss button for keyboard & pointer accessibility */}
      <button
        type="button"
        aria-label={copy.backdropCloseAria}
        tabIndex={-1}
        className="absolute inset-0 z-0 cursor-default border-0 bg-transparent p-0"
        onClick={() => {
          softSound.playTap();
          onClose();
        }}
      />

      {/* Top Bar */}
      <div className="lightbox-topbar">
        <div className="mono-meta flex items-center gap-3 text-[var(--tinta-2)]">
          <span className="text-[var(--acao)]">{photo.code}</span>
          {total > 1 && (
            <>
              <span aria-hidden="true">/</span>
              <span>
                {String(currentIndex + 1).padStart(2, '0')} {copy.of} {String(total).padStart(2, '0')}
              </span>
            </>
          )}
        </div>

        <button
          ref={closeBtnRef}
          type="button"
          className="lightbox-nav-btn"
          aria-label={copy.closeAria}
          onPointerDown={() => softSound.playTap()}
          onClick={onClose}
        >
          <CloseIcon className="h-5 w-5" />
        </button>
      </div>

      {/* Main Photo Stage */}
      <div
        className="lightbox-stage relative z-[1]"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null || total <= 1) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const dx = endX - touchStartX.current;
          touchStartX.current = null;
          if (Math.abs(dx) > 48) {
            if (dx < 0) goNext();
            else goPrev();
          }
        }}
      >
        {total > 1 && (
          <button
            type="button"
            className="lightbox-nav-btn lightbox-side-nav mr-2 shrink-0"
            aria-label={copy.prevPhoto}
            onPointerDown={() => softSound.playSwitch()}
            onClick={goPrev}
          >
            <ChevronLeftIcon className="h-5 w-5" />
          </button>
        )}

        <m.div
          key={photo.id}
          className="lightbox-img-frame"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          <picture className="lightbox-picture">
            <source srcSet={photo.webp} type="image/webp" />
            <img
              src={photo.jpg}
              alt={`${photo.title} — ${photo.context}`}
              width={photo.width}
              height={photo.height}
              className="lightbox-img"
            />
          </picture>
        </m.div>

        {total > 1 && (
          <button
            type="button"
            className="lightbox-nav-btn lightbox-side-nav ml-2 shrink-0"
            aria-label={copy.nextPhoto}
            onPointerDown={() => softSound.playSwitch()}
            onClick={goNext}
          >
            <ChevronRightIcon className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Footer Info + Mobile Controls */}
      <div className="lightbox-footer relative z-[1]">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="lightbox-meta-row mono-meta">
            <span>
              {photo.categoryLabel} — {photo.year}
            </span>
            <span className="text-[var(--tinta-2)]">
              {photo.lens} — {photo.exposure}
            </span>
            <span className="hidden text-[var(--tinta-2)] sm:inline">{photo.location}</span>
          </div>
          <h2 className="font-[var(--font-display)] text-xl font-semibold tracking-tight text-[var(--tinta)]">
            {renderCleanAmp(photo.title)}
          </h2>
          <p className="max-w-2xl text-sm text-[var(--tinta-2)]">{photo.context}</p>
        </div>

        {total > 1 && (
          <div className="flex items-center justify-between gap-3 sm:hidden">
            <button
              type="button"
              className="lightbox-nav-btn"
              aria-label={copy.prevPhoto}
              onPointerDown={() => softSound.playSwitch()}
              onClick={goPrev}
            >
              <ChevronLeftIcon className="h-5 w-5" />
            </button>
            <span className="mono-meta text-[var(--tinta-2)]">{photo.location}</span>
            <button
              type="button"
              className="lightbox-nav-btn"
              aria-label={copy.nextPhoto}
              onPointerDown={() => softSound.playSwitch()}
              onClick={goNext}
            >
              <ChevronRightIcon className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </m.div>
  );
}
