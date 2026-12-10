import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Card, Chip, Empty, FormError, Modal, StatusPill } from '../../components/ui'
import {
  IconCalendar, IconClock, IconHeart, IconWeight, IconRuler,
  IconChevronR, IconCheck, IconPill, IconGlassWater, IconFootprints, IconMoon,
  IconSparkles, IconMapPin, IconStethoscope, IconSyringe,
} from '../../components/icons'
import { useUser, firstName } from '../../lib/store'
import { usePregnancy, useWeightGain, upcomingAppointments } from '../../lib/hooks'
import { DAILY_ACTIVITIES, TIPS } from '../../lib/content'
import { badge, daysBetween, formatHeader, formatTime, timeOfDayGreeting } from '../../lib/date'
import { totalGainRange } from '../../lib/pregnancy'

const ACTIVITY_ICON = { pill: IconPill, water: IconGlassWater, walk: IconFootprints, moon: IconMoon }

function ProgressRing({ progress, label, value }: { progress: number; label: string; value: string | number }) {
  const r = 52
  const c = 2 * Math.PI * r
  return (
    <div className="relative h-[130px] w-[130px] shrink-0">
      <svg width="130" height="130" viewBox="0 0 130 130" role="img" aria-label={`${Math.round(progress * 100)}% of the way`}>
        <circle cx="65" cy="65" r={r} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="10" />
        <circle
          cx="65" cy="65" r={r} fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - progress)} transform="rotate(-90 65 65)"
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
        <span className="font-serif text-[26px] italic leading-none">{value}</span>
        <span className="mt-1 text-[9.5px] font-medium uppercase tracking-widest opacity-80">{label}</span>
      </div>
    </div>
  )
}

function WeightModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, update } = useUser()
  const g = usePregnancy()
  const [kg, setKg] = useState('')
  const [pre, setPre] = useState(data.profile.prePregnancyWeightKg?.toString() ?? '')
  const [height, setHeight] = useState(data.profile.heightCm?.toString() ?? '')
  const [error, setError] = useState('')
  const needsBaseline = !data.profile.prePregnancyWeightKg

  function save(e: FormEvent) {
    e.preventDefault()
    const w = Number(kg)
    if (!w || w < 30 || w > 250) return setError('Please enter your weight in kilograms.')
    if (needsBaseline && (!Number(pre) || Number(pre) < 30)) return setError('We need your pre-pregnancy weight to work out your gain.')
    update((d) => ({
      ...d,
      profile: needsBaseline ? { ...d.profile, prePregnancyWeightKg: Number(pre), heightCm: Number(height) || d.profile.heightCm } : d.profile,
      weights: [...d.weights.filter((x) => x.date !== g.today), { date: g.today, kg: w }],
    }))
    setKg('')
    onClose()
  }

  return (
    <Modal open={open} title="Log today's weight" onClose={onClose}>
      <form onSubmit={save} className="space-y-4" noValidate>
        {needsBaseline && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="pre">Pre-pregnancy (kg)</label>
              <input id="pre" type="number" inputMode="decimal" className="input" value={pre} onChange={(e) => setPre(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="ht">Height (cm)</label>
              <input id="ht" type="number" inputMode="decimal" className="input" value={height} onChange={(e) => setHeight(e.target.value)} />
            </div>
          </div>
        )}
        <div>
          <label className="label" htmlFor="kg">Weight today (kg)</label>
          <input id="kg" type="number" step="0.1" inputMode="decimal" autoFocus className="input" placeholder="66.2" value={kg} onChange={(e) => setKg(e.target.value)} />
        </div>
        <FormError>{error}</FormError>
        <button type="submit" className="btn-primary w-full">Save weight</button>
        {data.weights.length > 0 && (
          <div>
            <p className="label">Recent</p>
            <ul className="space-y-1 text-[12px]">
              {[...data.weights].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5).map((w) => (
                <li key={w.date} className="flex justify-between text-muted"><span>{w.date}</span><span className="font-semibold text-ink">{w.kg} kg</span></li>
              ))}
            </ul>
          </div>
        )}
      </form>
    </Modal>
  )
}

export default function Dashboard() {
  const { account, data, update } = useUser()
  const g = usePregnancy()
  const weight = useWeightGain()
  const [weightOpen, setWeightOpen] = useState(false)

  const upcoming = upcomingAppointments(data, g.today)
  const next = upcoming[0]
  const doneToday = data.activities[g.today] ?? []
  const activities = DAILY_ACTIVITIES.filter((a) => !a.reminder || data.settings.reminders[a.reminder])
  const born = data.pregnancy.birthDate
  const babyWeeks = born ? Math.floor(daysBetween(born, g.today) / 7) : 0

  const toggleActivity = (id: string) =>
    update((d) => {
      const cur = d.activities[g.today] ?? []
      const nextList = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]
      return { ...d, activities: { ...d.activities, [g.today]: nextList } }
    })

  const weightNote = weight.gain === null
    ? 'Tap to log'
    : weight.status === 'on track'
      ? 'On track'
      : weight.status === 'below'
        ? 'A little below the guide'
        : 'A little above the guide'

  const stats = [
    { icon: IconCalendar, label: 'This week', value: `${g.week} of 40`, note: `Trimester ${g.trimester}`, to: '/app/journey' },
    { icon: IconRuler, label: 'Baby size', value: g.info.size.replace(/^(a|an) /, (m) => m[0].toUpperCase() + m.slice(1)), note: `About ${g.info.lengthCm} cm`, to: '/app/journey' },
    { icon: IconWeight, label: 'Weight gain', value: weight.gain === null ? '—' : `${weight.gain >= 0 ? '+' : ''}${weight.gain} kg`, note: weightNote, onClick: () => setWeightOpen(true) },
    { icon: IconStethoscope, label: 'Next visit', value: next ? `${Number(badge(next.date).day)} ${badge(next.date).mon}` : 'None yet', note: next ? `${formatTime(next.time)}${next.location ? ` · ${next.location}` : ''}` : 'Tap to add one', to: '/app/appointments' },
  ]

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand to-brand-deep p-7 text-white shadow-soft lg:p-9">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-40 h-56 w-56 rounded-full bg-white/10" />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="min-w-[220px]">
            <p className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-widest text-white/70">
              {formatHeader(g.today)}
            </p>
            <h1 className="font-serif text-[30px] italic leading-tight lg:text-[36px]">
              {timeOfDayGreeting()}, {firstName(account.name)}.
            </h1>
            <p className="mt-2 max-w-sm text-[12.5px] leading-relaxed text-white/80">
              {born
                ? `${data.pregnancy.babyName || 'Your little one'} is ${babyWeeks} week${babyWeeks === 1 ? '' : 's'} old. Rest, heal and let others help — you've done something extraordinary.`
                : g.daysToGo < 0
                  ? `You're ${-g.daysToGo} day${g.daysToGo === -1 ? '' : 's'} past your due date. Stay close to your clinic — baby will be here soon.`
                  : `You and your little ${g.info.size.replace(/^(a|an) /, '')} are ${g.week} week${g.week === 1 ? '' : 's'} in. Small steps, soft days — you're doing beautifully.`}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              {born ? (
                <Link to="/app/immunisations" className="btn-primary !bg-white !px-5 !py-2.5 !text-xs !text-brand hover:!bg-blush">
                  <IconSyringe width={13} height={13} /> Immunisation tracker
                </Link>
              ) : (
                <Link to="/app/journey" className="btn-primary !bg-white !px-5 !py-2.5 !text-xs !text-brand hover:!bg-blush">
                  This week's journey <IconChevronR width={13} height={13} />
                </Link>
              )}
              <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-white/80">
                <IconHeart width={13} height={13} /> {g.week} weeks of wonder
              </span>
            </div>
          </div>
          {born
            ? <ProgressRing progress={Math.min(1, babyWeeks / 52)} value={babyWeeks} label="weeks old" />
            : <ProgressRing progress={g.progress} value={Math.max(0, g.daysToGo)} label="days to go" />}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((s) => {
          const inner = (
            <>
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-blush text-brand">
                <s.icon width={16} height={16} />
              </div>
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">{s.label}</p>
              <p className="mt-0.5 truncate font-serif text-[19px] italic text-ink">{s.value}</p>
              <p className={`truncate text-[10.5px] ${s.label === 'Weight gain' && weight.status && weight.status !== 'on track' ? 'text-amber-600' : 'text-muted'}`}>{s.note}</p>
            </>
          )
          return s.onClick ? (
            <button key={s.label} type="button" onClick={s.onClick} className="card p-4 text-left transition hover:border-brand/40">{inner}</button>
          ) : (
            <Link key={s.label} to={s.to!} className="card p-4 transition hover:border-brand/40">{inner}</Link>
          )
        })}
      </section>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card title="Today's activities" className="xl:col-span-1" right={<span className="chip">{doneToday.filter((id) => activities.some((a) => a.id === id)).length} of {activities.length}</span>}>
          <ul className="space-y-3">
            {activities.map((a) => {
              const done = doneToday.includes(a.id)
              const Icon = ACTIVITY_ICON[a.icon]
              return (
                <li key={a.id}>
                  <button type="button" onClick={() => toggleActivity(a.id)} aria-pressed={done} className="flex w-full items-center gap-3 text-left">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
                      done ? 'bg-brand text-white' : 'bg-blush text-brand'
                    }`}>
                      {done ? <IconCheck width={13} height={13} /> : <Icon width={14} height={14} />}
                    </span>
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className={`block text-[12.5px] font-semibold ${done ? 'text-muted line-through' : 'text-ink'}`}>
                        {a.title}
                      </span>
                      <span className="text-[10.5px] text-muted">{a.when}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </Card>

        <Card
          title={`Trimester ${g.trimester} tips`}
          className="xl:col-span-1"
          right={<span className="chip">Week {g.week}</span>}
        >
          <ul className="space-y-3.5">
            {TIPS[g.trimester].map((t) => (
              <li key={t.title} className="flex gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blush text-brand">
                  <IconSparkles width={13} height={13} />
                </span>
                <div className="leading-snug">
                  <p className="text-[12.5px] font-semibold text-ink">{t.title}</p>
                  <p className="text-[11px] leading-relaxed text-muted">{t.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card
          title="Upcoming appointments"
          className="xl:col-span-1"
          right={<Link to="/app/appointments" className="text-[11px] font-semibold text-brand hover:underline">View all</Link>}
        >
          {upcoming.length === 0 ? (
            <Empty>No visits scheduled. <Link to="/app/appointments" className="font-semibold text-brand">Add one</Link></Empty>
          ) : (
            <ul className="space-y-3">
              {upcoming.slice(0, 3).map((a) => {
                const b = badge(a.date)
                return (
                  <li key={a.id} className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl bg-blush text-brand-deep">
                      <span className="text-[13px] font-bold leading-none">{b.day}</span>
                      <span className="text-[7.5px] uppercase opacity-80">{b.mon}</span>
                    </span>
                    <div className="min-w-0 flex-1 leading-tight">
                      <p className="truncate text-[12.5px] font-semibold text-ink">{a.title}</p>
                      <p className="flex items-center gap-2 truncate text-[10.5px] text-muted">
                        <span className="flex items-center gap-1"><IconClock width={10} height={10} /> {formatTime(a.time)}</span>
                        {a.location && <span className="flex min-w-0 items-center gap-1 truncate"><IconMapPin width={10} height={10} /> {a.location}</span>}
                      </p>
                    </div>
                    <StatusPill status={a.status} />
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </div>

      <Card
        title="Managing appointments"
        right={<Chip tone="solid">{upcoming.length} scheduled</Chip>}
      >
        {upcoming.length === 0 ? (
          <Empty>Your clinic visits will appear here once you add them.</Empty>
        ) : (
          <div className="divide-y divide-blush">
            {upcoming.slice(0, 5).map((a) => {
              const b = badge(a.date)
              return (
                <Link to="/app/appointments" key={a.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                  <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-brand text-white">
                    <span className="text-[15px] font-bold leading-none">{b.day}</span>
                    <span className="text-[8px] uppercase opacity-80">{b.mon}</span>
                  </span>
                  <div className="min-w-0 flex-1 leading-tight">
                    <p className="truncate text-[13px] font-semibold text-ink">{a.title}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[11px] text-muted">
                      {a.who && <span>{a.who}</span>}
                      {a.location && <span className="flex items-center gap-1"><IconMapPin width={11} height={11} /> {a.location}</span>}
                      <span className="flex items-center gap-1"><IconClock width={11} height={11} /> {formatTime(a.time)}</span>
                    </p>
                  </div>
                  <StatusPill status={a.status} className="hidden !px-3 !text-[10px] sm:inline" />
                </Link>
              )
            })}
          </div>
        )}
      </Card>

      {weight.range && weight.band && (
        <p className="text-center text-[10.5px] text-muted">
          Weight guide for week {g.week}: about +{weight.range[0].toFixed(1)} to +{weight.range[1].toFixed(1)} kg so far
          (total {totalGainRange(weight.band)[0]}–{totalGainRange(weight.band)[1]} kg by birth, based on your pre-pregnancy BMI).
        </p>
      )}

      <WeightModal open={weightOpen} onClose={() => setWeightOpen(false)} />
    </div>
  )
}
