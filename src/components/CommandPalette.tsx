import { useEffect, useMemo, useRef, useState } from 'react';
import { m } from 'motion/react';
import {
  ARCHIVE_PHOTOS,
  PROFILE,
  PROJECTS,
  type ArchiveCategory,
  type ArchivePhoto,
  type ProjectCase,
  type ProjectCategory,
} from '@/data/portfolio';
import { ArrowUpRightIcon, CloseIcon, SearchIcon } from './Icons';
import { useDialogFocusTrap } from '@/lib/useDialogFocusTrap';
import { lockBodyScroll, unlockBodyScroll } from '@/lib/scrollLock';
import { renderCleanAmp } from '@/lib/renderCleanAmp';
import { UI_COPY, localizePhoto, localizeProject, useLanguage } from '@/lib/i18n';
import { softSound } from '@/lib/sound';

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigateSection: (id: string) => void;
  onSelectProjectCategory: (cat: ProjectCategory) => void;
  onSelectCategory: (cat: ArchiveCategory) => void;
  onSelectProject: (project: ProjectCase) => void;
  onOpenPhoto: (photos: readonly ArchivePhoto[], index: number) => void;
  onOpenHeroLightbox: () => void;
  onCopyEmail: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

interface CommandItem {
  id: string;
  group: string;
  label: string;
  hint: string;
  keywords: string;
  featured?: boolean;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onNavigateSection,
  onSelectProjectCategory,
  onSelectCategory,
  onSelectProject,
  onOpenPhoto,
  onOpenHeroLightbox,
  onCopyEmail,
  soundEnabled,
  onToggleSound,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const { lang } = useLanguage();
  const copy = UI_COPY[lang].cmdk;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [glide, setGlide] = useState<{ top: number; height: number; visible: boolean }>({
    top: 0,
    height: 44,
    visible: false,
  });
  const scrollLockedRef = useRef(false);

  const releaseScrollLock = () => {
    if (!scrollLockedRef.current) return;
    scrollLockedRef.current = false;
    unlockBodyScroll();
  };

  const executeItem = (item: CommandItem) => {
    softSound.playTap();
    releaseScrollLock();
    onClose();
    item.run();
  };

  useDialogFocusTrap(panelRef, open, inputRef);

  const items = useMemo<CommandItem[]>(() => {
    const essentials: CommandItem[] = [
      {
        id: 'nav-projetos',
        group: copy.sectionGroup,
        label: copy.secProjects,
        hint: '01',
        keywords: 'projetos publicidade propaganda advertising campanhas academico branding web cases',
        featured: true,
        run: () => {
          onSelectProjectCategory('todos');
          onNavigateSection('projetos');
        },
      },
      {
        id: 'nav-arquivo',
        group: copy.sectionGroup,
        label: copy.secArchive,
        hint: '02',
        keywords: 'arquivo galeria fotos fotografia visual archive photo 3d urbano shows palco pb bw',
        featured: true,
        run: () => {
          onSelectCategory('todos');
          onNavigateSection('arquivo');
        },
      },
      {
        id: 'nav-sobre',
        group: copy.sectionGroup,
        label: copy.secAbout,
        hint: '03',
        keywords: 'sobre about bio ferramentas tools processo process curriculo',
        featured: true,
        run: () => onNavigateSection('sobre'),
      },
      {
        id: 'nav-contato',
        group: copy.sectionGroup,
        label: copy.secContact,
        hint: '04',
        keywords: 'contato contact email behance instagram pinterest whatsapp',
        featured: true,
        run: () => onNavigateSection('contato'),
      },
    ];

    const quickActions: CommandItem[] = [
      {
        id: 'action-behance',
        group: 'Link',
        label: `Behance — /${PROFILE.behanceHandle}`,
        hint: 'BEHANCE',
        keywords: 'behance portfolio projetos daniloofaria link externo',
        featured: false,
        run: () => window.open(PROFILE.behanceUrl, '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'action-copy-email',
        group: copy.actionGroup,
        label: copy.copyEmailLabel,
        hint: 'COPY',
        keywords: 'copiar copy email mail contato contact danilo gmail',
        featured: false,
        run: () => onCopyEmail(),
      },
      {
        id: 'action-toggle-sound',
        group: copy.actionGroup,
        label: soundEnabled ? copy.soundDisable : copy.soundEnable,
        hint: soundEnabled ? 'ON' : 'OFF',
        keywords: 'som sound audio mudo mute silenciar volume clique',
        featured: false,
        run: () => onToggleSound(),
      },
      {
        id: 'action-hero-photo',
        group: copy.photoGroup,
        label: copy.heroPhotoLabel,
        hint: copy.heroHint,
        keywords: 'hero capa cover destaque archive 001 pb bw',
        featured: false,
        run: () => onOpenHeroLightbox(),
      },
    ];

    const cases: CommandItem[] = PROJECTS.map((rawProj) => {
      const proj = localizeProject(rawProj, lang);
      return {
        id: `case-${proj.id}`,
        group: proj.isAcademic ? copy.academicGroup : copy.caseGroup,
        label: proj.shortTitle,
        hint: proj.number,
        keywords:
          `${proj.title} ${proj.shortTitle} ${proj.client} ${proj.tags.join(' ')} ${proj.academicInfo?.discipline ?? ''} ${proj.videoCase ? 'video case filme mp4' : ''}`.toLowerCase(),
        featured: false,
        run: () => onSelectProject(proj),
      };
    });

    const photos: CommandItem[] = ARCHIVE_PHOTOS.map((rawPhoto, idx) => {
      const photo = localizePhoto(rawPhoto, lang);
      return {
        id: `photo-${photo.id}`,
        group: copy.photoGroup,
        label: photo.title,
        hint: String(idx + 1).padStart(2, '0'),
        keywords: `${photo.title} ${photo.categoryLabel} ${photo.location} ${photo.year}`.toLowerCase(),
        featured: false,
        run: () => onOpenPhoto(ARCHIVE_PHOTOS.map((p) => localizePhoto(p, lang)), idx),
      };
    });

    return [...essentials, ...quickActions, ...cases, ...photos];
  }, [
    copy,
    lang,
    onCopyEmail,
    onNavigateSection,
    onOpenHeroLightbox,
    onOpenPhoto,
    onSelectCategory,
    onSelectProject,
    onSelectProjectCategory,
    onToggleSound,
    soundEnabled,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.filter((item) => item.featured);
    return items
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q) ||
          item.keywords.includes(q)
      )
      .slice(0, 8);
  }, [items, query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIdx(0);
  }, [open]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    if (!scrollLockedRef.current) {
      scrollLockedRef.current = true;
      lockBodyScroll();
    }
    return () => {
      releaseScrollLock();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        softSound.playTap();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[activeIdx]) {
        e.preventDefault();
        executeItem(filtered[activeIdx]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIdx, filtered, onClose, open]);

  useEffect(() => {
    if (!open || filtered.length === 0) {
      setGlide((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const el = itemRefs.current[activeIdx];
    if (!el) return;
    setGlide({ top: el.offsetTop, height: el.offsetHeight, visible: true });
  }, [activeIdx, filtered.length, open, query, lang]);

  if (!open) return null;

  return (
    <m.div
      role="dialog"
      aria-modal="true"
      aria-label={copy.dialogAria}
      className="cmdk-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16, ease: [0.19, 1, 0.22, 1] }}
    >
      <button
        type="button"
        aria-label={copy.closeBackdropAria}
        tabIndex={-1}
        className="absolute inset-0 z-0 cursor-default border-0 bg-transparent p-0"
        onClick={() => {
          softSound.playTap();
          onClose();
        }}
      />

      <m.div
        ref={panelRef}
        tabIndex={-1}
        className="cmdk-panel relative z-[1]"
        initial={{ opacity: 0, y: -12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.98 }}
        transition={{ duration: 0.2, ease: [0.19, 1, 0.22, 1] }}
      >
        <div className="cmdk-input-row">
          <SearchIcon className="h-4 w-4 shrink-0 text-[var(--tinta-2)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.placeholder}
            aria-label={copy.dialogAria}
            className="cmdk-input"
          />
          <button
            type="button"
            className="rail-icon-btn h-11 w-11"
            aria-label={copy.closeEscAria}
            onClick={() => {
              softSound.playTap();
              onClose();
            }}
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="cmdk-list" role="listbox" aria-label={copy.resultsAria}>
          {filtered.length === 0 ? (
            <div className="cmdk-empty">
              <p className="mono-meta">{copy.noResults} &quot;{query}&quot;.</p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {(lang === 'en'
                  ? ['Havaianas', 'SWABOY', 'Archive', 'Email']
                  : ['Havaianas', 'SWABOY', 'Arquivo', 'E-mail']
                ).map((term) => (
                  <button
                    key={term}
                    type="button"
                    className="rail-ghost-btn mono-meta"
                    onClick={() => setQuery(term)}
                  >
                    {term}
                  </button>
                ))}
                <button
                  type="button"
                  className="rail-primary-btn mono-meta"
                  onClick={() => setQuery('')}
                >
                  {copy.clearSearch}
                </button>
              </div>
            </div>
          ) : (
            <>
              <div
                className="cmdk-glide-highlight"
                aria-hidden="true"
                style={{
                  height: glide.height,
                  transform: `translate3d(0, ${glide.top}px, 0)`,
                  opacity: glide.visible ? 1 : 0,
                }}
              />
              {filtered.map((item, idx) => {
                const isSelected = idx === activeIdx;
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`cmdk-item ${isSelected ? 'is-selected' : ''}`}
                    onPointerEnter={() => setActiveIdx(idx)}
                    onClick={() => executeItem(item)}
                  >
                    <span className="min-w-0 truncate">
                      <span className="mono-meta mr-3 text-[var(--tinta-2)]">{item.group}</span>
                      <span className="font-[var(--font-display)] text-sm font-medium text-[var(--tinta)]">
                        {renderCleanAmp(item.label)}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2 text-[var(--tinta-2)]">
                      <span className="mono-meta">{item.hint}</span>
                      <ArrowUpRightIcon className="h-3.5 w-3.5" />
                    </span>
                  </button>
                );
              })}
            </>
          )}
        </div>

        <div className="cmdk-footer mono-meta">
          <span>{copy.footerHint}</span>
          <span>{copy.escClose}</span>
        </div>
      </m.div>
    </m.div>
  );
}
