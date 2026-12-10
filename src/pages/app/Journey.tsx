import { useState } from 'react'
import { Card, Chip } from '../../components/ui'
import { IconCheck, IconRuler, IconWeight, IconHeart, IconSparkles, IconChevronL, IconChevronR } from '../../components/icons'
import { BabyIllustration } from '../../components/Illustration'
import { useUser } from '../../lib/store'
import { usePregnancy } from '../../lib/hooks'
import { CHECKLISTS, TRIMESTER_INFO } from '../../lib/content'
import { formatWeight, trimesterForWeek, weekInfo, lmpFromEdd } from '../../lib/pregnancy'
import { addDays, formatLong, fromISODate, monthName, toISODate, weekStrip, weekdayName } from '../../lib/date'

const HEADLINES: Record<1 | 2 | 3, string> = {
  1: 'Hello, tiny miracle.',
  2: 'Hello, little dreamer.',
  3: 'Almost in your arms.',
}

export default function Journey() {
  const { data, update } = useUser()
  const g = usePregnancy()
  const current = Math.min(40, Math.max(4, g.week))
  const [viewWeek, setViewWeek] = useState(current)
  const info = weekInfo(viewWeek)
  const viewTri = trimesterForWeek(viewWeek)
  const isCurrent = viewWeek === current

  // The calendar dates that fall in the week being viewed.
  const weekStart = addDays(lmpFromEdd(data.pregnancy.edd), viewWeek * 7)
  const strip = isCurrent ? weekStrip(g.today) : Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const busyDays = new Set([
    ...data.appointments.map((a) => a.date),
    ...data.symptoms.map((s) => toISODate(new Date(s.ts))),
  ])

  const checklist = CHECKLISTS[viewTri]
  const doneCount = checklist.filter((c) => data.checklist[c.id]).length
  const toggle = (id: string) => update((d) => ({ ...d, checklist: { ...d.checklist, [id]: !d.checklist[id] } }))

  const stripMonth = fromISODate(strip[3])

  return (
    <div className="space-y-6">
      <section className="card relative overflow-hidden !p-0">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blush" />
        <div className="relative flex flex-wrap items-center gap-6 p-7 lg:p-9">
          <div className="min-w-[240px] flex-1">
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Previous week" disabled={viewWeek <= 4} onClick={() => setViewWeek((w) => w - 1)}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-blush bg-white text-muted transition hover:text-brand disabled:opacity-40">
                <IconChevronL width={13} height={13} />
              </button>
              <Chip tone={isCurrent ? 'soft' : 'solid'}>Week {viewWeek} of 40</Chip>
              <button type="button" aria-label="Next week" disabled={viewWeek >= 40} onClick={() => setViewWeek((w) => w + 1)}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-blush bg-white text-muted transition hover:text-brand disabled:opacity-40">
                <IconChevronR width={13} height={13} />
              </button>
              {!isCurrent && (
                <button type="button" onClick={() => setViewWeek(current)} className="ml-1 text-[11px] font-semibold text-brand hover:underline">
                  Back to this week
                </button>
              )}
            </div>
            <h1 className="mt-3 font-serif text-[30px] italic leading-tight text-ink lg:text-[36px]">
              {isCurrent ? HEADLINES[viewTri] : viewWeek < current ? `Looking back at week ${viewWeek}.` : `A peek at week ${viewWeek}.`}
            </h1>
            <p className="mt-2 max-w-md text-[12.5px] leading-relaxed text-muted">
              Your baby is about the size of {info.size}. {info.facts[0]}
            </p>
            <div className="mt-5 flex flex-wrap gap-6">
              <span className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blush text-brand">
                  <IconRuler width={15} height={15} />
                </span>
                <span className="leading-tight">
                  <span className="block font-serif text-[17px] italic text-ink">{info.lengthCm} cm</span>
                  <span className="text-[10.5px] text-muted">{viewWeek < 20 ? 'Crown to rump' : 'Head to heel'}</span>
                </span>
              </span>
              <span className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blush text-brand">
                  <IconWeight width={15} height={15} />
                </span>
                <span className="leading-tight">
                  <span className="block font-serif text-[17px] italic text-ink">{formatWeight(info.weightG)}</span>
                  <span className="text-[10.5px] text-muted">Approximate weight</span>
                </span>
              </span>
            </div>
          </div>
          <BabyIllustration className="h-44 w-44 shrink-0" />
        </div>
      </section>

      <div className="card">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-serif text-[16px] italic text-ink">{isCurrent ? 'This week' : `Week ${viewWeek}`}</h3>
          <span className="chip">{monthName(stripMonth.getMonth())} {stripMonth.getFullYear()}</span>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {strip.map((iso) => {
            const d = fromISODate(iso)
            const isToday = iso === g.today
            return (
              <div
                key={iso}
                title={formatLong(iso)}
                className={`flex flex-col items-center rounded-xl py-2.5 transition ${
                  isToday ? 'bg-brand text-white shadow-soft' : 'bg-blush/50 text-muted'
                }`}
              >
                <span className={`text-[9px] font-semibold uppercase ${isToday ? 'text-white/80' : ''}`}>{weekdayName(d.getDay(), true)}</span>
                <span className={`text-[13px] font-bold ${isToday ? '' : 'text-ink'}`}>{d.getDate()}</span>
                <span className={`mt-0.5 h-1 w-1 rounded-full ${busyDays.has(iso) ? (isToday ? 'bg-white' : 'bg-brand') : 'bg-transparent'}`} />
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card title={isCurrent ? 'This week in detail' : `Week ${viewWeek} in detail`} className="xl:col-span-2">
          <ul className="space-y-4">
            {[
              { title: `The size of ${info.size}`, text: `About ${info.lengthCm} cm and ${formatWeight(info.weightG).toLowerCase()} — growing a little more every day.` },
              ...info.facts.map((f) => ({ title: f, text: '' })),
            ].map((d, i) => (
              <li key={i} className="flex gap-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blush font-serif text-[13px] italic text-brand-deep">
                  {i + 1}
                </span>
                <div className="leading-snug">
                  <p className="text-[13px] font-semibold text-ink">{d.title}</p>
                  {d.text && <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">{d.text}</p>}
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card title={`Trimester ${viewTri} checklist`} right={<span className="chip">{doneCount} of {checklist.length} done</span>}>
          <ul className="space-y-3">
            {checklist.map((c) => {
              const done = !!data.checklist[c.id]
              return (
                <li key={c.id}>
                  <button type="button" onClick={() => toggle(c.id)} aria-pressed={done} className="flex w-full items-start gap-3 text-left">
                    <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition ${
                      done ? 'bg-brand text-white' : 'border border-blush bg-white text-transparent hover:border-brand'
                    }`}>
                      <IconCheck width={11} height={11} />
                    </span>
                    <span className="leading-snug">
                      <span className={`block text-[12.5px] font-semibold ${done ? 'text-muted line-through' : 'text-ink'}`}>
                        {c.title}
                      </span>
                      {!done && <span className="mt-0.5 block text-[10.5px] text-muted">{c.text}</span>}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
          <p className="mt-4 flex items-center gap-1.5 rounded-xl bg-blush px-3 py-2.5 text-[10.5px] font-medium text-brand-deep">
            <IconHeart width={12} height={12} /> Small steps count. Rest is productive too.
          </p>
        </Card>
      </div>

      <div>
        <h3 className="mb-4 font-serif text-[18px] italic text-ink">Your three trimesters</h3>
        <div className="grid gap-4 md:grid-cols-3">
          {([1, 2, 3] as const).map((n) => {
            const t = TRIMESTER_INFO[n]
            const state = n < g.trimester ? 'done' : n === g.trimester ? 'now' : 'next'
            return (
              <button
                key={n}
                type="button"
                onClick={() => setViewWeek(n === g.trimester ? current : n === 1 ? 8 : n === 2 ? 14 : 28)}
                className={`rounded-2xl border p-5 text-left transition ${
                  state === 'now' ? 'border-brand bg-blush/60 shadow-soft' : 'border-blush bg-white hover:border-brand/40'
                }`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-full ${
                    state === 'now' ? 'bg-brand text-white' : state === 'done' ? 'bg-blush text-brand-deep' : 'bg-cream text-muted'
                  }`}>
                    {state === 'done' ? <IconCheck width={15} height={15} /> : <IconSparkles width={15} height={15} />}
                  </span>
                  <span className={`text-[10px] font-semibold uppercase tracking-wider ${
                    state === 'now' ? 'text-brand' : 'text-muted'
                  }`}>
                    {state === 'done' ? 'Completed' : state === 'now' ? 'You are here' : 'Up next'}
                  </span>
                </div>
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">{t.weeks}</p>
                <p className="mt-0.5 font-serif text-[17px] italic text-ink">Trimester {n}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">{t.title} — {t.text}</p>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
