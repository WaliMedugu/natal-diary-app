import { useEffect, type ReactNode } from 'react'
import { IconClose } from './icons'

export function Card({
  title,
  right,
  className = '',
  children,
}: {
  title?: string
  right?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <section className={`card ${className}`}>
      {(title || right) && (
        <div className="mb-3 flex items-center justify-between gap-3">
          {title ? (
            <h3 className="font-serif text-[16px] italic text-ink">{title}</h3>
          ) : (
            <span />
          )}
          {right}
        </div>
      )}
      {children}
    </section>
  )
}

export function Chip({
  tone = 'soft',
  className = '',
  onClick,
  children,
}: {
  tone?: 'soft' | 'solid'
  className?: string
  onClick?: () => void
  children: ReactNode
}) {
  const cls = `inline-flex items-center rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition ${
    tone === 'solid'
      ? 'bg-brand text-white'
      : 'border border-blush bg-white text-muted hover:bg-blush hover:text-brand-deep'
  } ${className}`
  if (onClick) {
    return (
      <button type="button" aria-pressed={tone === 'solid'} onClick={onClick} className={cls}>
        {children}
      </button>
    )
  }
  return <span className={cls}>{children}</span>
}

export function Toggle({
  on = false,
  onChange,
  label,
}: {
  on?: boolean
  onChange?: (next: boolean) => void
  label?: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange?.(!on)}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition ${
        on ? 'bg-brand' : 'bg-blush'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition ${
          on ? 'translate-x-[18px]' : 'translate-x-[3px]'
        }`}
      />
    </button>
  )
}

export function Modal({
  open,
  title,
  onClose,
  children,
  wide = false,
}: {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
  wide?: boolean
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={`max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-soft sm:rounded-3xl ${wide ? 'sm:max-w-2xl' : 'sm:max-w-md'}`}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="font-serif text-[22px] italic leading-snug text-ink">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted hover:bg-blush hover:text-brand">
            <IconClose width={16} height={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function FormError({ children }: { children?: ReactNode }) {
  if (!children) return null
  return (
    <p role="alert" className="rounded-xl border border-red-100 bg-red-50 px-3.5 py-2.5 text-[12px] font-medium text-red-700">
      {children}
    </p>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-xl bg-blush/50 px-4 py-5 text-center text-[12px] text-muted">{children}</p>
}

export function Disclaimer({ className = '' }: { className?: string }) {
  return (
    <p className={`text-[10.5px] leading-relaxed text-muted ${className}`}>
      Natal Diary offers general guidance and is not a substitute for your doctor, midwife or nurse.
      If something feels wrong, trust yourself and contact your clinic.
    </p>
  )
}

export function StatusPill({ status, className = '' }: { status: string; className?: string }) {
  const tone =
    status === 'Confirmed' ? 'bg-blush text-brand-deep'
    : status === 'Pending' ? 'bg-amber-50 text-amber-600'
    : status === 'Missed' ? 'bg-red-50 text-red-600'
    : 'bg-gray-100 text-muted'
  return <span className={`rounded-full px-2.5 py-1 text-[9.5px] font-semibold ${tone} ${className}`}>{status}</span>
}
