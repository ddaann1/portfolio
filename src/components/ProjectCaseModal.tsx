import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m } from 'motion/react';
import type { ProjectCase } from '@/data/portfolio';
import { renderCleanAmp } from '@/lib/renderCleanAmp';
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog';
import { GlassTabs } from '@/components/liquid-glass/glass-tabs';
import {
  ArrowUpRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  DownloadIcon,
  ExpandIcon,
  PlayIcon,
} from './Icons';
import { useDialogFocusTrap } from '@/lib/useDialogFocusTrap';
import { softSound } from '@/lib/sound';
import { UI_COPY, useLanguage } from '@/lib/i18n';

type WebkitVideoEl = HTMLVideoElement & {
  webkitEnterFullscreen?: () => void;
};

interface ProjectCaseModalProps {
  project: ProjectCase | null;
  onOpenChange: (open: boolean) => void;
}

type ModalMode = 'slides' | 'video' | 'reading';

export function ProjectCaseModal({ project, onOpenChange }: ProjectCaseModalProps) {
  const { lang } = useLanguage();
  const copy = UI_COPY[lang].caseModal;
  const hasRealSlides = Boolean(project?.slides && project.slides.length > 0);
  const hasVideoCase = Boolean(project?.videoCase);
  const totalSlides = hasRealSlides ? project!.slides!.length : 4;

  const [mode, setMode] = useState<ModalMode>('reading');
  const [slideIdx, setSlideIdx] = useState(0);
  const [modalExpanded, setModalExpanded] = useState(false);
  const [theaterOpen, setTheaterOpen] = useState(false);
  const [isNativeFs, setIsNativeFs] = useState(false);
  const [videoLoading, setVideoLoading] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const [videoReloadKey, setVideoReloadKey] = useState(0);

  const theaterRef = useRef<HTMLDivElement | null>(null);
  const caseVideoRef = useRef<WebkitVideoEl | null>(null);
  const touchStartX = useRef<number | null>(null);

  useDialogFocusTrap(theaterRef, theaterOpen);

  useEffect(() => {
    setSlideIdx(0);
    setModalExpanded(false);
    setTheaterOpen(false);
    setVideoLoading(true);
    setVideoError(false);
    setMode(
      project?.slides && project.slides.length > 0
        ? 'slides'
        : project?.videoCase
        ? 'video'
        : 'reading'
    );
  }, [project?.id, project?.slides, project?.videoCase]);

  // Sync browser native Fullscreen API state
  useEffect(() => {
    const onFsChange = () => {
      setIsNativeFs(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const exitNativeFs = useCallback(async () => {
    if (document.fullscreenElement && document.exitFullscreen) {
      try {
        await document.exitFullscreen();
      } catch {
        // ignore
      }
    }
  }, []);

  const openTheater = useCallback(async () => {
    softSound.playTap();
    setTheaterOpen(true);
    // Request native browser fullscreen for true edge-to-edge presentation
    window.setTimeout(async () => {
      const target = theaterRef.current ?? document.documentElement;
      if (target.requestFullscreen && !document.fullscreenElement) {
        try {
          await target.requestFullscreen();
        } catch {
          // Fallback: 100vw x 100svh viewport theater is still active
        }
      }
    }, 30);
  }, []);

  const closeTheater = useCallback(async () => {
    softSound.playTap();
    await exitNativeFs();
    setTheaterOpen(false);
  }, [exitNativeFs]);

  const toggleNativeFs = useCallback(async () => {
    softSound.playSwitch();
    if (document.fullscreenElement) {
      await exitNativeFs();
      return;
    }
    const target = theaterRef.current ?? document.documentElement;
    if (target.requestFullscreen) {
      try {
        await target.requestFullscreen();
      } catch {
        // ignore
      }
    }
  }, [exitNativeFs]);

  const goPrev = useCallback(() => {
    softSound.playSwitch();
    setSlideIdx((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goNext = useCallback(() => {
    softSound.playSwitch();
    setSlideIdx((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  // Keyboard shortcuts: Left/Right arrows, F for fullscreen, Escape closes theater first
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (theaterOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          void closeTheater();
        } else if (e.key === 'ArrowRight' || e.key === ' ') {
          e.preventDefault();
          goNext();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goPrev();
        } else if (e.key.toLowerCase() === 'f') {
          e.preventDefault();
          void toggleNativeFs();
        }
        return;
      }

      if (mode === 'slides') {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          goNext();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goPrev();
        } else if (e.key.toLowerCase() === 'f' && hasRealSlides) {
          e.preventDefault();
          void openTheater();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [closeTheater, goNext, goPrev, hasRealSlides, mode, openTheater, project, theaterOpen, toggleNativeFs]);

  const activeSlide = hasRealSlides ? project!.slides![slideIdx] : null;

  return (
    <>
      <GlassDialog
        open={Boolean(project)}
        onOpenChange={(next) => {
          if (!next && theaterOpen) {
            void closeTheater();
            return;
          }
          if (!next) {
            void exitNativeFs();
            softSound.playTap();
          }
          onOpenChange(next);
        }}
      >
        <GlassDialogContent
          dim={0.76}
          tint={0.88}
          blur={14}
          className={`border border-white/15 bg-[var(--superficie)] text-[var(--tinta)] transition-[width,height] duration-200 ${
            modalExpanded
              ? 'h-[94svh] w-[calc(100vw-20px)] max-w-[1440px]'
              : 'max-h-[94svh] w-[min(920px,calc(100vw-24px))]'
          }`}
        >
          {project && (
            <div className={`flex flex-col ${modalExpanded ? 'h-[calc(94svh-40px)]' : 'max-h-[calc(94svh-40px)]'}`}>
              {/* Slim Header with immediate role/client context */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="mono-meta shrink-0 text-[var(--tinta-2)]">
                      {project.number}
                    </span>
                    <GlassDialogTitle className="min-w-0 break-words font-[var(--font-display)] text-base font-bold leading-tight tracking-tight text-[var(--tinta)] sm:text-lg">
                      {renderCleanAmp(project.shortTitle)}
                    </GlassDialogTitle>
                  </div>
                  <GlassDialogDescription className="mt-0.5 line-clamp-2 text-xs text-[var(--tinta-2)]">
                    {project.client} — {project.role}
                  </GlassDialogDescription>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(hasRealSlides || hasVideoCase) && (
                    <GlassTabs
                      aria-label={copy.viewFormatAria}
                      value={mode}
                      onValueChange={(next) => {
                        softSound.playSwitch();
                        if (next === 'video') {
                          setVideoLoading(true);
                          setVideoError(false);
                        }
                        setMode(next);
                      }}
                      size="sm"
                      highlightClassName="bg-white/[0.16]"
                      options={[
                        ...(hasRealSlides
                          ? [{ value: 'slides' as const, label: copy.tabSlides(totalSlides) }]
                          : []),
                        ...(hasVideoCase
                          ? [
                              {
                                value: 'video' as const,
                                label: copy.tabVideo,
                                icon: <PlayIcon className="h-3 w-3 shrink-0" />,
                              },
                            ]
                          : []),
                        { value: 'reading' as const, label: copy.tabCase },
                      ]}
                    />
                  )}

                  {/* Fullscreen / Expand button */}
                  <button
                    type="button"
                    className="rail-primary-btn mono-meta"
                    aria-label={
                      mode === 'slides' && hasRealSlides
                        ? copy.fullscreenSlidesAria
                        : mode === 'video' && hasVideoCase
                        ? copy.fullscreenVideoAria
                        : modalExpanded
                        ? copy.shrinkAria
                        : copy.expandAria
                    }
                    onPointerDown={() => softSound.playTap()}
                    onClick={() => {
                      if (mode === 'slides' && hasRealSlides) {
                        void openTheater();
                      } else if (mode === 'video' && caseVideoRef.current) {
                        if (caseVideoRef.current.requestFullscreen) {
                          void caseVideoRef.current.requestFullscreen();
                        } else if (caseVideoRef.current.webkitEnterFullscreen) {
                          caseVideoRef.current.webkitEnterFullscreen();
                        } else {
                          setModalExpanded((prev) => !prev);
                        }
                      } else {
                        setModalExpanded((prev) => !prev);
                      }
                    }}
                  >
                    <ExpandIcon className="h-3.5 w-3.5" />
                    <span className="hidden md:inline">
                      {(mode === 'slides' && hasRealSlides) || (mode === 'video' && hasVideoCase)
                        ? copy.fullscreen
                        : modalExpanded
                        ? copy.shrink
                        : copy.expand}
                    </span>
                  </button>

                  <GlassDialogClose
                    variant="quiet"
                    aria-label={copy.closeAria}
                    className="h-11 w-11 shrink-0 p-0 text-[var(--tinta)]"
                  >
                    <CloseIcon className="h-5 w-5" />
                  </GlassDialogClose>
                </div>
              </div>

              {/* Body */}
              <div className="min-h-0 flex-1 overflow-y-auto py-3">
                {mode === 'video' && project.videoCase ? (
                  <div className="deck-stage-compact">
                    <div className="case-video-wrap relative">
                      {videoLoading && !videoError && (
                        <div className="video-status-overlay mono-meta" aria-live="polite">
                          {copy.loadingVideo}
                        </div>
                      )}
                      {videoError ? (
                        <div className="video-status-overlay flex flex-col items-center gap-3 text-center">
                          <p className="mono-meta text-[var(--tinta)]">
                            {copy.videoError}
                          </p>
                          <button
                            type="button"
                            className="rail-primary-btn mono-meta"
                            onClick={() => {
                              setVideoError(false);
                              setVideoLoading(true);
                              setVideoReloadKey((k) => k + 1);
                            }}
                          >
                            {copy.retry}
                          </button>
                        </div>
                      ) : (
                        <video
                          key={videoReloadKey}
                          ref={caseVideoRef}
                          src={project.videoCase.mp4}
                          poster={project.videoCase.posterJpg}
                          controls
                          playsInline
                          preload="metadata"
                          className="case-video-el"
                          onLoadedData={() => setVideoLoading(false)}
                          onCanPlay={() => setVideoLoading(false)}
                          onWaiting={() => setVideoLoading(true)}
                          onPlaying={() => setVideoLoading(false)}
                          onError={() => {
                            setVideoLoading(false);
                            setVideoError(true);
                          }}
                        />
                      )}
                    </div>
                  </div>
                ) : mode === 'slides' ? (
                  hasRealSlides && activeSlide ? (
                    /* Real Slide Deck Inline Preview — full width, 100% visible */
                    <div className="deck-stage-compact">
                      <button
                        type="button"
                        className="real-slide-frame-btn"
                        aria-label={copy.openSlideFsAria(slideIdx + 1)}
                        onClick={() => void openTheater()}
                      >
                        <AnimatePresence mode="wait">
                          <m.div
                            key={slideIdx}
                            initial={{ opacity: 0.35 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0.35 }}
                            transition={{ duration: 0.16 }}
                            className="h-full w-full"
                          >
                            <picture className="block h-full w-full">
                              <source srcSet={activeSlide.webp} type="image/webp" />
                              <img
                                src={activeSlide.jpg}
                                alt={activeSlide.title}
                                width={activeSlide.width}
                                height={activeSlide.height}
                                className="real-slide-inline-img"
                              />
                            </picture>
                          </m.div>
                        </AnimatePresence>

                        <span className="real-slide-fs-pill mono-meta" aria-hidden="true">
                          <ExpandIcon className="h-3.5 w-3.5" />
                          <span>{copy.fullscreen}</span>
                        </span>
                      </button>

                      {/* Thumbnail Strip */}
                      <div className="slide-thumbs-rail" role="tablist" aria-label={copy.thumbsAria}>
                        {project.slides!.map((sl, i) => (
                          <button
                            key={sl.webp}
                            type="button"
                            role="tab"
                            aria-selected={i === slideIdx}
                            aria-label={copy.goToSlideAria(i + 1, sl.title)}
                            className={`slide-thumb-btn ${i === slideIdx ? 'is-active' : ''}`}
                            onPointerDown={() => softSound.playSwitch()}
                            onClick={() => setSlideIdx(i)}
                          >
                            <picture>
                              <source srcSet={sl.webp} type="image/webp" />
                              <img
                                src={sl.jpg}
                                alt=""
                                width={sl.width}
                                height={sl.height}
                                loading="lazy"
                                className="aspect-video w-full object-cover"
                              />
                            </picture>
                            <span className="slide-thumb-num mono-meta">
                              {String(i + 1).padStart(2, '0')}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    /* 4-Slide Agency Pitch Deck */
                    <div className="deck-stage">
                      <div className="deck-progress-row" aria-hidden="true">
                        {Array.from({ length: totalSlides }).map((_, i) => (
                          <span
                            key={i}
                            className={`deck-progress-seg ${i <= slideIdx ? 'is-filled' : ''}`}
                          />
                        ))}
                      </div>

                      <AnimatePresence mode="wait">
                        <m.div
                          key={slideIdx}
                          className="deck-slide-card"
                          initial={{ opacity: 0, x: 18 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -18 }}
                          transition={{ duration: 0.22, ease: [0.19, 1, 0.22, 1] }}
                        >
                          {slideIdx === 0 && (
                            <div className="space-y-4">
                              <span className="mono-meta text-[var(--tinta-2)]">
                                {copy.pitchSlide1}
                              </span>
                              <div className="overflow-hidden border border-white/10">
                                <picture>
                                  <source srcSet={project.cover.webp} type="image/webp" />
                                  <img
                                    src={project.cover.jpg}
                                    alt={project.cover.alt}
                                    width={project.cover.width}
                                    height={project.cover.height}
                                    className="max-h-[38svh] w-full object-cover"
                                  />
                                </picture>
                              </div>
                              <p className="font-[var(--font-display)] text-lg font-medium text-[var(--tinta)]">
                                {project.bigIdea}
                              </p>
                            </div>
                          )}

                          {slideIdx === 1 && (
                            <div className="space-y-5">
                              <span className="mono-meta text-[var(--tinta-2)]">
                                {copy.pitchSlide2}
                              </span>
                              <div className="space-y-4">
                                <div>
                                  <span className="mono-meta text-[var(--tinta-2)]">{copy.briefingLabel}</span>
                                  <p className="mt-1 font-[var(--font-display)] text-xl font-medium leading-snug text-[var(--tinta)]">
                                    {project.briefing}
                                  </p>
                                </div>
                                <div className="border-t border-white/10 pt-4">
                                  <span className="mono-meta text-[var(--tinta-2)]">{copy.insightLabel}</span>
                                  <p className="mt-1 text-base leading-relaxed text-[var(--tinta-2)]">
                                    {project.insight}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}

                          {slideIdx === 2 && (
                            <div className="space-y-4">
                              <span className="mono-meta text-[var(--tinta-2)]">
                                {copy.pitchSlide3}
                              </span>
                              {project.headlines && project.headlines.length > 0 && (
                                <div className="space-y-2">
                                  {project.headlines.map((line, i) => (
                                    <p
                                      key={i}
                                      className="border border-white/10 bg-[var(--fundo)] px-4 py-2.5 font-[var(--font-display)] text-base font-medium text-[var(--tinta)]"
                                    >
                                      “{line}”
                                    </p>
                                  ))}
                                </div>
                              )}
                              <div className="grid grid-cols-1 gap-px border border-white/10 bg-white/10 sm:grid-cols-2">
                                {project.deliverables.map((item, i) => (
                                  <div key={item} className="bg-[var(--fundo)] p-3.5">
                                    <span className="mono-meta block text-[var(--tinta-2)]">
                                      0{i + 1}
                                    </span>
                                    <span className="mt-1 block font-[var(--font-display)] text-sm font-semibold text-[var(--tinta)]">
                                      {item}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {slideIdx === 3 && (
                            <div className="space-y-4">
                              <span className="mono-meta text-[var(--tinta-2)]">
                                {copy.pitchSlide4}
                              </span>
                              {project.gallery[1] && (
                                <figure className="m-0 overflow-hidden border border-white/10 bg-[var(--fundo)]">
                                  <picture>
                                    <source srcSet={project.gallery[1].webp} type="image/webp" />
                                    <img
                                      src={project.gallery[1].jpg}
                                      alt={project.gallery[1].alt}
                                      width={project.gallery[1].width}
                                      height={project.gallery[1].height}
                                      className="max-h-[40svh] w-full object-cover"
                                    />
                                  </picture>
                                  <figcaption className="mono-meta border-t border-white/10 px-3.5 py-2.5 text-[var(--tinta-2)]">
                                    {project.gallery[1].caption}
                                  </figcaption>
                                </figure>
                              )}
                            </div>
                          )}
                        </m.div>
                      </AnimatePresence>

                      <div className="deck-controls-row">
                        <span className="mono-meta text-[var(--tinta-2)]">
                          {copy.arrowsHint}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            className="rail-icon-btn"
                            aria-label={copy.prevSlide}
                            onClick={goPrev}
                          >
                            <ChevronLeftIcon className="h-4 w-4" />
                          </button>
                          <span className="mono-meta min-w-[54px] text-center text-[var(--tinta)]">
                            0{slideIdx + 1}/0{totalSlides}
                          </span>
                          <button
                            type="button"
                            className="rail-icon-btn"
                            aria-label={copy.nextSlide}
                            onClick={goNext}
                          >
                            <ChevronRightIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                ) : (
                  /* Full Editorial Reading Mode */
                  <div className="space-y-6">
                    {project.academicInfo && (
                      <div className="case-strategy-grid">
                        <div className="case-strategy-cell">
                          <span className="mono-meta text-[var(--tinta-2)]">{copy.disciplineLabel}</span>
                          <p className="mt-1 text-sm font-medium text-[var(--tinta)]">
                            {project.academicInfo.discipline}
                            {project.academicInfo.assessment
                              ? ` — ${project.academicInfo.assessment}`
                              : ''}
                          </p>
                        </div>
                        <div className="case-strategy-cell">
                          <span className="mono-meta text-[var(--tinta-2)]">{copy.teamProfessorLabel}</span>
                          <p className="mt-1 text-sm font-medium text-[var(--tinta)]">
                            {project.academicInfo.team ?? copy.individual}
                            {project.academicInfo.professor
                              ? ` — ${copy.professorPrefix} ${project.academicInfo.professor}`
                              : ''}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {project.tags.map((tag) => (
                        <span key={tag} className="swiss-tag mono-meta">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="case-strategy-grid">
                      <div className="case-strategy-cell">
                        <span className="mono-meta text-[var(--tinta-2)]">{copy.stepBriefing}</span>
                        <p className="mt-2 text-sm leading-relaxed text-[var(--tinta)]">
                          {project.briefing}
                        </p>
                      </div>
                      <div className="case-strategy-cell">
                        <span className="mono-meta text-[var(--tinta-2)]">{copy.stepInsight}</span>
                        <p className="mt-2 text-sm leading-relaxed text-[var(--tinta)]">
                          {project.insight}
                        </p>
                      </div>
                      <div className="case-strategy-cell case-strategy-wide">
                        <span className="mono-meta text-[var(--tinta-2)]">
                          {copy.stepBigIdea}
                        </span>
                        <p className="mt-2 font-[var(--font-display)] text-lg font-medium leading-snug text-[var(--tinta)]">
                          {project.bigIdea}
                        </p>
                      </div>
                    </div>

                    {project.headlines && project.headlines.length > 0 && (
                      <div className="border-t border-white/10 pt-5">
                        <p className="mono-meta mb-3 text-[var(--tinta)]">
                          {copy.keyLinesLabel}
                        </p>
                        <div className="space-y-2.5">
                          {project.headlines.map((line, i) => (
                            <blockquote
                              key={i}
                              className="m-0 border border-white/10 bg-[var(--fundo)] px-4 py-3 font-[var(--font-display)] text-base font-medium text-[var(--tinta)]"
                            >
                              “{line}”
                            </blockquote>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-4">
                      <p className="mono-meta text-[var(--tinta-2)]">{copy.processLabel}</p>
                      {project.paragraphs.map((paragraph, idx) => (
                        <p
                          key={idx}
                          className="text-[15px] leading-relaxed text-[var(--tinta-2)] sm:text-base"
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 gap-6 border-t border-white/10 pt-5 sm:grid-cols-2">
                      <div>
                        <p className="mono-meta mb-3 text-[var(--tinta)]">{copy.deliverablesLabel}</p>
                        <ul className="m-0 list-none space-y-2 p-0">
                          {project.deliverables.map((item) => (
                            <li key={item} className="text-sm text-[var(--tinta-2)]">
                              — {item}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="mono-meta mb-3 text-[var(--tinta)]">{copy.channelsLabel}</p>
                        <ul className="m-0 list-none space-y-2 p-0">
                          {project.mediaChannels.map((channel) => (
                            <li key={channel} className="text-sm text-[var(--tinta-2)]">
                              — {channel}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="space-y-4 border-t border-white/10 pt-5">
                      <p className="mono-meta text-[var(--tinta-2)]">{copy.galleryLabel}</p>
                      <div className="grid grid-cols-1 gap-4">
                        {project.gallery.map((media, idx) => (
                          <figure
                            key={idx}
                            className="m-0 overflow-hidden border border-white/10 bg-[var(--fundo)]"
                          >
                            <picture>
                              <source srcSet={media.webp} type="image/webp" />
                              <img
                                src={media.jpg}
                                alt={media.alt}
                                width={media.width}
                                height={media.height}
                                loading="lazy"
                                className="w-full object-cover"
                              />
                            </picture>
                            <figcaption className="mono-meta border-t border-white/10 px-3.5 py-2.5 text-[var(--tinta-2)]">
                              {media.caption}
                            </figcaption>
                          </figure>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Single Compact Footer combining slide/video controls + external link */}
              <GlassDialogFooter className="mt-0 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                {mode === 'slides' && hasRealSlides ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="rail-icon-btn"
                      aria-label={copy.prevSlide}
                      onClick={goPrev}
                    >
                      <ChevronLeftIcon className="h-4 w-4" />
                    </button>
                    <span className="mono-meta min-w-[60px] text-center text-[var(--tinta)]">
                      {String(slideIdx + 1).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
                    </span>
                    <button
                      type="button"
                      className="rail-icon-btn"
                      aria-label={copy.nextSlide}
                      onClick={goNext}
                    >
                      <ChevronRightIcon className="h-4 w-4" />
                    </button>
                  </div>
                ) : mode === 'video' && project.videoCase ? (
                  <a
                    href={project.videoCase.mp4}
                    download={project.videoCase.downloadFilename}
                    className="rail-ghost-btn mono-meta"
                    onPointerDown={() => softSound.playTap()}
                  >
                    <DownloadIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>{copy.downloadMp4(project.videoCase.durationLabel)}</span>
                  </a>
                ) : (
                  <span className="mono-meta text-[var(--tinta-2)]">
                    {project.client} / {project.year}
                  </span>
                )}

                <div className="flex items-center gap-2">
                  {project.externalUrl && (
                    <a
                      href={project.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onPointerDown={() => softSound.playTap()}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[var(--acao)] px-4 text-xs font-semibold text-[var(--acao-texto)] transition-colors hover:bg-[var(--acao-hover)] sm:text-sm"
                    >
                      <span>{project.externalLabel ?? copy.openLinkFallback}</span>
                      <ArrowUpRightIcon className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </GlassDialogFooter>
            </div>
          )}
        </GlassDialogContent>
      </GlassDialog>

      {/* True 100vw x 100svh Fullscreen Presentation Theater Portal */}
      {typeof document !== 'undefined' &&
        theaterOpen &&
        project &&
        hasRealSlides &&
        activeSlide &&
        createPortal(
          <div
            ref={theaterRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={`${copy.theaterAriaPrefix}: ${project.title}`}
            className="slide-theater-root"
          >
            {/* Top Bar */}
            <div className="slide-theater-topbar">
              <div className="min-w-0 flex-1">
                <div className="mono-meta flex flex-wrap items-center gap-2 text-[var(--tinta)]">
                  <span>
                    SLIDE {String(slideIdx + 1).padStart(2, '0')} /{' '}
                    {String(totalSlides).padStart(2, '0')}
                  </span>
                  <span className="text-[var(--tinta-2)]">/</span>
                  <span className="line-clamp-2 min-w-0 text-[var(--tinta-2)]">{activeSlide.title}</span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  className="rail-ghost-btn mono-meta"
                  aria-label={isNativeFs ? copy.exitMonitorFsAria : copy.enterMonitorFsAria}
                  onClick={() => void toggleNativeFs()}
                >
                  <ExpandIcon className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden sm:inline">{isNativeFs ? copy.windowMode : copy.monitorFs}</span>
                </button>

                <button
                  type="button"
                  className="rail-primary-btn mono-meta"
                  aria-label={copy.exitTheaterAria}
                  onClick={() => void closeTheater()}
                >
                  <CloseIcon className="h-4 w-4" />
                  <span>{copy.exit}</span>
                </button>
              </div>
            </div>

            {/* Center Maximum-Size 16:9 Stage */}
            <div
              className="slide-theater-stage"
              onTouchStart={(e) => {
                touchStartX.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (touchStartX.current === null) return;
                const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
                const dx = endX - touchStartX.current;
                touchStartX.current = null;
                if (Math.abs(dx) > 48) {
                  if (dx < 0) goNext();
                  else goPrev();
                }
              }}
            >
              <button
                type="button"
                className="lightbox-nav-btn slide-theater-nav-left hidden shrink-0 sm:inline-flex"
                aria-label={copy.prevSlide}
                onClick={goPrev}
              >
                <ChevronLeftIcon className="h-5 w-5" />
              </button>

              <div className="slide-theater-media">
                <picture className="flex h-full w-full items-center justify-center">
                  <source srcSet={activeSlide.webp} type="image/webp" />
                  <img
                    src={activeSlide.jpg}
                    alt={activeSlide.title}
                    width={activeSlide.width}
                    height={activeSlide.height}
                    className="slide-theater-img"
                  />
                </picture>
              </div>

              <button
                type="button"
                className="lightbox-nav-btn slide-theater-nav-right hidden shrink-0 sm:inline-flex"
                aria-label={copy.nextSlide}
                onClick={goNext}
              >
                <ChevronRightIcon className="h-5 w-5" />
              </button>
            </div>

            {/* Bottom Filmstrip + Mobile Arrows */}
            <div className="slide-theater-bottom">
              <div className="flex items-center justify-between gap-2 sm:hidden">
                <button
                  type="button"
                  className="rail-icon-btn"
                  aria-label={copy.prevSlide}
                  onClick={goPrev}
                >
                  <ChevronLeftIcon className="h-4 w-4" />
                </button>
                <span className="mono-meta text-[var(--tinta-2)]">
                  {copy.swipeHint}
                </span>
                <button
                  type="button"
                  className="rail-icon-btn"
                  aria-label={copy.nextSlide}
                  onClick={goNext}
                >
                  <ChevronRightIcon className="h-4 w-4" />
                </button>
              </div>

              <div className="slide-thumbs-rail" role="tablist" aria-label={copy.quickNavAria}>
                {project.slides!.map((sl, i) => (
                  <button
                    key={`fs-${sl.webp}`}
                    type="button"
                    role="tab"
                    aria-selected={i === slideIdx}
                    aria-label={copy.goToSlideShortAria(i + 1)}
                    className={`slide-thumb-btn ${i === slideIdx ? 'is-active' : ''}`}
                    onPointerDown={() => softSound.playSwitch()}
                    onClick={() => setSlideIdx(i)}
                  >
                    <picture>
                      <source srcSet={sl.webp} type="image/webp" />
                      <img
                        src={sl.jpg}
                        alt=""
                        width={sl.width}
                        height={sl.height}
                        loading="lazy"
                        className="aspect-video w-full object-cover"
                      />
                    </picture>
                    <span className="slide-thumb-num mono-meta">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
