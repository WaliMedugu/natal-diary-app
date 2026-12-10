import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { AuthHeading, PrimaryButton, StepBar } from '../../components/auth'
import { useUser, firstName, recommendedAppointments } from '../../lib/store'
import { gestation } from '../../lib/pregnancy'
import { formatLong } from '../../lib/date'

const TRIMESTER_NAME = { 1: 'First', 2: 'Second', 3: 'Third' } as const

function Section({ title, to, rows }: { title: string; to: string; rows: [string, string][] }) {
  return (
    <section className="flex flex-col gap-[15px] rounded-[14px] bg-[#FAF8F9] px-[22px] py-5">
      <div className="flex items-start gap-2">
        <h2 className="flex-1 text-[14px] font-semibold leading-[1.45] text-ink">{title}</h2>
        <Link to={to} className="text-[12px] leading-[1.45] text-brand hover:underline">Edit</Link>
      </div>
      {rows.map(([k, v]) => (
        <div key={k} className="flex gap-3 text-[12px] leading-[1.45]">
          <span className="flex-1 text-muted">{k}</span>
          <span className="flex-1 text-right font-medium text-ink">{v}</span>
        </div>
      ))}
    </section>
  )
}

export default function Recap() {
  const { account, data, update } = useUser()
  const navigate = useNavigate()
  const [addVisits, setAddVisits] = useState(true)
  const g = gestation(data.pregnancy.edd)
  const p = data.profile
  const upcoming = recommendedAppointments(data.pregnancy.edd, p.hospitalName)

  function finish(e: React.FormEvent) {
    e.preventDefault()
    update((d) => ({
      ...d,
      onboarded: true,
      appointments: addVisits ? [...d.appointments, ...upcoming] : d.appointments,
    }))
    navigate('/app', { replace: true })
  }

  return (
    <form className="flex flex-col gap-[22px]" onSubmit={finish}>
      <StepBar step={3} />
      <Link to="/auth/about-baby" className="-mt-[2px] flex items-center gap-2 text-[13px] leading-[1.45] text-muted hover:text-brand">
        <ArrowLeft size={13} /> Back
      </Link>
      <AuthHeading size={32} title={`Looking good, ${firstName(account.name)}.`} sub="Check your details before we begin your journey." />

      <Section
        title="Personal information"
        to="/auth/about-you"
        rows={[
          ['Full name', account.name],
          ['Date of birth', p.dob ? formatLong(p.dob) : '—'],
          ['Location', [p.city, p.country].filter(Boolean).join(', ') || '—'],
        ]}
      />
      <Section
        title="Pregnancy information"
        to="/auth/about-baby"
        rows={[
          ['Estimated due date', formatLong(data.pregnancy.edd)],
          ['Current stage', `Week ${g.week} · ${TRIMESTER_NAME[g.trimester]} trimester`],
          ['Pregnancy', p.firstPregnancy === 'no' ? 'Not my first' : 'First pregnancy'],
        ]}
      />

      {upcoming.length > 0 && (
        <label className="flex items-start gap-2.5 text-[12px] leading-[1.45] text-muted">
          <input type="checkbox" checked={addVisits} onChange={(e) => setAddVisits(e.target.checked)} className="mt-0.5 h-3.5 w-3.5 accent-[#DD226B]" />
          Add my {upcoming.length} recommended antenatal visits (WHO recommends at least eight). I’ll confirm the dates my clinic gives me.
        </label>
      )}

      <p className="auth-note">You’re all set. Your dashboard will be tailored to your pregnancy stage.</p>
      <PrimaryButton>Take me to my dashboard</PrimaryButton>
    </form>
  )
}
