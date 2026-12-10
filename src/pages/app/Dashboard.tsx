import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserRound, CalendarDays, Heart, Droplet, Clock3, ChevronRight, Plus, Minus } from 'lucide-react'
import { Empty, Modal } from '../../components/ui'
import { PageHeader } from '../../components/shell'
import { TIP_ICON, symptomIcon } from '../../components/icons'
import KickCounter from '../../components/KickCounter'
import { useUser, firstName } from '../../lib/store'
import { usePregnancy, upcomingAppointments } from '../../lib/hooks'
import { DAILY_ADVICE, DASHBOARD_SYMPTOMS, SYMPTOMS, TIPS, TRIMESTER_INFO } from '../../lib/content'
import { badge, dayOfYear, daysBetween, formatFull, formatShort, formatTime, relativeDay, timeOfDayGreeting } from '../../lib/date'
import { formatWeight } from '../../lib/pregnancy'

const WATER_GOAL = 8

/** 150px "days to go" ring from the hero card. */
function DaysRing({ progress, value, label }: { progress: number; value: number; label: string }) {
  const r = 66
  const c = 2 * Math.PI * r
  return (
    <div className="relative h-[150px] w-[150px] shrink-0">
      <svg width="150" height="150" viewBox="0 0 150 150" role="img" aria-label={`${Math.round(progress * 100)}% of the way`}>
        <circle cx="75" cy="75" r={r} fill="none" stroke="rgba(255,255,255,0.32)" strokeWidth="11" />
        <circle
          cx="75" cy="75" r={r} fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - progress)} transform="rotate(-90 75 75)"
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
        <span className="font-serif text-[34px] font-semibold leading-[1.45]">{value}</span>
        <span className="-mt-1 text-[12px] leading-[1.45]">{label}</span>
      </div>
    </div>
  )
}

function Metric({ icon: Icon, label, value, note, onClick, to, children }: {
  icon: typeof Heart; label: string; value: string; note: string; onClick?: () => void; to?: string; children?: React.ReactNode
}) {
  const body = (
    <>
      <span className="tile h-[42px] w-[42px]"><Icon size={20} strokeWidth={1.7} /></span>
      <span className="min-w-0 flex-1 text-left leading-[1.45]">
        <span className="block text-[11px] font-medium text-slate">{label}</span>
        <span className="block truncate text-[18px] font-semibold text-coal">{value}</span>
        <span className="block truncate text-[11px] text-slate">{note}</span>
      </span>
      {children}
    </>
  )
  const cls = 'card group flex h-[88px] items-center gap-3.5 p-[18px] transition hover:border-rose/40'
  if (to) return <Link to={to} className={cls}>{body}</Link>
  return <button type="button" onClick={onClick} className={cls}>{body}</button>
}

export default function Dashboard() {
  const { account, data, update } = useUser()
  const g = usePregnancy()
  const navigate = useNavigate()
  const [kicksOpen, setKicksOpen] = useState(false)

  const upcoming = upcomingAppointments(data, g.today)
  const nextAnc = upcoming.find((a) => a.type === 'ANC visit') ?? upcoming[0]
  const water = data.water[g.today] ?? 0
  const advice = DAILY_ADVICE[dayOfYear(g.today) % DAILY_ADVICE.length]
  const tips = TIPS[g.trimester]
  const tri = TRIMESTER_INFO[g.trimester]
  const possible = DASHBOARD_SYMPTOMS.map((id) => SYMPTOMS.find((s) => s.id === id)!).filter((s) => s.trimesters.includes(g.trimester)).slice(0, 4)
  const born = data.pregnancy.birthDate

  const setWater = (n: number) => update((d) => ({ ...d, water: { ...d.water, [g.today]: Math.max(0, Math.min(12, n)) } }))

  return (
    <>
      <PageHeader title="Dashboard" subtitle={formatFull(g.today)} search={{ placeholder: 'Search Natal Diary' }} />

      {/* Pregnancy overview */}
      <section className="flex min-h-[202px] flex-wrap items-center gap-[31px] rounded-[26px] bg-[linear-gradient(90deg,#F17DB0_0%,#CF115F_100%)] px-[30px] py-[18px]">
        {born
          ? <DaysRing progress={Math.min(1, daysBetween(born, g.today) / 365)} value={Math.floor(daysBetween(born, g.today) / 7)} label="weeks old" />
          : <DaysRing progress={g.progress} value={Math.max(0, g.daysToGo)} label="days to go" />}
        <div className="flex min-w-[260px] max-w-[675px] flex-1 flex-col items-start gap-2.5">
          <span className="rounded-[20px] bg-[#F580B1] px-2.5 py-[3px] text-[11px] font-medium leading-[1.45] text-white">
            Trimester {g.trimester} · Week {g.week}, Day {g.day}
          </span>
          <h2 className="font-serif text-[28px] font-semibold leading-[1.45] text-white lg:text-[32px]">
            {timeOfDayGreeting()}, {firstName(account.name)}
          </h2>
          <p className="max-w-[484px] text-[15px] leading-[1.45] text-white">
            {g.daysToGo < 0
              ? `You’re ${-g.daysToGo} days past your due date. Stay close to your hospital — your baby will be here soon.`
              : `Your baby is about the size of ${g.info.size} — roughly ${g.info.lengthCm} cm long. Due date: ${formatFull(data.pregnancy.edd)}.`}
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/app/journey" className="flex h-[38px] w-[159px] items-center justify-center rounded-[13px] bg-white text-[13px] font-semibold text-rose-dark transition hover:bg-blush">
              See this week&nbsp;&nbsp;›
            </Link>
            <button type="button" onClick={() => navigate('/app/symptoms?log=1')} className="flex h-[38px] w-[170px] items-center justify-center gap-1.5 rounded-[13px] bg-[#E95797] text-[13px] font-semibold text-white transition hover:brightness-95">
              <Plus size={14} strokeWidth={2.4} /> Log how I feel
            </button>
          </div>
        </div>
      </section>

      {/* Pregnancy metrics */}
      <section className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={UserRound} label="Baby’s size" value={`~${g.info.lengthCm} cm · ${formatWeight(g.info.weightG)}`} note={`Like ${g.info.size.replace(/\s*\(.*\)/, '')}`} to="/app/journey" />
        <Metric icon={CalendarDays} label="Trimester" value={`${g.trimester} of 3`} note={tri.weeks} to="/app/journey" />
        <Metric
          icon={Heart}
          label={nextAnc?.type === 'ANC visit' || !nextAnc ? 'Next ANC visit' : 'Next visit'}
          value={nextAnc ? relativeDay(daysBetween(g.today, nextAnc.date)) : 'None yet'}
          note={nextAnc ? `${formatShort(nextAnc.date)} · ${formatTime(nextAnc.time)}` : 'Tap to add one'}
          to="/app/appointments"
        />
        <Metric
          icon={Droplet}
          label="Water today"
          value={`${water} of ${WATER_GOAL} cups`}
          note={water >= WATER_GOAL ? 'Goal reached — well done!' : 'Keep sipping, mama'}
          onClick={() => setWater(water + 1)}
        >
          {water > 0 && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Remove a cup"
              onClick={(e) => { e.stopPropagation(); setWater(water - 1) }}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); setWater(water - 1) } }}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-edge text-slate opacity-0 transition hover:text-rose group-hover:opacity-100"
            >
              <Minus size={13} />
            </span>
          )}
        </Metric>
      </section>

      {/* Cards */}
      <section className="grid gap-5 xl:grid-cols-[616fr_496fr]">
        <div className="flex flex-col gap-[18px]">
          <div className="card flex flex-col gap-2.5 p-[22px]">
            <h3 className="card-title">Today’s advice</h3>
            <div className="flex gap-3.5">
              <span className="tile h-[42px] w-[42px]">{(() => { const I = TIP_ICON[advice.icon]; return <I size={20} strokeWidth={1.7} /> })()}</span>
              <div className="flex flex-col gap-1">
                <p className="text-[15px] font-semibold leading-[1.45] text-coal">{advice.title}</p>
                <p className="text-[12px] leading-[1.45] text-slate">{advice.text}</p>
              </div>
            </div>
            <div className="mt-2 flex gap-2">
              <span className="pill bg-blush px-2.5 py-[3px] text-[11px] text-rose-dark">{advice.tag}</span>
              <span className="pill bg-[#F7F7F8] px-2.5 py-[3px] text-[11px] text-[#60616B]">Reviewed by a midwife</span>
            </div>
          </div>

          <div className="card flex flex-col gap-3.5 p-[22px]">
            <div className="flex items-center justify-between">
              <h3 className="card-title">Trimester {g.trimester} tips</h3>
              <Link to="/app/resources" className="card-link">More tips&nbsp;&nbsp;›</Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {tips.map((t, i) => {
                const Icon = TIP_ICON[t.icon]
                const pink = i === 0 || i === 3
                const kicks = /kick/i.test(t.title)
                return (
                  <button
                    key={t.title}
                    type="button"
                    onClick={() => (kicks ? setKicksOpen(true) : navigate('/app/resources'))}
                    className={`flex min-h-[115px] flex-col items-start gap-[5px] rounded-[15px] p-[15px] text-left transition hover:ring-1 hover:ring-rose/30 ${pink ? 'bg-petal' : 'bg-[#F7F7F8]'}`}
                  >
                    <Icon size={18} strokeWidth={1.8} className="text-rose" />
                    <span className="mt-1.5 text-[13px] font-semibold leading-[1.45] text-coal">{t.title}</span>
                    <span className="text-[11px] leading-[1.45] text-slate">{t.text}{kicks && ' Tap to start.'}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-[18px]">
          <div className="card flex flex-col gap-2.5 p-[22px]">
            <div className="flex items-center justify-between">
              <h3 className="card-title">Upcoming appointments</h3>
              <Link to="/app/appointments" className="card-link">View all&nbsp;&nbsp;›</Link>
            </div>
            {upcoming.length === 0 ? (
              <Empty>No visits scheduled. <Link to="/app/appointments" className="font-semibold text-rose">Add one</Link></Empty>
            ) : upcoming.slice(0, 3).map((a, i) => {
              const b = badge(a.date)
              const first = i === 0
              return (
                <Link key={a.id} to="/app/appointments" className={`flex h-[55px] items-center gap-3 rounded-[15px] border border-edge p-[9px] transition hover:border-rose/40 ${first ? 'bg-petal' : 'bg-white'}`}>
                  <span className={`flex h-11 w-[43px] shrink-0 flex-col items-center justify-center rounded-xl ${first ? 'bg-rose-dark text-white' : 'bg-blush text-rose-dark'}`}>
                    <span className="text-[8px] font-semibold uppercase leading-[1.45]">{b.mon}</span>
                    <span className="-mt-0.5 font-serif text-[21px] font-semibold leading-none">{b.day}</span>
                  </span>
                  <span className="min-w-0 flex-1 leading-[1.45]">
                    <span className="block truncate text-[13px] font-semibold text-coal">{a.title}</span>
                    <span className="flex items-center gap-1.5 truncate text-[11px] text-slate">
                      <Clock3 size={10} /> {formatTime(a.time)}{a.location ? ` · ${a.location}` : ''}
                    </span>
                  </span>
                </Link>
              )
            })}
          </div>

          <div className="card flex flex-col gap-2 p-[22px]">
            <div className="flex items-center justify-between">
              <h3 className="card-title">Possible symptoms this trimester</h3>
              <Link to="/app/symptoms" className="card-link shrink-0">All symptoms&nbsp;&nbsp;›</Link>
            </div>
            {possible.map((s) => {
              const Icon = symptomIcon(s)
              return (
                <Link key={s.id} to={`/app/symptoms?s=${s.id}`} className="flex h-[39px] items-center gap-2.5 rounded-xl border border-edge bg-[#FAFAFA] p-[5px] pr-3 transition hover:border-rose/40">
                  <span className="tile h-[29px] w-[29px]"><Icon size={16} strokeWidth={1.8} /></span>
                  <span className="min-w-0 flex-1 leading-[1.45]">
                    <span className="block text-[11px] font-semibold text-coal">{s.name.replace(' & ankles', '')}</span>
                    <span className="block text-[10px] text-slate">{s.short}</span>
                  </span>
                  <ChevronRight size={15} className="text-[#BBBBC1]" />
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      <Modal open={kicksOpen} title="Kick counter" onClose={() => setKicksOpen(false)}>
        <KickCounter />
      </Modal>

    </>
  )
}
