import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { IconChevronR, IconChevronL, IconSparkles } from '../../components/icons'
import { FormError } from '../../components/ui'
import { useUser, type BabySex } from '../../lib/store'
import { eddFromLmp, gestation, validateEdd, TRIMESTER_GREETING } from '../../lib/pregnancy'
import { today } from '../../lib/date'

const SEX: { value: BabySex; label: string }[] = [
  { value: 'girl', label: "It's a girl" },
  { value: 'boy', label: "It's a boy" },
  { value: 'surprise', label: 'Surprise me' },
]

export default function AboutBaby() {
  const { data, update } = useUser()
  const navigate = useNavigate()
  // Only prefill the EDD if the user has already saved one in a previous visit to this step.
  const [mode, setMode] = useState<'edd' | 'lmp'>('edd')
  const [edd, setEdd] = useState(data.onboarded || data.profile.hospitalName !== undefined ? data.pregnancy.edd : '')
  const [lmp, setLmp] = useState('')
  const [sex, setSex] = useState<BabySex>(data.pregnancy.babySex)
  const [hospitalName, setHospitalName] = useState(data.profile.hospitalName ?? '')
  const [hospitalPhone, setHospitalPhone] = useState(data.profile.hospitalPhone ?? '')
  const [error, setError] = useState('')

  const effectiveEdd = mode === 'edd' ? edd : lmp ? eddFromLmp(lmp) : ''
  const preview = useMemo(() => {
    if (!effectiveEdd || validateEdd(effectiveEdd)) return null
    return gestation(effectiveEdd)
  }, [effectiveEdd])

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const problem = validateEdd(effectiveEdd)
    if (problem) return setError(problem)
    update((d) => ({
      ...d,
      pregnancy: { ...d.pregnancy, edd: effectiveEdd, babySex: sex },
      profile: { ...d.profile, hospitalName: hospitalName.trim(), hospitalPhone: hospitalPhone.trim() || undefined },
    }))
    navigate('/auth/recap')
  }

  return (
    <div>
      <p className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-brand">Step 2 of 2</p>
      <h1 className="mb-2 font-serif text-[32px] italic leading-tight text-ink">
        And your little one.
      </h1>
      <p className="mb-8 text-[13px] leading-relaxed text-muted">
        Share what you know — you can update any of this as your story unfolds.
      </p>

      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="label !mb-0" htmlFor="due">
              {mode === 'edd' ? 'Estimated due date' : 'First day of your last period'}
            </label>
            <button type="button" onClick={() => { setMode(mode === 'edd' ? 'lmp' : 'edd'); setError('') }} className="text-[11px] font-semibold text-brand hover:underline">
              {mode === 'edd' ? 'I don’t know my due date' : 'I know my due date'}
            </button>
          </div>
          {mode === 'edd' ? (
            <input id="due" type="date" className="input" value={edd} onChange={(e) => setEdd(e.target.value)} />
          ) : (
            <input id="due" type="date" className="input" max={today()} value={lmp} onChange={(e) => setLmp(e.target.value)} />
          )}
        </div>

        {preview && (
          <div className="flex items-start gap-3 rounded-2xl bg-blush p-4">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-brand">
              <IconSparkles width={15} height={15} />
            </span>
            <p className="text-[12.5px] leading-relaxed text-brand-deep">
              <span className="font-semibold">
                You're about {preview.week} week{preview.week === 1 ? '' : 's'}
                {preview.day ? ` and ${preview.day} day${preview.day === 1 ? '' : 's'}` : ''} along.
              </span>{' '}
              {TRIMESTER_GREETING[preview.trimester]}
            </p>
          </div>
        )}

        <div>
          <p className="label">Baby's sex (optional)</p>
          <div className="grid grid-cols-3 gap-2">
            {SEX.map((s) => (
              <button
                key={s.value}
                type="button"
                aria-pressed={sex === s.value}
                onClick={() => setSex(s.value)}
                className={`rounded-xl border py-2.5 text-[11.5px] font-medium transition ${
                  sex === s.value ? 'border-brand bg-blush text-brand-deep' : 'border-blush text-muted'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="hospital">Your clinic / hospital</label>
            <input id="hospital" className="input" placeholder="Garki Hospital" value={hospitalName} onChange={(e) => setHospitalName(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="hphone">Its phone number</label>
            <input id="hphone" type="tel" className="input" placeholder="0803 000 0000" value={hospitalPhone} onChange={(e) => setHospitalPhone(e.target.value)} />
          </div>
        </div>
        <p className="-mt-2 text-[10.5px] text-muted">The emergency button will call this number. Leave it blank to use 112.</p>

        <FormError>{error}</FormError>

        <div className="flex items-center gap-3 pt-2">
          <Link to="/auth/about-you" className="btn-ghost !px-5">
            <IconChevronL width={14} height={14} /> Back
          </Link>
          <button type="submit" className="btn-primary flex-1">
            Continue <IconChevronR width={14} height={14} />
          </button>
        </div>
      </form>
    </div>
  )
}
