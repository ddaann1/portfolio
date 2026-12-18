import { memo, useMemo, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import {
  PROJECT_CATEGORIES,
  PROJECTS,
  type ProjectCase,
  type ProjectCategory,
} from '@/data/portfolio';
import { GlassTabs } from '@/components/liquid-glass/glass-tabs';
import { ArrowUpRightIcon } from './Icons';
import { Projects3DGallery } from './three/Projects3DGallery';
import { ViewModeSwitch } from './ViewModeSwitch';
import { softSound } from '@/lib/sound';
import { renderCleanAmp } from '@/lib/renderCleanAmp';
import { UI_COPY, localizeProject, useLanguage } from '@/lib/i18n';

interface ProjectsSectionProps {
  activeCategory: ProjectCategory;
  onChangeCategory: (next: ProjectCategory) => void;
  onSelectProject: (project: ProjectCase) => void;
}

type ProjectsViewMode = 'spatial3d' | 'grid';

export const ProjectsSection = memo(function ProjectsSection({
  activeCategory,
  onChangeCategory,
  onSelectProject,
}: ProjectsSectionProps) {
  const [viewMode, setViewMode] = useState<ProjectsViewMode>('spatial3d');
  const { lang } = useLanguage();
  const copy = UI_COPY[lang].projects;

  const filteredProjects = useMemo(() => {
    const base =
      activeCategory === 'todos'
        ? PROJECTS
        : activeCategory === 'academico'
        ? PROJECTS.filter((p) => p.category === 'academico' || p.isAcademic)
        : PROJECTS.filter((p) => p.category === activeCategory);
    return base.map((p) => localizeProject(p, lang));
  }, [activeCategory, lang]);

  const tabOptions = useMemo(
    () =>
      PROJECT_CATEGORIES.map((cat) => ({
        value: cat.value,
        label: UI_COPY[lang].projectCategories[cat.value],
      })),
    [lang]
  );

  const cellRectsRef = useRef(
    new WeakMap<HTMLElement, { left: number; topDoc: number }>()
  );

  const handleCellPointerEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    cellRectsRef.current.set(e.currentTarget, {
      left: r.left,
      topDoc: r.top + window.scrollY,
    });
  };

  const handleCellPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    let rect = cellRectsRef.current.get(el);
    if (!rect) {
      const r = el.getBoundingClientRect();
      rect = { left: r.left, topDoc: r.top + window.scrollY };
      cellRectsRef.current.set(el, rect);
    }
    el.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(0)}px`);
    el.style.setProperty('--my', `${(e.clientY + window.scrollY - rect.topDoc).toFixed(0)}px`);
  };

  return (
    <section id="projetos" className="section-projects" aria-labelledby="heading-projetos">
      <div className="archive-wrap">
        <div className="swiss-section-head" data-gsap-reveal>
          <div>
            {/* slop-lint-disable-next-line — numeração editorial 01/02/03/04 solicitada no brief */}
            <p className="mono-meta text-[var(--tinta-2)]">{copy.eyebrow}</p>
            <h2 id="heading-projetos" className="swiss-section-title projects-section-title">
              {copy.titleBeforeAmp}
              <span className="amp-clean">&amp;</span>
              {copy.titleAfterAmp}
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
                  { value: 'grid', label: copy.viewGrid },
                ]}
              />

              <span className="mono-meta text-[var(--tinta-2)]" aria-live="polite">
                {String(filteredProjects.length).padStart(2, '0')}{' '}
                {filteredProjects.length === 1 ? copy.caseSingular : copy.casePlural}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Edge-to-Edge 3D Exhibition OR Crisp 16:9 Swiss Editorial Grid */}
      <AnimatePresence mode="wait" initial={false}>
        {viewMode === 'spatial3d' ? (
          <m.div
            key="proj-3d-stage"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] } }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.13, ease: [0.4, 0, 1, 1] } }}
          >
            <Projects3DGallery projects={filteredProjects} onSelectProject={onSelectProject} />
          </m.div>
        ) : (
          <m.ul
            key={`proj-grid-${activeCategory}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] } }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.13, ease: [0.4, 0, 1, 1] } }}
            className={`bento-proj-strip ${
              filteredProjects.length === 1
                ? 'is-single'
                : filteredProjects.length === 3
                ? 'is-trio'
                : ''
            }`}
            aria-label={copy.gridAria}
          >
            {filteredProjects.map((project, idx) => (
              <li key={project.id} className="contents">
                <m.button
                  type="button"
                  className="bento-proj-cell spotlight-surface"
                  aria-label={`${copy.openCaseAria}: ${project.title}`}
                  initial={{ opacity: 0, y: 16, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: 0.34,
                    delay: Math.min(idx * 0.045, 0.18),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onPointerEnter={handleCellPointerEnter}
                  onPointerMove={handleCellPointerMove}
                  onPointerDown={() => softSound.playTap()}
                  onClick={() => onSelectProject(project)}
                >
                  <div className="bento-proj-media">
                    <picture className="block h-full w-full">
                      <source srcSet={project.cover.webp} type="image/webp" />
                      <img
                        src={project.cover.jpg}
                        alt={project.cover.alt}
                        width={project.cover.width}
                        height={project.cover.height}
                        loading="eager"
                        decoding="async"
                        className="bento-proj-img"
                      />
                    </picture>
                    <span className="bento-proj-num mono-meta">
                      {project.number} / {project.categoryLabel}
                    </span>
                    <span className="bento-proj-year mono-meta">{project.year}</span>
                  </div>

                  <div className="bento-proj-meta">
                    <div className="flex flex-wrap items-center gap-2">
                      {project.isAcademic && (
                        <span className="academic-badge mono-meta">{copy.academicBadge}</span>
                      )}
                      {project.videoCase && (
                        <span className="video-pill-badge mono-meta">
                          {copy.videoBadge} {project.videoCase.durationLabel}
                        </span>
                      )}
                      <span className="mono-meta text-[var(--tinta-2)]">
                        {project.academicInfo ? project.academicInfo.discipline : project.client}
                      </span>
                    </div>

                    <h3 className="bento-proj-title">{renderCleanAmp(project.title)}</h3>
                    <p className="bento-proj-summary">{project.summary}</p>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
                      <div className="bento-proj-tags">
                        {project.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="swiss-tag mono-meta">
                            {tag}
                          </span>
                        ))}
                      </div>

                      <span className="bento-proj-open mono-meta">
                        <span>
                          {project.slides && project.videoCase
                            ? copy.slidesAndVideo(project.slides.length)
                            : project.slides
                            ? copy.viewSlides(project.slides.length)
                            : project.videoCase
                            ? copy.watchVideo(project.videoCase.durationLabel)
                            : copy.openCase}
                        </span>
                        <ArrowUpRightIcon className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </m.button>
              </li>
            ))}
          </m.ul>
        )}
      </AnimatePresence>
    </section>
  );
});
