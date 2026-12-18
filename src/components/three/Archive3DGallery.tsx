import { memo, useCallback, useMemo, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import type { ArchivePhoto } from '@/data/portfolio';
import { ChevronLeftIcon, ChevronRightIcon, ExpandIcon } from '@/components/Icons';
import { softSound } from '@/lib/sound';
import { renderCleanAmp } from '@/lib/renderCleanAmp';
import { UI_COPY, useLanguage } from '@/lib/i18n';
import {
  Spatial3DDeck,
  type SpatialDeckController,
  type SpatialDeckItem,
} from './Spatial3DDeck';

interface PhotoDeckItem extends SpatialDeckItem {
  photo: ArchivePhoto;
}

interface Archive3DGalleryProps {
  photos: readonly ArchivePhoto[];
  onOpenPhoto: (photos: readonly ArchivePhoto[], index: number) => void;
}

export const Archive3DGallery = memo(function Archive3DGallery({
  photos,
  onOpenPhoto,
}: Archive3DGalleryProps) {
  const { lang } = useLanguage();
  const copy = UI_COPY[lang].archive;
  const [activeIndex, setActiveIndex] = useState(0);
  const [swipeDir, setSwipeDir] = useState<-1 | 1>(1);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const controllerRef = useRef<SpatialDeckController | null>(null);

  const deckItems = useMemo<PhotoDeckItem[]>(
    () =>
      photos.map((photo) => ({
        id: photo.id,
        title: photo.title,
        webp: photo.webp,
        jpg: photo.jpg,
        width: photo.width,
        height: photo.height,
        alt: `${photo.title} — ${photo.context}`,
        photo,
      })),
    [photos]
  );

  const handleSelectItem = useCallback(
    (_item: PhotoDeckItem, realIndex: number) => {
      onOpenPhoto(photos, realIndex);
    },
    [onOpenPhoto, photos]
  );

  const handleActiveChange = useCallback((idx: number, dir: -1 | 1) => {
    setSwipeDir(dir);
    setActiveIndex(idx);
  }, []);

  const displayIndex = hoveredIndex ?? activeIndex;
  const activePhoto = photos[displayIndex] ?? photos[0];

  return (
    <div className="gallery-3d-borderless">
      <Spatial3DDeck
        items={deckItems}
        mode="portrait"
        ariaLabel={copy.deckAria}
        cueText={copy.deckCue}
        onSelectItem={handleSelectItem}
        onActiveChange={handleActiveChange}
        onHoverChange={setHoveredIndex}
        controllerRef={controllerRef}
      />

      {activePhoto && (
        <div className="archive-wrap">
          <div className="gallery-filmstrip-rail">
            <div className="flex min-w-0 flex-col gap-2">
              <AnimatePresence mode="wait" initial={false}>
                <m.div
                  key={activePhoto.id}
                  className="gallery-filmstrip-meta"
                  initial={{ opacity: 0, x: swipeDir * 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: swipeDir * -10 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="mono-meta text-[var(--tinta)]">
                    {String(displayIndex + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
                  </span>
                  <span className="text-[var(--tinta-2)]">·</span>
                  <h3 className="gallery-filmstrip-title">{renderCleanAmp(activePhoto.title)}</h3>
                  <span className="mono-meta hidden text-[var(--tinta-2)] md:inline">
                    {activePhoto.categoryLabel} — {activePhoto.year} — {activePhoto.lens}
                  </span>
                </m.div>
              </AnimatePresence>

              {photos.length > 1 && (
                <div className="spatial-deck-dots" role="tablist" aria-label={copy.deckSelectAria}>
                  {photos.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === displayIndex}
                      aria-label={`${copy.deckGoTo} ${p.title}`}
                      className={`spatial-deck-dot ${idx === displayIndex ? 'is-active' : ''}`}
                      onClick={() => controllerRef.current?.goTo(idx)}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="gallery-filmstrip-actions">
              <button
                type="button"
                className="rail-icon-btn"
                aria-label={copy.deckPrev}
                onClick={() => controllerRef.current?.step(-1)}
              >
                <ChevronLeftIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                className="rail-icon-btn"
                aria-label={copy.deckNext}
                onClick={() => controllerRef.current?.step(1)}
              >
                <ChevronRightIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                className="rail-primary-btn mono-meta"
                onPointerDown={() => softSound.playTap()}
                onClick={() => onOpenPhoto(photos, displayIndex)}
              >
                <ExpandIcon className="h-3.5 w-3.5" />
                <span>{copy.expandLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
