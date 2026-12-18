import { useMemo } from 'react';
import { GlassTabs } from '@/components/liquid-glass/glass-tabs';
import { softSound } from '@/lib/sound';

export interface ViewModeOption<T extends string> {
  value: T;
  label: string;
}

interface ViewModeSwitchProps<T extends string> {
  value: T;
  onChange: (next: T) => void;
  options: readonly [ViewModeOption<T>, ViewModeOption<T>];
  ariaLabel: string;
}

/**
 * Liquid Glass segmented switch for switching between 3D Espacial & Grade Editorial.
 */
export function ViewModeSwitch<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
}: ViewModeSwitchProps<T>) {
  const tabOptions = useMemo(
    () =>
      options.map((opt) => ({
        value: opt.value,
        label: opt.label,
      })),
    [options]
  );

  return (
    <GlassTabs
      aria-label={ariaLabel}
      value={value}
      onValueChange={(next) => {
        softSound.playSwitch();
        onChange(next);
      }}
      options={tabOptions}
      size="sm"
      highlightClassName="bg-white/[0.16]"
      className="view-mode-glass-tabs"
    />
  );
}
