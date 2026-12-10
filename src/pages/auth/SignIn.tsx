import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FormError, Modal } from '../../components/ui'
import { AuthHeading, Field, GoogleButton, Input, OrDivider, PrimaryButton } from '../../components/auth'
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
  const [info, setInfo] = useState<'forgot' | 'google' | null>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!email || !password) return setError('Please enter your email address and password.')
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
    <form className="flex flex-col gap-[22px]" onSubmit={onSubmit} noValidate>
      <AuthHeading title="Welcome back, mama." sub="A little check-in for you and your growing baby." />

      <Field label="Email address">
        <Input type="email" autoComplete="email" placeholder="amara.okafor@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <Field label="Password">
        <Input type="password" autoComplete="current-password" placeholder="••••••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
      </Field>

      <div className="flex items-center gap-2 text-[12px] leading-[1.45]">
        <label className="flex flex-1 items-center gap-2 text-muted">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-3.5 w-3.5 accent-[#555]" />
          Keep me signed in
        </label>
        <button type="button" onClick={() => setInfo('forgot')} className="text-brand hover:underline">Forgot password?</button>
      </div>

      <FormError>{error}</FormError>
      <PrimaryButton busy={busy}>{busy ? 'Logging in…' : 'Log in'}</PrimaryButton>

      <OrDivider />
      <GoogleButton onClick={() => setInfo('google')} />

      <p className="text-center text-[13px] leading-[1.45] text-ink">
        New to Natal Diary?{' '}
        <Link to="/auth/signup" className="text-brand hover:underline">Create an account</Link>
        <span className="mx-2 text-muted">·</span>
        <button type="button" onClick={demo} className="text-muted hover:text-brand">Try the demo</button>
      </p>

      <Modal open={info !== null} title={info === 'forgot' ? 'Forgot your password?' : 'Google sign-in'} onClose={() => setInfo(null)}>
        <p className="text-[13px] leading-relaxed text-muted">
          {info === 'forgot'
            ? 'Your diary is stored privately on this device and never sent to a server, so there is no email reset. If you can’t remember your password, create a new diary with a different email — your clinic records are not affected.'
            : 'Google sign-in needs a server to verify your account. Natal Diary currently keeps everything on your device, so please sign in with your email for now.'}
        </p>
        <button type="button" onClick={() => setInfo(null)} className="auth-btn mt-5">Got it</button>
      </Modal>
    </form>
  )
}
