import { memo, useMemo, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import {
  ARCHIVE_CATEGORIES,
  ARCHIVE_PHOTOS,
  type ArchiveCategory,
  type ArchivePhoto,
} from '@/data/portfolio';
import { GlassTabs } from '@/components/liquid-glass/glass-tabs';
import { ExpandIcon } from './Icons';
import { Archive3DGallery } from './three/Archive3DGallery';
import { ViewModeSwitch } from './ViewModeSwitch';
import { renderCleanAmp } from '@/lib/renderCleanAmp';
import { UI_COPY, localizePhoto, useLanguage } from '@/lib/i18n';
import { softSound } from '@/lib/sound';

interface VisualArchiveSectionProps {
  activeCategory: ArchiveCategory;
  onChangeCategory: (next: ArchiveCategory) => void;
  onOpenPhoto: (photos: readonly ArchivePhoto[], index: number) => void;
}

type ArchiveViewMode = 'spatial3d' | 'masonry';

export const VisualArchiveSection = memo(function VisualArchiveSection({
  activeCategory,
  onChangeCategory,
  onOpenPhoto,
}: VisualArchiveSectionProps) {
  const [viewMode, setViewMode] = useState<ArchiveViewMode>('spatial3d');
  const { lang } = useLanguage();
  const copy = UI_COPY[lang].archive;

  const filteredPhotos = useMemo(() => {
    const base =
      activeCategory === 'todos'
        ? ARCHIVE_PHOTOS
        : ARCHIVE_PHOTOS.filter((item) =>
            item.categories
              ? item.categories.includes(activeCategory)
              : item.category === activeCategory
          );
    return base.map((p) => localizePhoto(p, lang));
  }, [activeCategory, lang]);

  const tabOptions = useMemo(
    () =>
      ARCHIVE_CATEGORIES.filter(
        (cat) =>
          cat.value === 'todos' ||
          ARCHIVE_PHOTOS.some((item) => {
            const target = cat.value as Exclude<ArchiveCategory, 'todos'>;
            return item.categories ? item.categories.includes(target) : item.category === target;
          })
      ).map((cat) => ({
        value: cat.value,
        label: UI_COPY[lang].archiveCategories[cat.value],
      })),
    [lang]
  );

  return (
    <section id="arquivo" className="section-archive" aria-labelledby="heading-arquivo">
      <div className="archive-wrap">
        <div className="swiss-section-head" data-gsap-reveal>
          <div>
            {/* slop-lint-disable-next-line — numeração editorial 01/02/03/04 solicitada no brief */}
            <p className="mono-meta text-[var(--tinta-2)]">{copy.eyebrow}</p>
            <h2 id="heading-arquivo" className="swiss-section-title">
              {renderCleanAmp(copy.title)}
            </h2>
          </div>

          <div className="archive-controls-stack">
            <div className="archive-tabs-scroll">
              <GlassTabs
                aria-label={copy.filterAria}
                value={activeCategory}
                onValueChange={(next) => {
                  softSound.playSwitch();
                  onChangeCategory(next);
                }}
                options={tabOptions}
                size="md"
                highlightClassName="bg-white/[0.16]"
                className="archive-tabs-host"
              />
            </div>

            <div className="archive-subbar">
              <ViewModeSwitch
                value={viewMode}
                onChange={setViewMode}
                ariaLabel={copy.viewModeAria}
                options={[
                  { value: 'spatial3d', label: copy.viewSpatial },
                  { value: 'masonry', label: copy.viewGrid },
                ]}
              />

              <span className="mono-meta text-[var(--tinta-2)]" aria-live="polite">
                {String(filteredPhotos.length).padStart(2, '0')}{' '}
                {filteredPhotos.length === 1 ? copy.photoSingular : copy.photoPlural}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Edge-to-edge 100vw Borderless 3D Spatial Exhibition OR Asymmetric Masonry */}
      <AnimatePresence mode="wait" initial={false}>
        {viewMode === 'spatial3d' ? (
          <m.div
            key="arch-3d-stage"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] } }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.13, ease: [0.4, 0, 1, 1] } }}
          >
            <Archive3DGallery photos={filteredPhotos} onOpenPhoto={onOpenPhoto} />
          </m.div>
        ) : (
          <m.div
            key={`arch-masonry-${activeCategory}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] } }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.13, ease: [0.4, 0, 1, 1] } }}
            className="archive-wrap"
          >
            <div className="masonry-grid" role="list" aria-label={copy.gridAria}>
              {filteredPhotos.map((photo, idx) => (
                <m.article
                  key={photo.id}
                  role="listitem"
                  className="masonry-item"
                  initial={{ opacity: 0, y: 18, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: 0.34,
                    delay: Math.min(idx * 0.04, 0.2),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <button
                    type="button"
                    className="photo-card-btn"
                    aria-label={`${copy.expandAriaPrefix}: ${photo.title} (${photo.categoryLabel}, ${photo.year})`}
                    onPointerDown={() => softSound.playTap()}
                    onClick={() => onOpenPhoto(filteredPhotos, idx)}
                  >
                    <div className={`photo-card-media ${photo.aspectClass}`}>
                      <picture>
                        <source srcSet={photo.webp} type="image/webp" />
                        <img
                          src={photo.jpg}
                          alt={`${photo.title} — ${photo.context}`}
                          width={photo.width}
                          height={photo.height}
                          loading="eager"
                          decoding="async"
                          className="photo-card-img"
                        />
                      </picture>

                      <div className="photo-card-overlay">
                        <div className="min-w-0">
                          <span className="photo-card-title">{renderCleanAmp(photo.title)}</span>
                          <span className="photo-card-meta mono-meta">
                            {photo.categoryLabel} — {photo.year}
                          </span>
                        </div>
                        <span className="photo-card-expand" aria-hidden="true">
                          <ExpandIcon className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </button>
                </m.article>
              ))}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </section>
  );
});
