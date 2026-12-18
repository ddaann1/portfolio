'use client'

// GlassToaster — ultra-lightweight pure-GPU frosted Liquid Glass toast pill.
// Zero WebGL2 context, zero DOM snapshots.

import { useEffect, useState } from 'react'

type ToastKind = 'info' | 'success'
type ToastItem = { id: number; kind: ToastKind; message: string }

const listeners = new Set<(item: ToastItem | null) => void>()
let nextId = 1
let hideTimer = 0

function push(kind: ToastKind, message: string) {
  const item: ToastItem = { id: nextId++, kind, message }
  listeners.forEach((fn) => fn(item))
  if (hideTimer) window.clearTimeout(hideTimer)
  hideTimer = window.setTimeout(() => {
    hideTimer = 0
    listeners.forEach((fn) => fn(null))
  }, 3000)
}

export const toast = {
  success: (message: string) => push('success', message),
  info: (message: string) => push('info', message),
}

export function GlassToaster(_props: {
  side?: 'top' | 'bottom'
  align?: 'start' | 'center' | 'end'
  gather?: boolean
}) {
  const [item, setItem] = useState<ToastItem | null>(null)

  useEffect(() => {
    listeners.add(setItem)
    return () => {
      listeners.delete(setItem)
    }
  }, [])

  if (!item) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-[95] flex justify-center px-4"
    >
      <div
        key={item.id}
        className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#111216]/90 px-4 py-2.5 text-[13px] font-medium text-white backdrop-blur-[6px] shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_12px_32px_rgba(0,0,0,0.5)]"
      >
        <span
          className={`h-2 w-2 rounded-full ${item.kind === 'success' ? 'bg-emerald-400' : 'bg-white/75'}`}
          aria-hidden="true"
        />
        <span>{item.message}</span>
      </div>
    </div>
  )
}

export default GlassToaster
