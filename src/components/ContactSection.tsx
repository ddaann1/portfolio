import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PROFILE } from '@/data/portfolio';
import { GlassButton } from '@/components/liquid-glass/glass-button';
import { GlassTabs } from '@/components/liquid-glass/glass-tabs';
import { toast } from '@/components/liquid-glass/glass-toast';
import { ArrowUpIcon, ArrowUpRightIcon, CheckIcon } from './Icons';
import { copyTextReliably } from '@/lib/clipboard';
import { UI_COPY, useLanguage } from '@/lib/i18n';
import { softSound } from '@/lib/sound';

function formatRioTime(): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '';
  }
}

interface ContactSectionProps {
  onBackToTop: () => void;
  onTriggerBurst: (x: number, y: number) => void;
}

export const ContactSection = memo(function ContactSection({
  onBackToTop,
  onTriggerBurst,
}: ContactSectionProps) {
  const copyWrapRef = useRef<HTMLDivElement | null>(null);
  const waBtnRef = useRef<HTMLAnchorElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const { lang } = useLanguage();
  const copy = UI_COPY[lang].contact;
  const [waTopic, setWaTopic] = useState<'estagio' | 'branding' | 'fotografia'>('estagio');
  const [copied, setCopied] = useState(false);
  const [rioTime, setRioTime] = useState<string>(() => formatRioTime());

  const topicOptions = useMemo(
    () =>
      copy.whatsappTopics.map((item) => ({
        value: item.id,
        label: item.label,
      })),
    [copy.whatsappTopics]
  );

  const activeTopicMessage =
    copy.whatsappTopics.find((item) => item.id === waTopic)?.message ??
    copy.whatsappTopics[0].message;

  useEffect(() => {
    const id = window.setInterval(() => {
      setRioTime(formatRioTime());
    }, 30000);
    return () => {
      window.clearInterval(id);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const whatsappUrl = `https://wa.me/${PROFILE.whatsappNumber}?text=${encodeURIComponent(
    activeTopicMessage
  )}`;

  const spotlightRectsRef = useRef(
    new WeakMap<HTMLElement, { left: number; topDoc: number }>()
  );

  const handleCellSpotlightEnter = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    spotlightRectsRef.current.set(e.currentTarget, {
      left: r.left,
      topDoc: r.top + window.scrollY,
    });
  }, []);

  const handleCellSpotlight = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    let rect = spotlightRectsRef.current.get(el);
    if (!rect) {
      const r = el.getBoundingClientRect();
      rect = { left: r.left, topDoc: r.top + window.scrollY };
      spotlightRectsRef.current.set(el, rect);
    }
    el.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(0)}px`);
    el.style.setProperty('--my', `${(e.clientY + window.scrollY - rect.topDoc).toFixed(0)}px`);
  }, []);

  const fireBurstAtElement = useCallback(
    (el: HTMLElement | null) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      onTriggerBurst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
    },
    [onTriggerBurst]
  );

  const handleCopyEmail = useCallback(async () => {
    softSound.playTap();
    const ok = await copyTextReliably(PROFILE.email);
    if (ok) {
      softSound.playCelebrate();
      fireBurstAtElement(copyWrapRef.current);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2600);
      toast.success(UI_COPY[lang].toast.emailCopied);
    } else {
      toast.info(`${UI_COPY[lang].toast.emailManualPrefix}: ${PROFILE.email}`);
    }
  }, [fireBurstAtElement, lang]);

  return (
    <footer id="contato" className="section-contact" aria-labelledby="heading-contato">
      <div className="archive-wrap">
        <div className="contact-monumental-head" data-gsap-reveal>
          {/* slop-lint-disable-next-line — numeração editorial 01/02/03/04 solicitada no brief */}
          <p className="mono-meta text-[var(--tinta-2)]">{copy.eyebrow}</p>
          <h2 id="heading-contato" className="contact-monumental-title">
            {copy.title}
          </h2>
        </div>
      </div>

      {/* Swiss 1px Edge-to-Edge Bento Grid: Row 1 (Email + WhatsApp) · Row 2 (Behance + Instagram + Pinterest) */}
      <div className="contact-bento-grid">
        {/* Cell 1: Direct Email + Copy Action */}
        <div
          className="contact-bento-cell contact-bento-wide spotlight-surface"
          onPointerEnter={handleCellSpotlightEnter}
          onPointerMove={handleCellSpotlight}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="mono-meta text-[var(--tinta-2)]">{copy.directEmail}</span>
            <div ref={copyWrapRef}>
              <GlassButton
                aria-label={copy.copyEmail}
                material="tinted"
                size="md"
                icon={copied ? <CheckIcon className="h-4 w-4" /> : undefined}
                onClick={handleCopyEmail}
                className="min-h-[44px] bg-[var(--acao)] text-[var(--acao-texto)]"
              >
                {copied ? copy.copied : copy.copyEmail}
              </GlassButton>
            </div>
          </div>

          <a
            href={`mailto:${PROFILE.email}`}
            className="contact-bento-anchor"
            onPointerDown={() => softSound.playTap()}
          >
            <span className="contact-bento-value">{PROFILE.email}</span>
            <ArrowUpRightIcon className="contact-bento-arrow" />
          </a>
        </div>

        {/* Cell 2: Direct WhatsApp CTA */}
        <div
          className="contact-bento-cell contact-bento-wide spotlight-surface"
          onPointerEnter={handleCellSpotlightEnter}
          onPointerMove={handleCellSpotlight}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="mono-meta text-[var(--tinta-2)]">
              WHATSAPP · {PROFILE.whatsappDisplay}
            </span>
            <GlassTabs
              aria-label={copy.whatsappTopicsLabel}
              value={waTopic}
              onValueChange={(next) => {
                softSound.playSwitch();
                setWaTopic(next);
              }}
              options={topicOptions}
              size="sm"
              highlightClassName="bg-white/[0.16]"
            />
          </div>

          <div className="pt-1">
            <a
              ref={waBtnRef}
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-wa-direct-btn"
              onPointerDown={() => {
                softSound.playCelebrate();
                fireBurstAtElement(waBtnRef.current);
              }}
            >
              <span>{copy.whatsappBtn}</span>
              <ArrowUpRightIcon className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Cell 3: Behance */}
        <a
          href={PROFILE.behanceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="contact-bento-cell contact-bento-third contact-bento-linkcell spotlight-surface"
          onPointerEnter={handleCellSpotlightEnter}
          onPointerMove={handleCellSpotlight}
          onPointerDown={() => softSound.playTap()}
        >
          <span className="mono-meta text-[var(--tinta-2)]">BEHANCE</span>
          <span className="contact-bento-anchor">
            <span className="contact-bento-value">/{PROFILE.behanceHandle}</span>
            <ArrowUpRightIcon className="contact-bento-arrow" />
          </span>
        </a>

        {/* Cell 4: Instagram */}
        <a
          href={PROFILE.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="contact-bento-cell contact-bento-third contact-bento-linkcell spotlight-surface"
          onPointerEnter={handleCellSpotlightEnter}
          onPointerMove={handleCellSpotlight}
          onPointerDown={() => softSound.playTap()}
        >
          <span className="mono-meta text-[var(--tinta-2)]">INSTAGRAM</span>
          <span className="contact-bento-anchor">
            <span className="contact-bento-value">{PROFILE.instagramHandle}</span>
            <ArrowUpRightIcon className="contact-bento-arrow" />
          </span>
        </a>

        {/* Cell 5: Pinterest */}
        <a
          href={PROFILE.pinterestUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="contact-bento-cell contact-bento-third contact-bento-linkcell spotlight-surface"
          onPointerEnter={handleCellSpotlightEnter}
          onPointerMove={handleCellSpotlight}
          onPointerDown={() => softSound.playTap()}
        >
          <span className="mono-meta text-[var(--tinta-2)]">PINTEREST</span>
          <span className="contact-bento-anchor">
            <span className="contact-bento-value">{PROFILE.pinterestHandle}</span>
            <ArrowUpRightIcon className="contact-bento-arrow" />
          </span>
        </a>
      </div>

      {/* Edge-to-Edge Editorial Colophon (footer.design) */}
      <div className="archive-wrap">
        <div className="site-footer-bar">
          <p className="mono-meta">
            © {PROFILE.copyrightYear} {PROFILE.name} — {copy.rights}
          </p>

          {rioTime && (
            <div className="footer-live-clock mono-meta" aria-label={`${copy.clockAriaPrefix} ${PROFILE.city}`}>
              <span className="status-dot" aria-hidden="true" />
              <span>
                {PROFILE.city}, {PROFILE.country} · {rioTime} BRT
              </span>
            </div>
          )}

          <button
            type="button"
            className="back-top-btn mono-meta"
            onPointerDown={() => softSound.playTap()}
            onClick={onBackToTop}
          >
            <span>{copy.top}</span>
            <ArrowUpIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </footer>
  );
});
