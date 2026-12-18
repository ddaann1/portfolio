import type { ReactNode } from 'react';

export function renderCleanAmp(text: string): ReactNode {
  if (!text.includes('&')) return text;
  const parts = text.split('&');
  return parts.map((part, idx) => (
    <span key={idx}>
      {part}
      {idx < parts.length - 1 ? <span className="amp-clean">&amp;</span> : null}
    </span>
  ));
}
