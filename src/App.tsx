import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import { GlassButton } from '@/components/liquid-glass/glass-button';
import { GlassToaster, toast } from '@/components/liquid-glass/glass-toast';
import {
  PROFILE,
  type ArchiveCategory,
  type ArchivePhoto,
  type ProjectCase,
  type ProjectCategory,
} from '@/data/portfolio';
import {
  ApertureMarkIcon,
  ArrowDownIcon,
  ArrowUpRightIcon,
  SearchIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from './components/Icons';
import { VisualArchiveSection } from './components/VisualArchiveSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ContactSection } from './components/ContactSection';
import { AnidoodleInkMark } from './components/AnidoodleInkMark';
import { CreativePipelineDiagram } from './components/CreativePipelineDiagram';
import { Magnet } from './components/Magnet';
import { SparkVfx } from './components/SparkVfx';
import {
  SpatialBackdropScene,
  type SpatialSceneState,
} from './components/three/SpatialBackdropScene';
import { copyTextReliably } from './lib/clipboard';
import { warmGalleryAssets } from './lib/galleryPreload';
import { SmoothScrollController } from './lib/smoothScroll';
import { UI_COPY, localizePhoto, localizeProject, useLanguage } from './lib/i18n';
import { softSound } from './lib/sound';

const PhotoLightbox = lazy(() =>
  import('./components/PhotoLightbox').then((mod) => ({ default: mod.PhotoLightbox }))
);

const ProjectCaseModal = lazy(() =>
  import('./components/ProjectCaseModal').then((mod) => ({ default: mod.ProjectCaseModal }))
);

const CommandPalette = lazy(() =>
  import('./components/CommandPalette').then((mod) => ({ default: mod.CommandPalette }))
);

const NAV_ITEMS = [
  { id: 'projetos', label: 'Publicidade', code: '01' },
  { id: 'arquivo', label: 'Fotografia', code: '02' },
  { id: 'sobre', label: 'Sobre', code: '03' },
  { id: 'contato', label: 'Contato', code: '04' },
] as const;

const HERO_AS_ARCHIVE_PHOTO: ArchivePhoto = {
  id: 'hero-archive-001',
  code: PROFILE.heroFrameCode,
  title: 'Palco & Monólito',
  category: 'shows',
  categories: ['shows', 'pb'],
  categoryLabel: 'Shows & Palco · P&B',
  year: '2026',
  camera: 'Arquivo Autoral',
  lens: 'Palco · Ao Vivo',
  exposure: 'P&B · Alto Contraste',
  location: `Omni Festival — ${PROFILE.city}, ${PROFILE.country}`,
  context:
    'Enquadramento frontal simétrico no Omni Festival em preto e branco destacando o símbolo em néon no topo, o telão vertical com feixes radiais e a presença do artista diante da plateia.',
  webp: PROFILE.heroPhoto.webp,
  jpg: PROFILE.heroPhoto.jpg,
  width: PROFILE.heroPhoto.width,
  height: PROFILE.heroPhoto.height,
  aspectClass: 'aspect-[3/4]',
};

function renderCleanAmp(text: string) {
  if (!text.includes('&')) return text;
  const parts = text.split('&');
  return parts.map((part, idx) => (
    <span key={idx}>
      {part}
      {idx < parts.length - 1 ? <span className="amp-clean">&amp;</span> : null}
    </span>
  ));
}

export default function App() {
  const { lang, toggleLang } = useLanguage();
  const copy = UI_COPY[lang];
  const [activeProjectCategory, setActiveProjectCategory] = useState<ProjectCategory>('todos');
  const [activeCategory, setActiveCategory] = useState<ArchiveCategory>('todos');
  const [activeSection, setActiveSection] = useState<string>('top');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [cmdkOpen, setCmdkOpen] = useState<boolean>(false);
  const [lightboxState, setLightboxState] = useState<{
    photos: readonly ArchivePhoto[];
    index: number;
  } | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectCase | null>(null);
  const [sparkBurst, setSparkBurst] = useState<{ x: number; y: number; id: number } | null>(null);

  const scrollerRef = useRef<SmoothScrollController | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const navLinkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [navGlide, setNavGlide] = useState<{ left: number; width: number; visible: boolean }>({
    left: 0,
    width: 0,
    visible: false,
  });

  const activeNavTarget = hoveredNav ?? (activeSection !== 'top' ? activeSection : null);

  useEffect(() => {
    const el = activeNavTarget ? navLinkRefs.current[activeNavTarget] : null;
    if (!el) {
      setNavGlide((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    setNavGlide({ left: el.offsetLeft, width: el.offsetWidth, visible: true });
  }, [activeNavTarget, lang]);

  const spatialStateRef = useRef<SpatialSceneState>({
    scrollProgress: 0,
    scrollVelocity: 0,
    pointerX: 0,
    pointerY: 0,
    pointerVx: 0,
    pointerVy: 0,
    isDragging: false,
  });

  // 1. Scroll/pointer telemetry bridge + Cmd+K shortcut
  useEffect(() => {
    const scroller = new SmoothScrollController();
    scroller.attach();
    scrollerRef.current = scroller;

    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const shouldStartAtTop = () => !window.location.hash || window.location.hash === '#top';

    if (shouldStartAtTop()) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }

    let lastY = Math.max(0, window.scrollY);
    let headerOffset = 0;
    const HEADER_HIDE_PX = 66;
    let viewportW = Math.max(window.innerWidth, 1);
    let viewportH = Math.max(window.innerHeight, 1);
    let cachedMaxY = Math.max(1, document.documentElement.scrollHeight - viewportH);
    let scrollRafId = 0;
    let settleTopRafId = 0;
    let userScrolledEarly = false;
    let pendingProgress = 0;
    let pendingHeaderOffset = 0;

    const refreshMetrics = () => {
      viewportW = Math.max(window.innerWidth, 1);
      viewportH = Math.max(window.innerHeight, 1);
      cachedMaxY = Math.max(1, document.documentElement.scrollHeight - viewportH);
    };

    const resizeObs =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(refreshMetrics) : null;
    resizeObs?.observe(document.body);

    const flushScrollDom = () => {
      scrollRafId = 0;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${pendingProgress})`;
      }
      if (headerRef.current) {
        const px = pendingHeaderOffset;
        const hidden = px >= HEADER_HIDE_PX - 1;
        headerRef.current.style.transform = `translate3d(0, ${-px.toFixed(1)}px, 0)`;
        headerRef.current.style.opacity = hidden ? '0' : String((1 - px / HEADER_HIDE_PX).toFixed(3));
        headerRef.current.style.pointerEvents = hidden ? 'none' : 'auto';
        // Skip GPU backdrop-filter compositing completely while topbar is scrolled out of view
        headerRef.current.style.visibility = hidden ? 'hidden' : 'visible';
      }
    };

    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      const dy = y - lastY;
      const progress = Math.max(0, Math.min(1, y / cachedMaxY));
      spatialStateRef.current.scrollProgress = progress;
      spatialStateRef.current.scrollVelocity = dy * 0.01;
      lastY = y;

      // Proportional scroll-linked topbar: recedes as you scroll down, returns pixel-by-pixel as you scroll up
      if (y <= 16) {
        headerOffset = 0;
      } else {
        headerOffset = Math.max(0, Math.min(HEADER_HIDE_PX, headerOffset + dy));
      }

      pendingProgress = progress;
      pendingHeaderOffset = headerOffset;
      if (!scrollRafId) {
        scrollRafId = window.requestAnimationFrame(flushScrollDom);
      }
    };

    let prevPtrX = 0;
    let prevPtrY = 0;
    let hasPtr = false;

    const updatePointerSmoke = (clientX: number, clientY: number, boost = 1) => {
      const nx = (clientX / viewportW) * 2 - 1;
      const ny = -(clientY / viewportH) * 2 + 1;
      if (hasPtr) {
        const vx = Math.max(-2.5, Math.min(2.5, (nx - prevPtrX) * 14 * boost));
        const vy = Math.max(-2.5, Math.min(2.5, (ny - prevPtrY) * 14 * boost));
        spatialStateRef.current.pointerVx = vx;
        spatialStateRef.current.pointerVy = vy;
      }
      prevPtrX = nx;
      prevPtrY = ny;
      hasPtr = true;
      spatialStateRef.current.pointerX = nx;
      spatialStateRef.current.pointerY = ny;
    };

    const onPointerMove = (e: PointerEvent) => {
      const dragging = e.buttons > 0 || e.pointerType === 'touch';
      spatialStateRef.current.isDragging = dragging;
      const dragBoost = dragging ? 1.75 : 1;
      updatePointerSmoke(e.clientX, e.clientY, dragBoost);
    };

    const onPointerDownSmoke = (e: PointerEvent) => {
      spatialStateRef.current.isDragging = true;
      updatePointerSmoke(e.clientX, e.clientY, 1.5);
    };

    const onPointerUpSmoke = () => {
      spatialStateRef.current.isDragging = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      spatialStateRef.current.isDragging = true;
      updatePointerSmoke(touch.clientX, touch.clientY, 1.85);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        softSound.playSwitch();
        setCmdkOpen((prev) => !prev);
      }
    };

    const onFirstPointer = () => {
      softSound.warmUp();
      window.removeEventListener('pointerdown', onFirstPointer);
    };

    const markUserScroll = () => {
      userScrolledEarly = true;
    };

    const forceTopNow = () => {
      if (!shouldStartAtTop()) return;
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      lastY = 0;
      headerOffset = 0;
      onScroll();
    };

    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted || !userScrolledEarly) {
        forceTopNow();
      }
    };

    onScroll();
    if (shouldStartAtTop()) {
      settleTopRafId = window.requestAnimationFrame(() => {
        settleTopRafId = 0;
        if (!userScrolledEarly && window.scrollY > 0) {
          forceTopNow();
        }
      });
    }

    window.addEventListener('wheel', markUserScroll, { passive: true, once: true });
    window.addEventListener('touchstart', markUserScroll, { passive: true, once: true });
    window.addEventListener('pageshow', onPageShow);
    window.addEventListener('resize', refreshMetrics, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDownSmoke, { passive: true });
    window.addEventListener('pointerup', onPointerUpSmoke, { passive: true });
    window.addEventListener('pointercancel', onPointerUpSmoke, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onPointerUpSmoke, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onFirstPointer, { passive: true });

    return () => {
      if (scrollRafId) window.cancelAnimationFrame(scrollRafId);
      if (settleTopRafId) window.cancelAnimationFrame(settleTopRafId);
      resizeObs?.disconnect();
      scroller.detach();
      window.removeEventListener('wheel', markUserScroll);
      window.removeEventListener('touchstart', markUserScroll);
      window.removeEventListener('pageshow', onPageShow);
      window.removeEventListener('resize', refreshMetrics);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDownSmoke);
      window.removeEventListener('pointerup', onPointerUpSmoke);
      window.removeEventListener('pointercancel', onPointerUpSmoke);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onPointerUpSmoke);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onFirstPointer);
    };
  }, []);

  // 2. Deferred GSAP Scroll Choreography (Hero entrance runs instantly via GPU CSS keyframes)
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    let cancelled = false;
    let ctx: { revert: () => void } | null = null;
    let bodyResizeObs: ResizeObserver | null = null;

    const rafId = window.requestAnimationFrame(() => {
      Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
        .then(([gsapMod, stMod]) => {
          if (cancelled) return;
          const gsap = gsapMod.default;
          const { ScrollTrigger } = stMod;
          gsap.registerPlugin(ScrollTrigger);
          ScrollTrigger.config({ ignoreMobileResize: true });

          ctx = gsap.context(() => {
            // Editorial section headers
            gsap.utils.toArray<HTMLElement>('[data-gsap-reveal]').forEach((el) => {
              gsap.fromTo(
                el,
                { y: 20, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.56,
                  ease: 'power3.out',
                  clearProps: 'transform,opacity',
                  scrollTrigger: {
                    trigger: el,
                    start: 'top 88%',
                    once: true,
                  },
                }
              );
            });

            // About Bento cells staggered cascade (y + opacity only to keep 1px hairline seams locked)
            const aboutCells = gsap.utils.toArray<HTMLElement>('.bravemark-bento .bravemark-cell');
            if (aboutCells.length) {
              gsap.fromTo(
                aboutCells,
                { y: 20, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.56,
                  stagger: 0.065,
                  ease: 'power3.out',
                  clearProps: 'transform,opacity',
                  scrollTrigger: {
                    trigger: '.bravemark-bento',
                    start: 'top 88%',
                    once: true,
                  },
                }
              );
            }

            // Creative Focus & Tools index rows slide in sequentially
            gsap.utils.toArray<HTMLElement>('.swiss-index-list').forEach((list) => {
              const items = list.querySelectorAll<HTMLElement>('.swiss-index-item');
              if (!items.length) return;
              gsap.fromTo(
                items,
                { x: -12, opacity: 0 },
                {
                  x: 0,
                  opacity: 1,
                  duration: 0.44,
                  stagger: 0.038,
                  ease: 'power3.out',
                  clearProps: 'transform,opacity',
                  scrollTrigger: {
                    trigger: list,
                    start: 'top 88%',
                    once: true,
                  },
                }
              );
            });

            // Creative Pipeline 4-stage cards staggered rise
            const pipelineCards = gsap.utils.toArray<HTMLElement>('.pipeline-step-card');
            if (pipelineCards.length) {
              gsap.fromTo(
                pipelineCards,
                { y: 16, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.48,
                  stagger: 0.055,
                  ease: 'power3.out',
                  clearProps: 'transform,opacity',
                  scrollTrigger: {
                    trigger: '.pipeline-steps-grid',
                    start: 'top 88%',
                    once: true,
                  },
                }
              );
            }

            // Contact Bento cells staggered entrance (keeps 1px hairline seams locked)
            const contactCells = gsap.utils.toArray<HTMLElement>('.contact-bento-cell');
            if (contactCells.length) {
              gsap.fromTo(
                contactCells,
                { y: 20, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.54,
                  stagger: 0.06,
                  ease: 'power3.out',
                  clearProps: 'transform,opacity',
                  scrollTrigger: {
                    trigger: '.contact-bento-grid',
                    start: 'top 88%',
                    once: true,
                  },
                }
              );
            }

            // Footer colophon reveal
            const footerBar = document.querySelector<HTMLElement>('.site-footer-bar');
            if (footerBar) {
              gsap.fromTo(
                footerBar,
                { y: 12, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.48,
                  ease: 'power3.out',
                  clearProps: 'transform,opacity',
                  scrollTrigger: {
                    trigger: footerBar,
                    start: 'top 92%',
                    once: true,
                  },
                }
              );
            }
          });

          // Re-sync ScrollTrigger positions if switching 3D <-> Masonry/Grid changes document height
          if (typeof ResizeObserver !== 'undefined') {
            let lastH = document.documentElement.scrollHeight;
            let refreshTimer = 0;
            bodyResizeObs = new ResizeObserver(() => {
              const nextH = document.documentElement.scrollHeight;
              if (Math.abs(nextH - lastH) > 40) {
                lastH = nextH;
                window.clearTimeout(refreshTimer);
                refreshTimer = window.setTimeout(() => {
                  if (!cancelled) ScrollTrigger.refresh();
                }, 140);
              }
            });
            bodyResizeObs.observe(document.body);
          }
        })
        .catch(() => {
          // Graceful fallback: elements stay visible without GSAP
        });
    });

    // Warm cover/archive WebPs gently during browser idle time so initial scroll never hitches
    const warmTimer = window.setTimeout(() => {
      warmGalleryAssets();
    }, 900);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(warmTimer);
      bodyResizeObs?.disconnect();
      ctx?.revert();
    };
  }, []);

  // 3. Track active chapter in the single top navigation bar
  useEffect(() => {
    const ids = ['top', ...NAV_ITEMS.map((i) => i.id)];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!elements.length || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) {
          setActiveSection(visible.target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = useCallback((id: string) => {
    softSound.playTap();
    if (id === 'top') {
      scrollerRef.current?.scrollTo(0);
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - 64;
    scrollerRef.current?.scrollTo(top);
  }, []);

  const handleToggleSound = useCallback(async () => {
    const next = await softSound.setEnabled(!soundEnabled);
    setSoundEnabled(next);
  }, [soundEnabled]);

  const handleOpenPhoto = useCallback((photos: readonly ArchivePhoto[], index: number) => {
    setLightboxState({ photos, index });
  }, []);

  const handleOpenHeroLightbox = useCallback(() => {
    softSound.playTap();
    setLightboxState({
      photos: [
        {
          ...HERO_AS_ARCHIVE_PHOTO,
          code: copy.hero.frameCode,
          title: copy.hero.photoTitle,
          categoryLabel: copy.hero.photoCategory,
          lens: copy.hero.photoLens,
          exposure: copy.hero.photoExposure,
          context: copy.hero.photoContext,
        },
      ],
      index: 0,
    });
  }, [copy.hero]);

  const handleChangeLightboxIndex = useCallback((nextIndex: number) => {
    setLightboxState((prev) => (prev ? { ...prev, index: nextIndex } : null));
  }, []);

  const handleCloseLightbox = useCallback(() => {
    setLightboxState(null);
  }, []);

  const handleBackToTop = useCallback(() => {
    scrollToSection('top');
  }, [scrollToSection]);

  const handleTriggerBurst = useCallback((x: number, y: number) => {
    setSparkBurst({ x, y, id: Date.now() });
  }, []);

  const handleQuickCopyEmail = useCallback(async () => {
    const ok = await copyTextReliably(PROFILE.email);
    if (ok) {
      softSound.playCelebrate();
      toast.success(UI_COPY[lang].toast.emailCopied);
    } else {
      toast.info(`${UI_COPY[lang].toast.emailFallbackPrefix}: ${PROFILE.email}`);
    }
  }, [lang]);

  const spotlightRectsRef = useRef(
    new WeakMap<HTMLElement, { left: number; topDoc: number; width: number; height: number }>()
  );

  const cacheElementRect = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    const entry = {
      left: r.left,
      topDoc: r.top + window.scrollY,
      width: Math.max(r.width, 1),
      height: Math.max(r.height, 1),
    };
    spotlightRectsRef.current.set(el, entry);
    return entry;
  };

  const handleSpotlightEnter = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    cacheElementRect(e.currentTarget);
  };

  const handleSpotlightMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    const rect = spotlightRectsRef.current.get(el) ?? cacheElementRect(el);
    el.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(0)}px`);
    el.style.setProperty('--my', `${(e.clientY + window.scrollY - rect.topDoc).toFixed(0)}px`);
  };

  // Subtle glare highlight on the Hero film plate (zero layout reflow on pointermove)
  const handleHeroPlateEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse') return;
    cacheElementRect(e.currentTarget);
  };

  const handleHeroPlateMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    const rect = spotlightRectsRef.current.get(el) ?? cacheElementRect(el);
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY + window.scrollY - rect.topDoc) / rect.height;
    el.style.setProperty('--hero-rx', `${((0.5 - py) * 6).toFixed(2)}deg`);
    el.style.setProperty('--hero-ry', `${((px - 0.5) * 7).toFixed(2)}deg`);
    el.style.setProperty('--hero-glare-x', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--hero-glare-y', `${(py * 100).toFixed(1)}%`);
  };

  const handleHeroPlateLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = e.currentTarget;
    el.style.setProperty('--hero-rx', '0deg');
    el.style.setProperty('--hero-ry', '0deg');
  };

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        {/* Instant Full-Site Interactive Smoke + 3D Optical Corridor */}
        <SpatialBackdropScene stateRef={spatialStateRef} />

        {/* Monochrome Micro-Burst VFX on CTA confirmations */}
        <SparkVfx burst={sparkBurst} />

        {/* Skip Link */}
        <a href="#conteudo-principal" className="skip-link">
          {copy.skipLink}
        </a>

        {/* Single Clean Top Navigation Bar (auto-hides on scroll down, returns on scroll up) */}
        <header ref={headerRef} className="swiss-topbar" data-hidden="false">
          <div className="swiss-topbar-inner">
            <a
              href="#top"
              className="brand-wordmark"
              onPointerDown={() => softSound.playTap()}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('top');
              }}
            >
              <ApertureMarkIcon className="brand-mark-svg" />
              <span>{PROFILE.name}</span>
            </a>

            <nav
              className="desktop-nav"
              aria-label={copy.header.navAria}
              onPointerLeave={() => setHoveredNav(null)}
            >
              <span
                className="desktop-nav-glide"
                aria-hidden="true"
                style={{
                  width: navGlide.width,
                  transform: `translate3d(${navGlide.left}px, -50%, 0)`,
                  opacity: navGlide.visible ? 1 : 0,
                }}
              />
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  ref={(el) => {
                    navLinkRefs.current[item.id] = el;
                  }}
                  href={`#${item.id}`}
                  className="nav-link"
                  aria-current={activeSection === item.id ? 'true' : undefined}
                  onPointerEnter={() => setHoveredNav(item.id)}
                  onFocus={() => setHoveredNav(item.id)}
                  onBlur={() => setHoveredNav(null)}
                  onPointerDown={() => softSound.playTap()}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.id);
                  }}
                >
                  <span>{copy.nav[item.id]}</span>
                </a>
              ))}
            </nav>

            <div className="header-controls">
              <div className="header-status-pill mono-meta" aria-label={copy.header.statusAria}>
                <span>
                  {PROFILE.city}, {PROFILE.country}
                </span>
                <span aria-hidden="true">·</span>
                <span className="status-dot-wrap">
                  <span className="status-dot" aria-hidden="true" />
                  <span>{copy.header.availability}</span>
                </span>
              </div>

              <button
                type="button"
                className="lang-switch-btn mono-meta"
                aria-label={copy.header.langLabel}
                title={copy.header.langLabel}
                onPointerDown={() => softSound.playSwitch()}
                onClick={toggleLang}
              >
                <span className={`lang-switch-opt ${lang === 'pt' ? 'is-active' : ''}`}>PT</span>
                <span className="lang-switch-sep" aria-hidden="true">|</span>
                <span className={`lang-switch-opt ${lang === 'en' ? 'is-active' : ''}`}>EN</span>
              </button>

              <button
                type="button"
                className="rail-icon-btn"
                aria-label={copy.header.searchLabel}
                title={copy.header.searchLabel}
                onPointerDown={() => softSound.playSwitch()}
                onClick={() => setCmdkOpen(true)}
              >
                <SearchIcon className="h-4 w-4 shrink-0" />
              </button>

              <button
                type="button"
                className="rail-icon-btn"
                aria-label={soundEnabled ? copy.header.soundOn : copy.header.soundOff}
                aria-pressed={soundEnabled}
                onClick={handleToggleSound}
              >
                {soundEnabled ? (
                  <VolumeOnIcon className="h-4 w-4" />
                ) : (
                  <VolumeOffIcon className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="swiss-progress-bar" aria-hidden="true">
            <div ref={progressBarRef} className="swiss-progress-fill" />
          </div>
        </header>

        <main id="conteudo-principal" className="spatial-main" tabIndex={-1}>
          {/* Hero Poster (100svh) */}
          <section id="top" className="poster-hero" aria-labelledby="hero-heading">
            <div className="archive-wrap poster-hero-inner">
              <div className="poster-hero-meta mono-meta hero-reveal-fade">
                <span>{copy.hero.tagline}</span>
                <span className="hidden sm:inline">{copy.hero.portfolioYear}</span>
              </div>

              <h1 id="hero-heading" className="poster-hero-title">
                <span className="hero-line-mask">
                  <span className="hero-reveal-line block">{PROFILE.firstLineName}</span>
                </span>
                <span className="hero-line-mask poster-title-indent">
                  <span className="hero-reveal-line block">{PROFILE.secondLineName}</span>
                </span>
              </h1>

              <div className="poster-hero-lower">
                <div className="poster-hero-left hero-reveal-fade">
                  <p className="poster-hero-summary">{copy.hero.summary}</p>

                  <div className="hero-actions">
                    <Magnet strength={0.18}>
                      <GlassButton
                        material="tinted"
                        size="lg"
                        icon={<ArrowDownIcon className="h-4 w-4" />}
                        className="bg-[var(--acao)] text-[var(--acao-texto)]"
                        onPointerDown={() => softSound.playTap()}
                        onClick={() => scrollToSection('projetos')}
                      >
                        {copy.hero.primaryCta}
                      </GlassButton>
                    </Magnet>

                    <a
                      href="#arquivo"
                      className="hero-secondary-link"
                      onPointerDown={() => softSound.playTap()}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection('arquivo');
                      }}
                    >
                      <span>{copy.hero.secondaryCta}</span>
                      <ArrowUpRightIcon className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <div className="hero-mobile-status mono-meta">
                    <span>
                      {PROFILE.city}, {PROFILE.country}
                    </span>
                    <span className="status-dot-wrap">
                      <span className="status-dot" aria-hidden="true" />
                      <span>{copy.header.availability}</span>
                    </span>
                  </div>
                </div>

                {/* Featured Hero Film Plate */}
                <div className="poster-hero-plate-col hero-reveal-plate">
                  <figure className="poster-plate-figure">
                    <button
                      type="button"
                      className="poster-plate-btn"
                      aria-label={`${copy.header.heroExpandPrefix}: ${copy.hero.photoTitle}`}
                      onPointerEnter={handleHeroPlateEnter}
                      onPointerMove={handleHeroPlateMove}
                      onPointerLeave={handleHeroPlateLeave}
                      onClick={handleOpenHeroLightbox}
                    >
                      <picture>
                        <source srcSet={PROFILE.heroPhoto.webp} type="image/webp" />
                        <img
                          src={PROFILE.heroPhoto.jpg}
                          alt={PROFILE.heroPhoto.alt}
                          width={PROFILE.heroPhoto.width}
                          height={PROFILE.heroPhoto.height}
                          fetchPriority="high"
                          decoding="sync"
                          className="poster-plate-img"
                        />
                      </picture>
                      <span className="poster-plate-glare" aria-hidden="true" />
                    </button>

                    <figcaption className="poster-plate-caption mono-meta">
                      <span>{copy.hero.frameCode}</span>
                      <span>{copy.hero.frameMeta}</span>
                    </figcaption>
                  </figure>
                </div>
              </div>
            </div>
          </section>

          {/* 01 / Publicidade & Propaganda */}
          <ProjectsSection
            activeCategory={activeProjectCategory}
            onChangeCategory={setActiveProjectCategory}
            onSelectProject={setSelectedProject}
          />

          {/* 02 / Fotografia (Visual Archive 3D + Folha Masonry) */}
          <VisualArchiveSection
            activeCategory={activeCategory}
            onChangeCategory={setActiveCategory}
            onOpenPhoto={handleOpenPhoto}
          />

          {/* 03 / Sobre & Processo Criativo */}
          <section id="sobre" className="section-about" aria-labelledby="heading-sobre">
            <div className="archive-wrap">
              <div className="swiss-section-head" data-gsap-reveal>
                <div>
                  {/* slop-lint-disable-next-line — numeração editorial 01/02/03/04 solicitada no brief */}
                  <p className="mono-meta text-[var(--tinta-2)]">{copy.about.eyebrow}</p>
                  <h2 id="heading-sobre" className="swiss-section-title">
                    {copy.about.title}
                  </h2>
                </div>
                <AnidoodleInkMark />
              </div>
            </div>

            <div className="bravemark-bento">
              {/* Cell 1: Bio */}
              <div
                className="bravemark-cell bravemark-cell-bio spotlight-surface"
                onPointerEnter={handleSpotlightEnter}
                onPointerMove={handleSpotlightMove}
              >
                <span className="mono-meta text-[var(--tinta-2)]">{copy.about.profileLabel}</span>
                <p className="about-lead">{renderCleanAmp(copy.about.bioLead)}</p>
                <div className="space-y-4">
                  {copy.about.bioParagraphs.map((paragraph, idx) => (
                    <p key={idx} className="about-paragraph">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>

              {/* Cell 2: Foco Criativo */}
              <div
                className="bravemark-cell bravemark-cell-focus spotlight-surface"
                onPointerEnter={handleSpotlightEnter}
                onPointerMove={handleSpotlightMove}
              >
                <h3 className="mono-meta text-[var(--tinta-2)]">{copy.about.focusLabel}</h3>
                <ul className="swiss-index-list">
                  {copy.about.creativeFocus.map((item, i) => (
                    <li key={item.label} className="swiss-index-item">
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="index-item-label">{renderCleanAmp(item.label)}</span>
                        <span className="mono-meta text-[var(--tinta-2)]">0{i + 1}</span>
                      </div>
                      <span className="index-item-detail">{item.detail}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Cell 3: Interactive Creative Pipeline Diagram */}
              <div
                className="bravemark-cell bravemark-cell-full spotlight-surface"
                onPointerEnter={handleSpotlightEnter}
                onPointerMove={handleSpotlightMove}
              >
                <CreativePipelineDiagram />
              </div>

              {/* Cell 4: Ferramentas */}
              <div
                className="bravemark-cell bravemark-cell-tools spotlight-surface"
                onPointerEnter={handleSpotlightEnter}
                onPointerMove={handleSpotlightMove}
              >
                <h3 className="mono-meta text-[var(--tinta-2)]">{copy.about.toolsLabel}</h3>
                <ul className="swiss-index-list">
                  {copy.about.tools.map((tool) => (
                    <li key={tool.name} className="swiss-index-item swiss-index-inline">
                      <span className="index-item-label">{tool.name}</span>
                      <span className="mono-meta text-[var(--tinta-2)]">{tool.role}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Cell 5: Base & Status */}
              <div
                className="bravemark-cell bravemark-cell-status spotlight-surface"
                onPointerEnter={handleSpotlightEnter}
                onPointerMove={handleSpotlightMove}
              >
                <span className="mono-meta text-[var(--tinta-2)]">{copy.about.baseLabel}</span>
                <div className="space-y-4">
                  <p className="font-[var(--font-display)] text-2xl font-semibold tracking-tight text-[var(--tinta)] sm:text-3xl">
                    {PROFILE.city}, {PROFILE.country}
                  </p>
                  <div className="status-dot-wrap mono-meta">
                    <span className="status-dot" aria-hidden="true" />
                    <span>{copy.header.availability}</span>
                  </div>
                  <p className="max-w-md text-sm text-[var(--tinta-2)]">{copy.about.baseDesc}</p>
                </div>

                <div className="pt-2">
                  <a
                    href="#contato"
                    className="hero-secondary-link"
                    onPointerDown={() => softSound.playTap()}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection('contato');
                    }}
                  >
                    <span>{copy.about.startConversation}</span>
                    <ArrowUpRightIcon className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* 04 / Contato & Rodapé */}
        <ContactSection onBackToTop={handleBackToTop} onTriggerBurst={handleTriggerBurst} />

        {/* Lazy-loaded Fullscreen Lightbox */}
        <AnimatePresence>
          {lightboxState && (
            <Suspense fallback={null}>
              <PhotoLightbox
                photos={lightboxState.photos.map((p) => localizePhoto(p, lang))}
                currentIndex={lightboxState.index}
                onClose={handleCloseLightbox}
                onChangeIndex={handleChangeLightboxIndex}
              />
            </Suspense>
          )}
        </AnimatePresence>

        {/* Lazy-loaded Case Study Modal + Pitch Deck (mounts only when a project is opened) */}
        {selectedProject && (
          <Suspense fallback={null}>
            <ProjectCaseModal
              project={localizeProject(selectedProject, lang)}
              onOpenChange={(open) => {
                if (!open) setSelectedProject(null);
              }}
            />
          </Suspense>
        )}

        {/* Lazy-loaded Command Palette (Cmd+K / Ctrl+K) */}
        <AnimatePresence>
          {cmdkOpen && (
            <Suspense fallback={null}>
              <CommandPalette
                open={cmdkOpen}
                onClose={() => setCmdkOpen(false)}
                onNavigateSection={scrollToSection}
                onSelectProjectCategory={setActiveProjectCategory}
                onSelectCategory={setActiveCategory}
                onSelectProject={setSelectedProject}
                onOpenPhoto={handleOpenPhoto}
                onOpenHeroLightbox={handleOpenHeroLightbox}
                onCopyEmail={handleQuickCopyEmail}
                soundEnabled={soundEnabled}
                onToggleSound={handleToggleSound}
              />
            </Suspense>
          )}
        </AnimatePresence>

        {/* Liquid Glass Toast */}
        <GlassToaster side="bottom" align="center" gather={false} />
      </MotionConfig>
    </LazyMotion>
  );
}
