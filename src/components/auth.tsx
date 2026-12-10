import type { InputHTMLAttributes, ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'

/** Figma field: 13px/500 label, 8px gap, 52px input with 10px radius. */
export function Field({
  label,
  error,
  className = '',
  children,
}: {
  label: string
  error?: string
  className?: string
  children: ReactNode
}) {
  return (
    <label className={`block w-full ${className}`}>
      <span className="auth-label">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-[12px] text-red-600">{error}</span>}
    </label>
  )
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`auth-input ${props.className ?? ''}`} />
}

export function PrimaryButton({ children, busy, ...rest }: { children: ReactNode; busy?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="submit" disabled={busy} className="auth-btn" {...rest}>
      {children} <ArrowRight size={15} strokeWidth={2.2} />
    </button>
  )
}

/** "──── or continue with ────" divider. */
export function OrDivider() {
  return (
    <div className="flex w-full items-center justify-center gap-2 text-[11px] leading-[1.45] text-muted">
      <span className="h-px w-[120px] bg-[#C9C1C6]" /> or continue with <span className="h-px w-[120px] bg-[#C9C1C6]" />
    </div>
  )
}

export function GoogleButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-line bg-white text-[14px] font-semibold text-ink transition hover:bg-[#FFF8FB]"
    >
      <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden>
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
        <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
      </svg>
      Continue with Google
    </button>
  )
}

/** Three-step onboarding bar (Figma: 4px bars, 6px gap). */
export function StepBar({ step }: { step: 1 | 2 | 3 }) {
  return (
    <div className="w-full">
      <div className="flex gap-1.5">
        {[1, 2, 3].map((n) => (
          <span key={n} className={`h-1 flex-1 rounded-lg ${n <= step ? 'bg-brand' : 'bg-[#FCEAF1]'}`} />
        ))}
      </div>
      <p className="mt-[22px] text-[11px] font-semibold uppercase leading-[1.45] text-brand">Step {step} of 3</p>
    </div>
  )
}

export function AuthHeading({ title, sub, size = 34 }: { title: string; sub: string; size?: 32 | 34 }) {
  return (
    <div className="flex w-full flex-col gap-[22px]">
      <h1 className={`font-serif leading-[1.45] text-ink ${size === 34 ? 'text-[30px] sm:text-[34px]' : 'text-[28px] sm:text-[32px]'}`}>{title}</h1>
      <p className="-mt-[2px] text-[14px] leading-[1.45] text-muted">{sub}</p>
    </div>
  )
}

export const COUNTRIES = ['Nigeria', 'Ghana', 'Kenya', 'South Africa', 'United Kingdom', 'United States', 'Other']
export const NIGERIAN_CITIES = ['Lagos', 'Abuja', 'Port Harcourt', 'Ibadan', 'Kano', 'Enugu', 'Benin City', 'Kaduna', 'Jos', 'Calabar', 'Owerri', 'Abeokuta', 'Ilorin', 'Uyo', 'Warri', 'Other']
