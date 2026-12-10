import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconChevronR } from '../../components/icons'
import { FormError } from '../../components/ui'
import { useUser, useStore } from '../../lib/store'
import { daysBetween, today } from '../../lib/date'

export const BLOOD_GROUPS = ['O+', 'O−', 'A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'Not sure']
export const GENOTYPES = ['AA', 'AS', 'AC', 'SS', 'SC', 'Not sure']

export default function AboutYou() {
  const { account, data, update } = useUser()
  const { signOut } = useStore()
  const navigate = useNavigate()
  const p = data.profile

  const [dob, setDob] = useState(p.dob ?? '')
  const [blood, setBlood] = useState(p.bloodGroup ?? 'Not sure')
  const [genotype, setGenotype] = useState(p.genotype ?? 'Not sure')
  const [location, setLocation] = useState(p.location ?? '')
  const [height, setHeight] = useState(p.heightCm?.toString() ?? '')
  const [weight, setWeight] = useState(p.prePregnancyWeightKg?.toString() ?? '')
  const [error, setError] = useState('')

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const h = height ? Number(height) : undefined
    const w = weight ? Number(weight) : undefined
    if (dob) {
      const age = daysBetween(dob, today()) / 365.25
      if (age < 12 || age > 60) return setError('Please check your date of birth.')
    }
    if (h !== undefined && (h < 120 || h > 220)) return setError('Height should be in centimetres, between 120 and 220.')
    if (w !== undefined && (w < 30 || w > 250)) return setError('Weight should be in kilograms, between 30 and 250.')
    update((d) => ({
      ...d,
      profile: { ...d.profile, dob: dob || undefined, bloodGroup: blood, genotype, location: location.trim() || undefined, heightCm: h, prePregnancyWeightKg: w },
    }))
    navigate('/auth/about-baby')
  }

  return (
    <div>
      <p className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-brand">Step 1 of 2</p>
      <h1 className="mb-2 font-serif text-[32px] italic leading-tight text-ink">
        First, a little about you.
      </h1>
      <p className="mb-8 text-[13px] leading-relaxed text-muted">
        This helps us tailor guidance, reminders and weight estimates just for you. Everything is optional.
      </p>

      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="dob">Date of birth</label>
            <input id="dob" type="date" max={today()} className="input" value={dob} onChange={(e) => setDob(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="blood">Blood group</label>
            <select id="blood" className="input" value={blood} onChange={(e) => setBlood(e.target.value)}>
              {BLOOD_GROUPS.map((b) => <option key={b}>{b}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="genotype">Genotype</label>
            <select id="genotype" className="input" value={genotype} onChange={(e) => setGenotype(e.target.value)}>
              {GENOTYPES.map((g) => <option key={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="location">Location</label>
            <input id="location" className="input" placeholder="Garki, Abuja" value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="height">Height (cm)</label>
            <input id="height" type="number" inputMode="decimal" className="input" placeholder="165" value={height} onChange={(e) => setHeight(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="weight">Pre-pregnancy weight (kg)</label>
            <input id="weight" type="number" inputMode="decimal" className="input" placeholder="62" value={weight} onChange={(e) => setWeight(e.target.value)} />
          </div>
        </div>

        <FormError>{error}</FormError>

        <div className="flex items-center gap-3 pt-2">
          <button type="button" onClick={() => { signOut(); navigate('/auth/signin') }} className="btn-ghost !px-5">
            Not {account.name.split(' ')[0]}?
          </button>
          <button type="submit" className="btn-primary flex-1">
            Continue <IconChevronR width={14} height={14} />
          </button>
        </div>
      </form>
    </div>
  )
}
