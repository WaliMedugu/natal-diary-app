import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'

/** Figma switch: 38×22, thumb 16, on #DD226B, off #DCD4D9. */
export function Toggle({ on = false, onChange, label }: { on?: boolean; onChange?: (next: boolean) => void; label?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange?.(!on)}
      className={`relative inline-flex h-[22px] w-[38px] shrink-0 items-center rounded-full px-[3px] transition-colors ${on ? 'bg-brand' : 'bg-[#DCD4D9]'}`}
    >
      <span className={`h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${on ? 'translate-x-4' : 'translate-x-0'}`} />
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
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#252525]/40 sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={`max-h-[92vh] w-full overflow-y-auto rounded-t-[20px] bg-white p-6 shadow-xl sm:rounded-[20px] ${wide ? 'sm:max-w-2xl' : 'sm:max-w-md'}`}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="font-serif text-[22px] font-semibold leading-snug text-coal">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate hover:bg-blush hover:text-rose">
            <X size={16} />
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
    <p role="alert" className="w-full rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-[12.5px] font-medium text-red-700">
      {children}
    </p>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="w-full rounded-[15px] bg-[#FAFAFA] px-4 py-5 text-center text-[12px] text-slate">{children}</p>
}

export function Disclaimer({ className = '' }: { className?: string }) {
  return (
    <p className={`text-[11px] leading-relaxed text-slate ${className}`}>
      Natal Diary offers general guidance and is not a substitute for your doctor, midwife or nurse.
      If something feels wrong, trust yourself and contact your clinic.
    </p>
  )
}
