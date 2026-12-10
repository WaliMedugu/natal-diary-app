import { useState, type FormEvent } from 'react'
import { Card, Disclaimer, FormError } from '../../components/ui'
import { IconCheck, IconSyringe, IconSparkles, IconHeart } from '../../components/icons'
import { useUser } from '../../lib/store'
import { usePregnancy } from '../../lib/hooks'
import { IMMUNISATION_SCHEDULE } from '../../lib/content'
import { addDays, daysBetween, formatLong, today } from '../../lib/date'

function visitState(due: string, allDone: boolean, t: string) {
  if (allDone) return { label: 'Complete', tone: 'bg-blush text-brand-deep' }
  const d = daysBetween(t, due)
  if (d < 0) return { label: `Overdue by ${-d} day${d === -1 ? '' : 's'}`, tone: 'bg-red-50 text-red-700' }
  if (d <= 7) return { label: d === 0 ? 'Due today' : `Due in ${d} day${d === 1 ? '' : 's'}`, tone: 'bg-amber-50 text-amber-700' }
  return { label: 'Upcoming', tone: 'bg-gray-100 text-muted' }
}

function BirthForm() {
  const { data, update } = useUser()
  const [date, setDate] = useState(today())
  const [name, setName] = useState(data.pregnancy.babyName ?? '')
  const [error, setError] = useState('')

  function save(e: FormEvent) {
    e.preventDefault()
    if (!date || date > today()) return setError('Please choose the day your baby was born.')
    update((d) => ({ ...d, pregnancy: { ...d.pregnancy, birthDate: date, babyName: name.trim() || undefined } }))
  }

  return (
    <Card title="Has your baby arrived?">
      <p className="mb-4 text-[12px] leading-relaxed text-muted">
        Congratulations! Add the birth date and Natal Diary will turn into your baby's immunisation tracker,
        with a reminder before every visit.
      </p>
      <form onSubmit={save} className="space-y-3" noValidate>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="label">Birth date</span>
            <input type="date" max={today()} className="input" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label className="block">
            <span className="label">Baby's name (optional)</span>
            <input className="input" placeholder="Chiamaka" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
        </div>
        <FormError>{error}</FormError>
        <button type="submit" className="btn-primary w-full"><IconHeart width={14} height={14} /> Start the tracker</button>
      </form>
    </Card>
  )
}

export default function Immunisations() {
  const { data, update } = useUser()
  const g = usePregnancy()
  const born = data.pregnancy.birthDate
  // Before birth, preview against the due date so mothers can plan ahead.
  const anchor = born ?? data.pregnancy.edd

  const toggle = (id: string) =>
    update((d) => {
      const next = { ...d.vaccines }
      if (next[id]) delete next[id]
      else next[id] = today()
      return { ...d, vaccines: next }
    })

  const all = IMMUNISATION_SCHEDULE.flatMap((v) => v.vaccines)
  const given = all.filter((v) => data.vaccines[v.id]).length

  return (
    <div className="space-y-6">
      <section className="card relative overflow-hidden !p-0">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blush" />
        <div className="relative flex flex-wrap items-center gap-6 p-7 lg:p-9">
          <div className="min-w-[240px] flex-1">
            <span className="chip">{born ? `${given} of ${all.length} doses given` : 'Plan ahead'}</span>
            <h1 className="mt-3 font-serif text-[30px] italic leading-tight text-ink lg:text-[36px]">
              {born ? `${data.pregnancy.babyName || 'Your baby'}'s vaccines` : 'Your baby’s first vaccines'}
            </h1>
            <p className="mt-2 max-w-md text-[12.5px] leading-relaxed text-muted">
              {born
                ? `Born ${formatLong(born)}. Vaccines are free at government health facilities under Nigeria’s National Programme on Immunization — bring the immunisation card to every visit.`
                : `Once your baby arrives, this tracker follows Nigeria’s routine schedule. Below are the expected dates if baby comes on your due date (${formatLong(data.pregnancy.edd)}).`}
            </p>
          </div>
          <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-blush text-brand">
            <IconSyringe width={40} height={40} />
          </span>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          {IMMUNISATION_SCHEDULE.map((visit) => {
            const due = addDays(anchor, visit.ageDays)
            const allDone = visit.vaccines.every((v) => data.vaccines[v.id])
            const state = born ? visitState(due, allDone, g.today) : { label: 'Expected', tone: 'bg-gray-100 text-muted' }
            return (
              <Card
                key={visit.id}
                title={visit.label}
                right={<span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${state.tone}`}>{state.label}</span>}
              >
                <p className="-mt-2 mb-3 text-[11px] text-muted">{born ? 'Due' : 'Expected around'} {formatLong(due)}</p>
                <ul className="divide-y divide-blush">
                  {visit.vaccines.map((v) => {
                    const on = data.vaccines[v.id]
                    return (
                      <li key={v.id} className="flex items-center gap-3 py-2.5">
                        <button
                          type="button"
                          disabled={!born}
                          onClick={() => toggle(v.id)}
                          aria-pressed={!!on}
                          aria-label={`${on ? 'Unmark' : 'Mark'} ${v.name} as given`}
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition disabled:cursor-not-allowed disabled:opacity-40 ${
                            on ? 'bg-brand text-white' : 'border border-blush bg-white text-transparent hover:border-brand'
                          }`}
                        >
                          <IconCheck width={12} height={12} />
                        </button>
                        <div className="min-w-0 flex-1 leading-tight">
                          <p className={`text-[12.5px] font-semibold ${on ? 'text-muted line-through' : 'text-ink'}`}>{v.name}</p>
                          <p className="text-[10.5px] text-muted">Protects against {v.protects.toLowerCase()}</p>
                        </div>
                        {on && <span className="text-[10.5px] text-muted">Given {formatLong(on)}</span>}
                      </li>
                    )
                  })}
                </ul>
              </Card>
            )
          })}
        </div>

        <div className="space-y-5">
          {!born && <BirthForm />}
          <Card title="Good to know">
            <ul className="space-y-3">
              {[
                'Mild fever, fussiness or a small lump where the injection was given are common and pass in a day or two.',
                'Go back to the clinic if your baby has a high fever, fits, or cries for more than three hours.',
                'If you miss a visit, go as soon as you can — your baby does not need to restart the schedule.',
                'Exclusive breastfeeding for the first six months protects your baby too.',
              ].map((t) => (
                <li key={t} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blush text-brand"><IconSparkles width={11} height={11} /></span>
                  <p className="text-[11.5px] leading-relaxed text-muted">{t}</p>
                </li>
              ))}
            </ul>
          </Card>
          {born && (
            <button
              type="button"
              onClick={() => { if (window.confirm('Remove the birth date? Vaccine records are kept.')) update((d) => ({ ...d, pregnancy: { ...d.pregnancy, birthDate: undefined } })) }}
              className="w-full text-center text-[11px] font-medium text-muted hover:text-brand"
            >
              Entered the birth date by mistake?
            </button>
          )}
          <Disclaimer />
        </div>
      </div>
    </div>
  )
}
