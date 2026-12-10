import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { FormError } from '../../components/ui'
import { AuthHeading, Field, Input, PrimaryButton, StepBar } from '../../components/auth'
import { useUser } from '../../lib/store'
import { gestation, validateEdd } from '../../lib/pregnancy'

export default function AboutBaby() {
  const { data, update } = useUser()
  const navigate = useNavigate()
  const visited = data.profile.firstPregnancy !== undefined
  const [edd, setEdd] = useState(visited ? data.pregnancy.edd : '')
  const [first, setFirst] = useState<'yes' | 'no'>(data.profile.firstPregnancy ?? 'yes')
  const [hospital, setHospital] = useState(data.profile.hospitalName ?? '')
  const [error, setError] = useState('')

  const stage = useMemo(() => (edd && !validateEdd(edd) ? gestation(edd) : null), [edd])

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const problem = validateEdd(edd)
    if (problem) return setError(problem)
    update((d) => ({
      ...d,
      pregnancy: { ...d.pregnancy, edd },
      profile: { ...d.profile, firstPregnancy: first, hospitalName: hospital.trim() || undefined },
    }))
    navigate('/auth/recap')
  }

  return (
    <form className="flex flex-col gap-[22px]" onSubmit={onSubmit} noValidate>
      <StepBar step={2} />
      <Link to="/auth/about-you" className="-mt-[2px] flex items-center gap-2 text-[13px] leading-[1.45] text-muted hover:text-brand">
        <ArrowLeft size={13} /> Back
      </Link>
      <AuthHeading size={32} title="And your little one." sub="A few details help us tailor each week to you." />

      <div className="flex flex-col gap-[22px]">
        <Field label="Estimated due date (EDD)">
          <Input type="date" value={edd} onChange={(e) => { setEdd(e.target.value); setError('') }} />
        </Field>
        <p className="-mt-[10px] text-[12px] leading-[1.45] text-muted">You can find this date in your antenatal records.</p>
      </div>

      {stage && (
        <div className="rounded-[14px] bg-[#FCEAF1] px-[22px] py-5">
          <p className="font-serif text-[22px] leading-[1.45] text-ink">
            {stage.daysToGo < 0 ? `You’re ${-stage.daysToGo} days past your due date` : `You’re about ${stage.week} weeks along`}
          </p>
        </div>
      )}

      <Field label="Is this your first pregnancy?">
        <select className="auth-input" value={first} onChange={(e) => setFirst(e.target.value as 'yes' | 'no')}>
          <option value="yes">Yes, this is my first</option>
          <option value="no">No, I’ve been pregnant before</option>
        </select>
      </Field>
      <Field label="Preferred hospital (optional)">
        <Input placeholder="Lagos University Teaching Hospital" value={hospital} onChange={(e) => setHospital(e.target.value)} />
      </Field>

      <p className="auth-note">Not sure of your due date? Your care provider can help confirm it. You can update it later.</p>
      <FormError>{error}</FormError>
      <PrimaryButton>Review my information</PrimaryButton>
    </form>
  )
}
