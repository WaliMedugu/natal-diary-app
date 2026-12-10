import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { IconChevronR } from '../../components/icons'
import { FormError } from '../../components/ui'
import { useStore } from '../../lib/store'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function SignUp() {
  const { signUp } = useStore()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agree, setAgree] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (name.trim().length < 2) next.name = 'Please tell us your name.'
    if (!EMAIL_RE.test(email.trim())) next.email = 'That email doesn’t look quite right.'
    if (password.length < 8) next.password = 'Use at least 8 characters.'
    if (!agree) next.form = 'Please confirm you understand Natal Diary is not a substitute for medical care.'
    setErrors(next)
    if (Object.keys(next).length) return
    setBusy(true)
    try {
      await signUp(name, email, password)
      navigate('/auth/about-you')
    } catch (err) {
      setErrors({ form: (err as Error).message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <span className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blush font-serif text-[18px] italic text-brand">
        nd
      </span>
      <h1 className="mb-2 font-serif text-[32px] italic leading-tight text-ink">
        Your journey starts here.
      </h1>
      <p className="mb-8 text-[13px] leading-relaxed text-muted">
        A soft place for every milestone — let's set up your diary in a moment.
      </p>

      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input id="name" autoComplete="name" className="input" placeholder="Adaeze Okafor" aria-invalid={!!errors.name}
            value={name} onChange={(e) => setName(e.target.value)} />
          {errors.name && <p className="mt-1 text-[11px] text-red-600">{errors.name}</p>}
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" className="input" placeholder="adaeze.okafor@email.com" aria-invalid={!!errors.email}
            value={email} onChange={(e) => setEmail(e.target.value)} />
          {errors.email && <p className="mt-1 text-[11px] text-red-600">{errors.email}</p>}
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="new-password" className="input" placeholder="At least 8 characters" aria-invalid={!!errors.password}
            value={password} onChange={(e) => setPassword(e.target.value)} />
          {errors.password && <p className="mt-1 text-[11px] text-red-600">{errors.password}</p>}
        </div>
        <label className="flex items-start gap-2 text-[11.5px] leading-relaxed text-muted">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 accent-[#D6226C]" />
          I understand Natal Diary gives general guidance and does not replace my doctor, midwife or nurse.
          My diary stays on this device.
        </label>
        <FormError>{errors.form}</FormError>
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? 'Creating your diary…' : <>Continue <IconChevronR width={14} height={14} /></>}
        </button>
      </form>

      <p className="mt-6 text-center text-[12.5px] text-muted">
        Already have a diary?{' '}
        <Link to="/auth/signin" className="font-semibold text-brand hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
