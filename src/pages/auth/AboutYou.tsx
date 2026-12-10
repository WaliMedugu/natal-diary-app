import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { FormError } from '../../components/ui'
import { AuthHeading, COUNTRIES, Field, Input, NIGERIAN_CITIES, PrimaryButton, StepBar } from '../../components/auth'
import { splitName, useStore, useUser } from '../../lib/store'
import { daysBetween, today } from '../../lib/date'

export default function AboutYou() {
  const { account, data, update } = useUser()
  const { updateAccount } = useStore()
  const navigate = useNavigate()
  const p = data.profile
  const [f0, l0] = splitName(account.name)

  const [first, setFirst] = useState(f0)
  const [last, setLast] = useState(l0)
  const [dob, setDob] = useState(p.dob ?? '')
  const [phone, setPhone] = useState(p.phone ?? '')
  const [country, setCountry] = useState(p.country ?? 'Nigeria')
  const [city, setCity] = useState(p.city ?? 'Lagos')
  const [error, setError] = useState('')

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!first.trim() || !last.trim()) return setError('Please add your first and last name.')
    if (dob) {
      const age = daysBetween(dob, today()) / 365.25
      if (age < 12 || age > 60) return setError('Please check your date of birth.')
    }
    if (phone && !/^\+?[\d\s()-]{7,}$/.test(phone)) return setError('That phone number doesn’t look quite right.')
    updateAccount({ name: `${first.trim()} ${last.trim()}` })
    update((d) => ({
      ...d,
      profile: { ...d.profile, dob: dob || undefined, phone: phone.trim() || undefined, country, city: city.trim() || undefined },
    }))
    navigate('/auth/about-baby')
  }

  return (
    <form className="flex flex-col gap-[22px]" onSubmit={onSubmit} noValidate>
      <StepBar step={1} />
      <AuthHeading size={32} title="First, a little about you." sub="Help us make your experience feel more personal." />

      <div className="flex gap-[18px]">
        <Field label="First name"><Input autoComplete="given-name" value={first} onChange={(e) => setFirst(e.target.value)} /></Field>
        <Field label="Last name"><Input autoComplete="family-name" value={last} onChange={(e) => setLast(e.target.value)} /></Field>
      </div>
      <Field label="Date of birth">
        <Input type="date" max={today()} value={dob} onChange={(e) => setDob(e.target.value)} />
      </Field>
      <Field label="Phone number (optional)">
        <Input type="tel" autoComplete="tel" placeholder="+234  801 234 5678" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </Field>
      <div className="flex gap-[18px]">
        <Field label="Country">
          <select className="auth-input" value={country} onChange={(e) => { setCountry(e.target.value); if (e.target.value !== 'Nigeria') setCity('') }}>
            {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="City">
          {country === 'Nigeria' ? (
            <select className="auth-input" value={city} onChange={(e) => setCity(e.target.value)}>
              {NIGERIAN_CITIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          ) : (
            <Input value={city} placeholder="Your city" onChange={(e) => setCity(e.target.value)} />
          )}
        </Field>
      </div>

      <p className="auth-note">Your information is private and used to personalise your care.</p>
      <FormError>{error}</FormError>
      <PrimaryButton>Continue</PrimaryButton>
    </form>
  )
}
