import { memo, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { renderCleanAmp } from '@/lib/renderCleanAmp';
import { UI_COPY, useLanguage } from '@/lib/i18n';
import { softSound } from '@/lib/sound';

export const CreativePipelineDiagram = memo(function CreativePipelineDiagram() {
  const { lang } = useLanguage();
  const copy = UI_COPY[lang].pipeline;
  const stages = copy.stages;
  const [activeId, setActiveId] = useState<string>('briefing');
  const activeStage = stages.find((s) => s.id === activeId) ?? stages[0];

  return (
    <div className="pipeline-diagram-wrap">
      <div className="pipeline-diagram-head">
        <div>
          <span className="mono-meta text-[var(--tinta-2)]">{copy.eyebrow}</span>
          <h3 className="mt-1 font-[var(--font-display)] text-lg font-semibold text-[var(--tinta)]">
            {copy.title}
          </h3>
        </div>
        <span className="mono-meta text-[var(--tinta-2)]">{copy.hint}</span>
      </div>

      <div
        className="pipeline-steps-grid"
        role="tablist"
        aria-label={copy.eyebrow}
      >
        {stages.map((stage) => {
          const isSelected = stage.id === activeId;
          return (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`pipeline-panel-${stage.id}`}
              id={`pipeline-tab-${stage.id}`}
              className={`pipeline-step-card ${isSelected ? 'is-selected' : ''}`}
              onPointerDown={() => softSound.playSwitch()}
              onClick={() => setActiveId(stage.id)}
            >
              <span className="mono-meta text-[var(--tinta-2)]">
                {copy.stepPrefix} {stage.step}
              </span>
              <span className="pipeline-step-title">{renderCleanAmp(stage.title)}</span>
              <span className="pipeline-step-sub">{stage.subtitle}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={`${lang}-${activeStage.id}`}
          id={`pipeline-panel-${activeStage.id}`}
          role="tabpanel"
          aria-labelledby={`pipeline-tab-${activeStage.id}`}
          className="pipeline-inspector"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.21, ease: [0.25, 0.85, 0.35, 1] }}
        >
          <div className="min-w-0">
            <span className="mono-meta text-[var(--tinta-2)]">
              {copy.stepPrefix} {activeStage.step} · {activeStage.title}
            </span>
            <p className="mt-1.5 text-sm text-[var(--tinta)]">{activeStage.output}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeStage.tools.map((tool) => (
              <span key={tool} className="swiss-tag mono-meta">
                {tool}
              </span>
            ))}
          </div>
        </m.div>
      </AnimatePresence>
    </div>
  );
});
