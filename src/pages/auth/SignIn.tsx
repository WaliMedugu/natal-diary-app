import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { IconHeart, IconChevronR, IconSparkles } from '../../components/icons'
import { FormError, Modal } from '../../components/ui'
import { useStore } from '../../lib/store'

export default function SignIn() {
  const { signIn, startDemo } = useStore()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/app'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [forgotOpen, setForgotOpen] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!email || !password) return setError('Please enter your email and password.')
    setBusy(true)
    try {
      await signIn(email, password, remember)
      navigate(from, { replace: true })
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  function demo() {
    startDemo()
    navigate('/app', { replace: true })
  }

  return (
    <div>
      <span className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blush text-brand">
        <IconHeart width={22} height={22} />
      </span>
      <h1 className="mb-2 font-serif text-[32px] italic leading-tight text-ink">
        Welcome back, mama.
      </h1>
      <p className="mb-8 text-[13px] leading-relaxed text-muted">
        Your diary missed you. Let's pick up right where you left off.
      </p>

      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" className="input" placeholder="adaeze.okafor@email.com"
            value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" className="input" placeholder="••••••••"
            value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <div className="flex items-center justify-between text-[12px]">
          <label className="flex items-center gap-2 text-muted">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-[#D6226C]" />
            Remember me
          </label>
          <button type="button" onClick={() => setForgotOpen(true)} className="font-semibold text-brand hover:underline">
            Forgot password?
          </button>
        </div>
        <FormError>{error}</FormError>
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? 'Signing in…' : <>Sign in <IconChevronR width={14} height={14} /></>}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-wider text-muted">
        <span className="h-px flex-1 bg-blush" /> or <span className="h-px flex-1 bg-blush" />
      </div>
      <button type="button" onClick={demo} className="btn-ghost w-full">
        <IconSparkles width={14} height={14} /> Explore with a demo diary
      </button>

      <p className="mt-6 text-center text-[12.5px] text-muted">
        New to Natal Diary?{' '}
        <Link to="/auth/signup" className="font-semibold text-brand hover:underline">
          Create an account
        </Link>
      </p>

      <Modal open={forgotOpen} title="Forgot your password?" onClose={() => setForgotOpen(false)}>
        <p className="text-[13px] leading-relaxed text-muted">
          Your diary is stored privately on this device — we never send it to a server, which keeps it
          working offline and free of data costs. That also means there is no email reset.
        </p>
        <p className="mt-3 text-[13px] leading-relaxed text-muted">
          If you can’t remember your password, create a new diary with a different email. Your clinic
          records and antenatal card are not affected.
        </p>
        <button type="button" onClick={() => setForgotOpen(false)} className="btn-primary mt-5 w-full">Got it</button>
      </Modal>
    </div>
  )
}
