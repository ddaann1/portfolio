'use client'

// GlassDialog — accessible, pure-GPU frosted Liquid Glass modal dialog.
// Zero second WebGL2 context, zero DOM snapshots, instant 120fps open/close.

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { lockBodyScroll, unlockBodyScroll } from '@/lib/scrollLock'
import { useDialogFocusTrap } from '@/lib/useDialogFocusTrap'

interface DialogContextValue {
  open: boolean
  onOpenChange: (open: boolean) => void
  titleId: string
  descriptionId: string
}

const DialogContext = createContext<DialogContextValue | null>(null)

export function GlassDialog({
  open,
  onOpenChange,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
}) {
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    if (!open) return
    lockBodyScroll()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onOpenChange(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      unlockBodyScroll()
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onOpenChange])

  return (
    <DialogContext.Provider value={{ open, onOpenChange, titleId, descriptionId }}>
      {children}
    </DialogContext.Provider>
  )
}

export function GlassDialogContent({
  children,
  className = '',
  dim = 0.76,
  // Legacy WebGL props accepted and ignored cleanly
  tint: _tint,
  blur: _blur,
  ...rest
}: {
  children: ReactNode
  className?: string
  dim?: number
  tint?: number
  blur?: number
} & HTMLAttributes<HTMLDivElement>) {
  const ctx = useContext(DialogContext)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const isOpen = Boolean(ctx?.open)

  useDialogFocusTrap(panelRef, isOpen)

  if (!ctx || !isOpen || typeof document === 'undefined') return null

  return createPortal(
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center p-2.5 sm:p-4"
      style={{ backgroundColor: `rgba(5, 5, 7, ${dim})` }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          ctx.onOpenChange(false)
        }
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={ctx.titleId}
        aria-describedby={ctx.descriptionId}
        tabIndex={-1}
        className={`relative flex flex-col overflow-hidden rounded-[22px] p-4 sm:p-5 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_28px_80px_rgba(0,0,0,0.72)] outline-none ${className}`}
        {...rest}
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}

export function GlassDialogTitle({
  children,
  className = '',
  ...rest
}: HTMLAttributes<HTMLHeadingElement>) {
  const ctx = useContext(DialogContext)
  return (
    <h2 id={ctx?.titleId} className={className} {...rest}>
      {children}
    </h2>
  )
}

export function GlassDialogDescription({
  children,
  className = '',
  ...rest
}: HTMLAttributes<HTMLParagraphElement>) {
  const ctx = useContext(DialogContext)
  return (
    <p id={ctx?.descriptionId} className={className} {...rest}>
      {children}
    </p>
  )
}

export function GlassDialogFooter({
  children,
  className = '',
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={className} {...rest}>
      {children}
    </div>
  )
}

export function GlassDialogClose({
  children,
  className = '',
  variant: _variant,
  onClick,
  ...rest
}: {
  variant?: 'quiet' | 'solid'
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  const ctx = useContext(DialogContext)
  return (
    <button
      type="button"
      className={`inline-flex cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.06] transition-[background-color,border-color,transform] duration-150 hover:border-white/25 hover:bg-white/[0.12] active:scale-95 ${className}`}
      onClick={(e) => {
        onClick?.(e)
        ctx?.onOpenChange(false)
      }}
      {...rest}
    >
      {children}
    </button>
  )
}
