'use client'

// GlassButton — pure-GPU 120fps Apple-style frosted Liquid Glass button.
// Zero second WebGL2 context, zero DOM snapshots, instant tactile response.

import { Children, cloneElement, type ButtonHTMLAttributes, type ReactElement, type ReactNode } from 'react'

export type GlassMaterial = 'clear' | 'tinted'
export type GlassButtonSize = 'sm' | 'md' | 'lg' | 'xl'

export type GlassButtonProps = {
  children?: ReactNode
  material?: GlassMaterial
  size?: GlassButtonSize
  icon?: ReactNode
  iconPosition?: 'start' | 'end'
  tint?: number
  pull?: boolean
  asChild?: boolean
  tempo?: 'default' | 'quick'
  className?: string
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'>

const sizes: Record<GlassButtonSize, string> = {
  sm: 'h-8 gap-1.5 px-4 text-[13px] [&_svg]:size-3.5',
  md: 'h-10 gap-2 px-5 text-sm [&_svg]:size-4',
  lg: 'h-12 gap-2 px-6 text-[15px] [&_svg]:size-[18px]',
  xl: 'h-16 gap-2.5 px-8 text-lg [&_svg]:size-5',
}

const materials: Record<GlassMaterial, string> = {
  clear:
    'border border-white/15 bg-white/[0.08] text-white backdrop-blur-[6px] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_8px_24px_rgba(0,0,0,0.3)] hover:bg-white/[0.14]',
  tinted:
    'border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),inset_0_-2px_6px_rgba(0,0,0,0.14),0_10px_28px_rgba(0,0,0,0.36)] hover:brightness-[1.04]',
}

export function GlassButton({
  children,
  material = 'clear',
  size = 'md',
  icon,
  iconPosition = 'end',
  asChild = false,
  className = '',
  type = 'button',
  // Ignore legacy WebGL props without forwarding to DOM
  tint: _tint,
  pull: _pull,
  tempo: _tempo,
  ...rest
}: GlassButtonProps) {
  const own = asChild
    ? `${(Children.only(children) as ReactElement<{ className?: string }>).props.className ?? ''} ${className}`
    : className
  const corners = /(^|\s)!?rounded-/.test(own) ? '' : 'rounded-full'
  const classes = `relative inline-flex shrink-0 cursor-pointer items-center justify-center ${corners} font-semibold whitespace-nowrap select-none outline-none transition-[transform,filter,background-color,box-shadow] duration-200 ease-out hover:scale-[1.02] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--acao)] disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:opacity-40 [&_svg]:shrink-0 ${sizes[size]} ${materials[material]}`

  const content = (label: ReactNode) => (
    <>
      {icon && iconPosition === 'start' && icon}
      <span>{label}</span>
      {icon && iconPosition === 'end' && icon}
    </>
  )

  if (asChild) {
    const child = Children.only(children) as ReactElement<{ className?: string; children?: ReactNode }>
    return cloneElement(
      child,
      { ...rest, className: `${classes} ${child.props.className ?? ''} ${className}` } as Record<string, unknown>,
      content(child.props.children),
    )
  }

  return (
    <button type={type} className={`${classes} ${className}`} {...rest}>
      {content(children)}
    </button>
  )
}

export default GlassButton
