import { memo, useCallback, useMemo, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import type { ProjectCase } from '@/data/portfolio';
import { ArrowUpRightIcon, ChevronLeftIcon, ChevronRightIcon } from '@/components/Icons';
import { softSound } from '@/lib/sound';
import { renderCleanAmp } from '@/lib/renderCleanAmp';
import { UI_COPY, useLanguage } from '@/lib/i18n';
import {
  Spatial3DDeck,
  type SpatialDeckController,
  type SpatialDeckItem,
} from './Spatial3DDeck';

interface ProjectDeckItem extends SpatialDeckItem {
  project: ProjectCase;
}

interface Projects3DGalleryProps {
  projects: readonly ProjectCase[];
  onSelectProject: (project: ProjectCase) => void;
}

export const Projects3DGallery = memo(function Projects3DGallery({
  projects,
  onSelectProject,
}: Projects3DGalleryProps) {
  const { lang } = useLanguage();
  const copy = UI_COPY[lang].projects;
  const [activeIndex, setActiveIndex] = useState(0);
  const [swipeDir, setSwipeDir] = useState<-1 | 1>(1);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const controllerRef = useRef<SpatialDeckController | null>(null);

  const deckItems = useMemo<ProjectDeckItem[]>(
    () =>
      projects.map((project) => ({
        id: project.id,
        title: project.shortTitle,
        webp: project.cover.webp,
        jpg: project.cover.jpg,
        width: project.cover.width,
        height: project.cover.height,
        alt: project.cover.alt,
        project,
      })),
    [projects]
  );

  const handleSelectItem = useCallback(
    (item: ProjectDeckItem) => {
      onSelectProject(item.project);
    },
    [onSelectProject]
  );

  const handleActiveChange = useCallback((idx: number, dir: -1 | 1) => {
    setSwipeDir(dir);
    setActiveIndex(idx);
  }, []);

  const displayIndex = hoveredIndex ?? activeIndex;
  const activeProject = projects[displayIndex] ?? projects[0];

  return (
    <div className="gallery-3d-borderless">
      <Spatial3DDeck
        items={deckItems}
        mode="landscape"
        ariaLabel={copy.deckAria}
        cueText={copy.deckCue}
        onSelectItem={handleSelectItem}
        onActiveChange={handleActiveChange}
        onHoverChange={setHoveredIndex}
        controllerRef={controllerRef}
      />

      {activeProject && (
        <div className="archive-wrap">
          <div className="gallery-filmstrip-rail">
            <div className="flex min-w-0 flex-col gap-2">
              <AnimatePresence mode="wait" initial={false}>
                <m.div
                  key={activeProject.id}
                  className="gallery-filmstrip-meta"
                  initial={{ opacity: 0, x: swipeDir * 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: swipeDir * -10 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="mono-meta text-[var(--tinta)]">
                    {String(displayIndex + 1).padStart(2, '0')} /{' '}
                    {String(projects.length).padStart(2, '0')}
                  </span>
                  <span className="text-[var(--tinta-2)]">·</span>
                  <h3 className="gallery-filmstrip-title">{renderCleanAmp(activeProject.shortTitle)}</h3>
                  <span className="mono-meta hidden text-[var(--tinta-2)] md:inline">
                    {activeProject.categoryLabel}
                    {activeProject.slides ? ` · ${activeProject.slides.length} ${copy.slidesLabel}` : ''}
                    {activeProject.videoCase ? ` · ${copy.videoLabel} ${activeProject.videoCase.durationLabel}` : ''}
                  </span>
                </m.div>
              </AnimatePresence>

              {projects.length > 1 && (
                <div className="spatial-deck-dots" role="tablist" aria-label={copy.deckSelectAria}>
                  {projects.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === displayIndex}
                      aria-label={`${copy.deckGoTo} ${p.shortTitle}`}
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
                onClick={() => onSelectProject(activeProject)}
              >
                <span>{copy.openCaseTitle}</span>
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
