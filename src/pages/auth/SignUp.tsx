import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FormError, Modal } from '../../components/ui'
import { AuthHeading, Field, GoogleButton, Input, OrDivider, PrimaryButton } from '../../components/auth'
import { useStore } from '../../lib/store'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function SignUp() {
  const { signUp } = useStore()
  const navigate = useNavigate()
  const [first, setFirst] = useState('')
  const [last, setLast] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agree, setAgree] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [googleOpen, setGoogleOpen] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!first.trim()) next.first = 'Please add your first name.'
    if (!last.trim()) next.last = 'Please add your last name.'
    if (!EMAIL_RE.test(email.trim())) next.email = 'That email doesn’t look quite right.'
    if (password.length < 8 || !/\d/.test(password)) next.password = 'Use at least 8 characters, including a number.'
    if (!agree) next.form = 'Please agree to the Terms of Use and Privacy Policy to continue.'
    setErrors(next)
    if (Object.keys(next).length) return
    setBusy(true)
    try {
      await signUp(`${first.trim()} ${last.trim()}`, email, password)
      navigate('/auth/about-you')
    } catch (err) {
      setErrors({ form: (err as Error).message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="flex flex-col gap-[22px]" onSubmit={onSubmit} noValidate>
      <AuthHeading title="Your journey starts here." sub="Create your account. We’ll take it one gentle step at a time." />

      <div className="flex gap-[18px]">
        <Field label="First name" error={errors.first}>
          <Input autoComplete="given-name" placeholder="Amara" aria-invalid={!!errors.first} value={first} onChange={(e) => setFirst(e.target.value)} />
        </Field>
        <Field label="Last name" error={errors.last}>
          <Input autoComplete="family-name" placeholder="Okafor" aria-invalid={!!errors.last} value={last} onChange={(e) => setLast(e.target.value)} />
        </Field>
      </div>
      <Field label="Email address" error={errors.email}>
        <Input type="email" autoComplete="email" placeholder="Enter your email" aria-invalid={!!errors.email} value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <div className="flex flex-col gap-[22px]">
        <Field label="Password">
          <Input type="password" autoComplete="new-password" placeholder="••••••••••••" aria-invalid={!!errors.password} value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <p className={`-mt-[10px] text-[12px] leading-[1.45] ${errors.password ? 'text-red-600' : 'text-muted'}`}>Use at least 8 characters, including a number.</p>
      </div>

      <label className="flex items-center gap-2 text-[12px] leading-[1.45] text-muted">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="h-3.5 w-3.5 accent-[#555]" />
        I agree to the Terms of Use and Privacy Policy
      </label>

      <FormError>{errors.form}</FormError>
      <PrimaryButton busy={busy}>{busy ? 'Creating your account…' : 'Create account'}</PrimaryButton>

      <OrDivider />
      <GoogleButton onClick={() => setGoogleOpen(true)} />

      <p className="text-center text-[13px] leading-[1.45] text-ink">
        Already have an account?{' '}
        <Link to="/auth/signin" className="text-brand hover:underline">Log in</Link>
      </p>

      <Modal open={googleOpen} title="Google sign-in" onClose={() => setGoogleOpen(false)}>
        <p className="text-[13px] leading-relaxed text-muted">
          Google sign-in needs a server to verify your account. Natal Diary currently keeps everything on your device,
          so please create your account with your email for now.
        </p>
        <button type="button" onClick={() => setGoogleOpen(false)} className="auth-btn mt-5">Got it</button>
      </Modal>
    </form>
  )
}
