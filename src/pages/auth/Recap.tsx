import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { IconChevronR, IconCheck, IconChevronL } from '../../components/icons'
import { useUser, firstName, recommendedAppointments } from '../../lib/store'
import { gestation } from '../../lib/pregnancy'
import { formatLong } from '../../lib/date'

const SEX_LABEL = { girl: "It's a girl", boy: "It's a boy", surprise: 'A surprise' }

export default function Recap() {
  const { account, data, update } = useUser()
  const navigate = useNavigate()
  const [addVisits, setAddVisits] = useState(true)
  const g = gestation(data.pregnancy.edd)
  const p = data.profile
  const upcoming = recommendedAppointments(data.pregnancy.edd, p.hospitalName)

  const rows = [
    { label: 'Name', value: account.name },
    { label: 'Location', value: p.location || '—' },
    { label: 'Estimated due date', value: formatLong(data.pregnancy.edd) },
    { label: 'Currently', value: `${g.week} weeks${g.day ? `, ${g.day} days` : ''} along` },
    { label: 'Baby', value: SEX_LABEL[data.pregnancy.babySex] },
    { label: 'Blood group · genotype', value: `${p.bloodGroup ?? '—'} · ${p.genotype ?? '—'}` },
    { label: 'Clinic', value: p.hospitalName || '—' },
  ]

  function finish() {
    update((d) => ({
      ...d,
      onboarded: true,
      appointments: addVisits ? [...d.appointments, ...upcoming] : d.appointments,
    }))
    navigate('/app', { replace: true })
  }

  return (
    <div>
      <span className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-full bg-blush text-brand">
        <IconCheck width={22} height={22} />
      </span>
      <h1 className="mb-2 font-serif text-[32px] italic leading-tight text-ink">
        Looking good, {firstName(account.name)}.
      </h1>
      <p className="mb-8 text-[13px] leading-relaxed text-muted">
        Everything is in place. Here's the little story we'll be following.
      </p>

      <div className="card mb-4 !p-2">
        {rows.map((r) => (
          <div
            key={r.label}
            className="flex items-center justify-between gap-4 border-b border-blush px-3.5 py-3 text-[13px] last:border-0"
          >
            <span className="text-muted">{r.label}</span>
            <span className="text-right font-semibold text-ink">{r.value}</span>
          </div>
        ))}
      </div>

      {upcoming.length > 0 && (
        <label className="mb-6 flex items-start gap-3 rounded-2xl bg-blush p-4 text-[12px] leading-relaxed text-brand-deep">
          <input type="checkbox" checked={addVisits} onChange={(e) => setAddVisits(e.target.checked)} className="mt-0.5 accent-[#D6226C]" />
          <span>
            <span className="font-semibold">Add my recommended antenatal visits.</span> WHO recommends at least
            eight contacts. We'll pencil in the {upcoming.length} still ahead of you as “Pending” — just confirm
            the dates your clinic gives you.
          </span>
        </label>
      )}

      <div className="flex items-center gap-3">
        <Link to="/auth/about-baby" className="btn-ghost !px-5">
          <IconChevronL width={14} height={14} /> Edit
        </Link>
        <button type="button" onClick={finish} className="btn-primary flex-1">
          Take me to my dashboard <IconChevronR width={14} height={14} />
        </button>
      </div>
      <p className="mt-4 text-center text-[11.5px] text-muted">
        You can edit any of this later in Settings.
      </p>
    </div>
  )
}
