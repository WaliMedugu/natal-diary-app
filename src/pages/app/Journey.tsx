import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Baby, UserRound, Sparkles, Square, SquareCheck, ChevronLeft, ChevronRight } from 'lucide-react'
import { PageHeader } from '../../components/shell'
import { useUser } from '../../lib/store'
import { usePregnancy } from '../../lib/hooks'
import { CHECKLISTS, TRIMESTER_INFO, type Trimester } from '../../lib/content'
import { formatWeight, lmpFromEdd, sizeLabel, trimesterForWeek, weekInfo } from '../../lib/pregnancy'
import { addDays, formatShort, formatTime, toISODate } from '../../lib/date'
import fetus from '../../assets/fetus.jpg'

const TRIMESTER_WORD: Record<Trimester, string> = { 1: 'First', 2: 'Second', 3: 'Third' }
const HEADLINE: Record<Trimester, string> = { 1: 'Hello, tiny miracle.', 2: 'Hello, little dreamer.', 3: 'Almost in your arms.' }
const WINDOW = 13

export default function Journey() {
  const { data, update } = useUser()
  const g = usePregnancy()
  const current = Math.min(40, Math.max(4, g.week))
  const [view, setView] = useState(current)
  const info = weekInfo(view)
  const tri = trimesterForWeek(view)
  const start = Math.min(40 - WINDOW + 1, Math.max(4, view - 6))
  const weeks = Array.from({ length: WINDOW }, (_, i) => start + i)

  // Calendar span of the week being viewed, for logs and appointments.
  const weekStart = addDays(lmpFromEdd(data.pregnancy.edd), view * 7)
  const weekEnd = addDays(weekStart, 6)
  const logs = data.symptoms.filter((s) => { const d = toISODate(new Date(s.ts)); return d >= weekStart && d <= weekEnd })
  const visits = data.appointments.filter((a) => a.date >= weekStart && a.date <= weekEnd)

  const checklist = CHECKLISTS[tri]
  const toggle = (id: string) => update((d) => ({ ...d, checklist: { ...d.checklist, [id]: !d.checklist[id] } }))

  const details = [
    { icon: Baby, title: 'Baby’s development', text: `${info.facts[0]} ${info.facts[1]}` },
    {
      icon: UserRound,
      title: 'Logged Symptoms',
      text: logs.length
        ? `You logged ${logs.map((l) => l.name.toLowerCase()).filter((v, i, a) => a.indexOf(v) === i).join(', ')} this week.`
        : info.facts[2],
      to: '/app/symptoms',
    },
    {
      icon: Sparkles,
      title: 'Appointment(s) - if any',
      text: visits.length
        ? visits.map((v) => `${v.title} — ${formatShort(v.date)}, ${formatTime(v.time)}`).join(' · ')
        : view === 24 ? 'From week 24 your baby has a growing chance of survival with specialist care if born early.' : 'No appointments this week. Add one if your clinic gave you a date.',
      to: '/app/appointments',
    },
  ]

  return (
    <>
      <PageHeader title="My Journey" subtitle="Watch your baby grow, week by week" />

      <section className="flex flex-col gap-[21px]">
        {/* Weekly baby development */}
        <div className="flex flex-wrap items-center gap-7 rounded-[20px] bg-[#FBE5EE] px-6 py-5">
          <img src={fetus} alt="Illustration of a baby curled in the womb" className="h-[200px] w-[200px] shrink-0 rounded-full object-cover lg:h-[267px] lg:w-[267px]" />
          <div className="flex min-w-[260px] flex-1 flex-col gap-3">
            <p className="text-[11px] font-semibold uppercase leading-[1.45] text-[#B72B61]">{TRIMESTER_WORD[tri]} trimester · Week {view}</p>
            <h2 className="font-serif text-[28px] leading-[1.45] text-[#4B2838] lg:text-[32px]">
              {view === current ? HEADLINE[tri] : view < current ? `Looking back at week ${view}.` : `A peek at week ${view}.`}
            </h2>
            <p className="text-[14px] leading-[1.45] text-[#795C6A]">{info.facts[0]} {info.facts[1]}</p>
            <div className="flex flex-wrap gap-[22px]">
              {[
                [`${info.lengthCm} cm`, 'approx. length'],
                [formatWeight(info.weightG), 'approx. weight'],
                [sizeLabel(info), view === current ? 'this week' : `week ${view}`],
              ].map(([v, l]) => (
                <div key={l} className="min-w-[120px] flex-1">
                  <p className="font-serif text-[21px] leading-[1.45] text-[#622D44]">{v}</p>
                  <p className="text-[11px] leading-[1.45] text-[#846675]">{l}</p>
                </div>
              ))}
            </div>
            <p className="text-[10px] leading-[1.45] text-[#846675]">Every baby grows at their own pace. Illustration is not to scale.</p>
          </div>
        </div>

        {/* Weekly timeline */}
        <div className="card flex items-center gap-[9px] overflow-x-auto p-4">
          <button type="button" aria-label="Previous week" disabled={view <= 4} onClick={() => setView((w) => w - 1)} className="flex h-10 w-[34px] shrink-0 items-center justify-center rounded-xl border border-edge bg-white text-coal disabled:opacity-40">
            <ChevronLeft size={16} />
          </button>
          {weeks.map((w) => {
            const sel = w === view
            const past = w < current
            return (
              <button
                key={w}
                type="button"
                onClick={() => setView(w)}
                aria-pressed={sel}
                className={`flex h-[50px] min-w-[56px] flex-1 flex-col items-center justify-center rounded-[14px] p-1 transition ${
                  sel ? 'bg-rose text-white' : past ? 'bg-blush hover:brightness-[0.98]' : 'border border-edge bg-white hover:bg-petal'
                }`}
              >
                <span className={`text-[9px] font-medium uppercase leading-[1.45] ${sel ? 'text-white' : past ? 'text-rose' : 'text-slate'}`}>Week</span>
                <span className={`text-[18px] font-semibold leading-[1.45] ${sel ? 'text-white' : past ? 'text-[#BD145B]' : 'text-[#5D5E68]'}`}>{w}</span>
              </button>
            )
          })}
          <button type="button" aria-label="Next week" disabled={view >= 40} onClick={() => setView((w) => w + 1)} className="flex h-10 w-[34px] shrink-0 items-center justify-center rounded-xl border border-edge bg-white text-coal disabled:opacity-40">
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Details + checklist */}
        <div className="grid gap-5 xl:grid-cols-[644fr_468fr]">
          <div className="card flex flex-col gap-[15px] p-[22px]">
            <h3 className="card-title">This week in detail</h3>
            {details.map(({ icon: Icon, title, text, to }) => {
              const inner = (
                <>
                  <span className="tile h-[38px] w-[38px] rounded-xl"><Icon size={20} strokeWidth={1.7} /></span>
                  <span className="flex flex-col gap-px leading-[1.45]">
                    <span className="text-[13px] font-semibold text-coal">{title}</span>
                    <span className="text-[11px] text-slate">{text}</span>
                  </span>
                </>
              )
              return to
                ? <Link key={title} to={to} className="flex gap-[13px] rounded-xl transition hover:bg-petal/60">{inner}</Link>
                : <div key={title} className="flex gap-[13px]">{inner}</div>
            })}
          </div>

          <div className="card flex flex-col gap-[9px] p-[22px]">
            <h3 className="card-title">Week {view} checklist</h3>
            {checklist.map((c) => {
              const done = !!data.checklist[c.id]
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggle(c.id)}
                  aria-pressed={done}
                  title={c.text}
                  className={`flex min-h-[31px] items-center gap-2.5 rounded-[11px] p-2 text-left transition ${done ? 'bg-petal' : 'bg-[#FAFAFA] hover:bg-petal/60'}`}
                >
                  {done
                    ? <SquareCheck size={17} className="shrink-0 text-white" fill="#E71B70" strokeWidth={2} />
                    : <Square size={15} className="shrink-0 text-[#96969D]" strokeWidth={1.6} />}
                  <span className={`text-[11px] leading-[1.45] ${done ? 'text-[#A2A2AA] line-through' : 'text-[#54545D]'}`}>{c.title}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Trimesters */}
        <div className="flex flex-col gap-2.5">
          <h3 className="card-title">Your trimesters</h3>
          <div className="grid gap-[18px] md:grid-cols-3">
            {([1, 2, 3] as const).map((n) => {
              const t = TRIMESTER_INFO[n]
              const state = n < g.trimester ? 'done' : n === g.trimester ? 'now' : 'next'
              const [lo, hi] = t.range
              const pct = state === 'done' ? 1 : state === 'next' ? 0 : Math.min(1, Math.max(0, (g.week - lo + 1) / (hi - lo + 1)))
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => setView(n === g.trimester ? current : Math.max(4, lo))}
                  className={`flex flex-col items-start gap-[7px] rounded-[20px] p-[18px] text-left transition ${state === 'now' ? 'border-[0.5px] border-rose bg-petal' : 'border border-edge bg-white hover:border-rose/40'}`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-serif text-[18px] font-semibold leading-[1.45] text-coal">{t.name}</span>
                    <span className={`pill px-2.5 py-[3px] text-[11px] ${state === 'now' ? 'bg-rose text-white' : 'bg-[#F7F7F8] text-[#62636D]'}`}>
                      {state === 'done' ? 'Completed' : state === 'now' ? 'You are here' : 'Coming up'}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold leading-[1.45] text-slate">{t.weeks}</span>
                  <span className="text-[11px] leading-[1.45] text-slate">{t.text}</span>
                  <span className="mt-auto h-1.5 w-full overflow-hidden rounded-[5px] bg-[#F2E5EC]">
                    <span className="block h-full rounded-[5px] bg-rose" style={{ width: `${pct * 100}%` }} />
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
