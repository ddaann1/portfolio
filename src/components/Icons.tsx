import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

// Unified 24x24 optical icon grid — 1.65px stroke, rounded caps & joins
// calibrated to match the portfolio's frosted Liquid Glass pills and editorial typography.
const BASE: IconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.65,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

// Original "D" Brand Mark (kept untouched)
export function ApertureMarkIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <path
        className="logo-d-upper"
        d="M5 7.6L8.6 4H16.6C23.4 4 27.6 8.1 27.6 14.5H21.9C21.9 11.1 19.6 9.1 15.9 9.1H10.5V19.6L5 24.4V7.6Z"
        fill="currentColor"
      />
      <path
        className="logo-d-lower"
        d="M5 28L10.7 22.9H15.9C19.6 22.9 21.9 20.9 21.9 17.5H27.6C27.6 23.9 23.4 28 16.6 28H5Z"
        fill="currentColor"
      />
      <path
        className="logo-d-bar"
        d="M12.8 14.8H19.4L17.4 17.2H12.8V14.8Z"
        fill="currentColor"
        opacity="0.58"
      />
    </svg>
  );
}

export const DaniloLogoMark = ApertureMarkIcon;

export function ArrowDownIcon(props: IconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M12 5v14" />
      <path d="M6.75 13.75 12 19l5.25-5.25" />
    </svg>
  );
}

export function ArrowUpIcon(props: IconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M12 19V5" />
      <path d="M6.75 10.25 12 5l5.25 5.25" />
    </svg>
  );
}

export function ArrowUpRightIcon(props: IconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M7 17 17 7" />
      <path d="M9 7h8v8" />
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M5 12h14" />
      <path d="M13.75 6.75 19 12l-5.25 5.25" />
    </svg>
  );
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M14.75 6 8.75 12l6 6" />
    </svg>
  );
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M9.25 6 15.25 12l-6 6" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M6.5 6.5 17.5 17.5" />
      <path d="M17.5 6.5 6.5 17.5" />
    </svg>
  );
}

export function CopyIcon(props: IconProps) {
  return (
    <svg {...BASE} {...props}>
      <rect x="9" y="9" width="11" height="11" rx="2.5" />
      <path d="M5.5 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v.5" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M5 12.75 9.5 17.25 19 7.25" />
    </svg>
  );
}

export function MenuLinesIcon(props: IconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M4.5 7.5h15" />
      <path d="M4.5 12h15" />
      <path d="M4.5 16.5h10.5" />
    </svg>
  );
}

export function VolumeOnIcon(props: IconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M11 6.25a.75.75 0 0 0-1.24-.57L6.6 8.5H4.5A1.5 1.5 0 0 0 3 10v4a1.5 1.5 0 0 0 1.5 1.5h2.1l3.16 2.82a.75.75 0 0 0 1.24-.57V6.25Z" />
      <path d="M15 9.25a4 4 0 0 1 0 5.5" />
      <path d="M17.75 6.75a7.5 7.5 0 0 1 0 10.5" />
    </svg>
  );
}

export function VolumeOffIcon(props: IconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M11 6.25a.75.75 0 0 0-1.24-.57L6.6 8.5H4.5A1.5 1.5 0 0 0 3 10v4a1.5 1.5 0 0 0 1.5 1.5h2.1l3.16 2.82a.75.75 0 0 0 1.24-.57V6.25Z" />
      <path d="M15.75 9.75 20.25 14.25" />
      <path d="M20.25 9.75 15.75 14.25" />
    </svg>
  );
}

export function ExpandIcon(props: IconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M14.5 4.5h5v5" />
      <path d="M9.5 19.5h-5v-5" />
      <path d="M19.25 4.75 13.75 10.25" />
      <path d="M4.75 19.25 10.25 13.75" />
    </svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <svg {...BASE} {...props}>
      <circle cx="11" cy="11" r="6.75" />
      <path d="M16 16l4 4" />
    </svg>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <svg {...BASE} {...props}>
      <path
        d="M8.5 6.4c0-.82.9-1.32 1.6-.9l9.2 5.6a1.05 1.05 0 0 1 0 1.8l-9.2 5.6c-.7.42-1.6-.08-1.6-.9V6.4Z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

export function DownloadIcon(props: IconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M12 4.5v11" />
      <path d="M7.5 11.25 12 15.75l4.5-4.5" />
      <path d="M5 19.5h14" />
    </svg>
  );
}
