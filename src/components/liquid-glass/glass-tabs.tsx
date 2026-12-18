'use client'

// GlassTabs — sleek pure-GPU 120fps Apple-style frosted Liquid Glass segmented control.
// Zero WebGL/canvas pixel-readback stall on load, zero text wrapping, silky spring pill.

import { useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

export type GlassTabOption<T extends string> = { value: T; label: ReactNode; icon?: ReactNode; 'aria-label'?: string }

export type GlassTabsProps<T extends string> = {
  options: readonly GlassTabOption<T>[]
  value: T | null
  onValueChange: (value: T) => void
  'aria-label': string
  name?: string
  size?: 'sm' | 'md' | 'lg'
  highlightClassName?: string
  className?: string
}

const sizes = {
  sm: 'h-9 px-2.5 sm:px-3.5 text-[11px] sm:text-xs gap-1.5 [&_svg]:size-3.5',
  md: 'h-9 sm:h-10 px-2 sm:px-4 text-[11px] sm:text-[13px] gap-1 sm:gap-1.5 [&_svg]:size-3.5 sm:[&_svg]:size-4',
  lg: 'h-11 px-4 text-sm gap-2 [&_svg]:size-4',
}

export function GlassTabs<T extends string>({
  options,
  value,
  onValueChange,
  name,
  size = 'md',
  highlightClassName = 'bg-white/[0.15]',
  className = '',
  ...aria
}: GlassTabsProps<T>) {
  const hostRef = useRef<HTMLDivElement | null>(null)
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([])
  const [pill, setPill] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  })
  const hasMeasuredOnceRef = useRef(false)

  const syncPill = useCallback(() => {
    const idx = options.findIndex((o) => o.value === value)
    const btn = idx >= 0 ? itemRefs.current[idx] : null
    if (!btn) {
      setPill((prev) => (prev.ready ? { left: 0, width: 0, ready: false } : prev))
      return
    }
    setPill({
      left: btn.offsetLeft,
      width: btn.offsetWidth,
      ready: true,
    })
  }, [options, value])

  useLayoutEffect(() => {
    syncPill()
    const raf = window.requestAnimationFrame(() => {
      hasMeasuredOnceRef.current = true
    })
    const host = hostRef.current
    const ro = typeof ResizeObserver !== 'undefined' && host ? new ResizeObserver(syncPill) : null
    if (host && ro) ro.observe(host)
    return () => {
      window.cancelAnimationFrame(raf)
      ro?.disconnect()
    }
  }, [syncPill])

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = options.length
    if (count === 0) return

    let nextIndex: number | null = null
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIndex = (index + 1) % count
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIndex = (index - 1 + count) % count
    } else if (e.key === 'Home') {
      nextIndex = 0
    } else if (e.key === 'End') {
      nextIndex = count - 1
    }

    if (nextIndex !== null) {
      e.preventDefault()
      const nextOption = options[nextIndex]
      if (nextOption) {
        onValueChange(nextOption.value)
        itemRefs.current[nextIndex]?.focus()
      }
    }
  }

  return (
    <div
      ref={hostRef}
      role="radiogroup"
      aria-label={aria['aria-label']}
      className={`relative isolate inline-flex w-max items-center gap-0 sm:gap-0.5 rounded-full border border-white/[0.1] bg-white/[0.06] p-[3px] sm:p-1 backdrop-blur-[6px] shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_8px_24px_rgba(0,0,0,0.28)] ${className}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-[3px] bottom-[3px] sm:top-1 sm:bottom-1 left-0 rounded-full border border-white/[0.16] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_10px_rgba(0,0,0,0.3)] ${highlightClassName}`}
        style={{
          width: pill.width,
          transform: `translate3d(${pill.left}px, 0, 0)`,
          opacity: pill.ready ? 1 : 0,
          transition: hasMeasuredOnceRef.current
            ? 'transform 320ms cubic-bezier(0.22, 1.12, 0.36, 1), width 320ms cubic-bezier(0.22, 1.12, 0.36, 1), opacity 160ms ease'
            : 'none',
          willChange: 'transform, width',
        }}
      />

      {name && value !== null && <input type="hidden" name={name} value={value} />}
      {options.map((o, idx) => {
        const selected = o.value === value
        const isTabStop = selected || (value === null && idx === 0)
        return (
          <button
            key={o.value}
            ref={(el) => {
              itemRefs.current[idx] = el
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={o['aria-label']}
            tabIndex={isTabStop ? 0 : -1}
            onClick={() => onValueChange(o.value)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`relative z-10 inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full font-medium whitespace-nowrap transition-[color,transform] duration-200 active:scale-[0.97] outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--acao)] [&_svg]:shrink-0 ${sizes[size]} ${
              selected ? 'text-white' : 'text-neutral-300/80 hover:text-white'
            }`}
          >
            <span className="relative flex items-center justify-center gap-1.5 whitespace-nowrap">
              {o.icon}
              <span>{o.label}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

export default GlassTabs
