import { useState, type FormEvent } from 'react'
import { Check, Heart, Sparkles } from 'lucide-react'
import { Disclaimer, FormError } from '../../components/ui'
import { PageHeader } from '../../components/shell'
import { useUser } from '../../lib/store'
import { usePregnancy } from '../../lib/hooks'
import { IMMUNISATION_SCHEDULE } from '../../lib/content'
import { addDays, daysBetween, formatLong, formatMedium, today } from '../../lib/date'

/** Post-birth companion: Nigeria NPI routine schedule. Reached from notifications once baby is due. */
export default function Immunisations() {
  const { data, update } = useUser()
  const g = usePregnancy()
  const born = data.pregnancy.birthDate
  const anchor = born ?? data.pregnancy.edd
  const [date, setDate] = useState(today())
  const [name, setName] = useState(data.pregnancy.babyName ?? '')
  const [error, setError] = useState('')

  const toggle = (id: string) =>
    update((d) => {
      const next = { ...d.vaccines }
      if (next[id]) delete next[id]
      else next[id] = today()
      return { ...d, vaccines: next }
    })

  function saveBirth(e: FormEvent) {
    e.preventDefault()
    if (!date || date > today()) return setError('Please choose the day your baby was born.')
    update((d) => ({ ...d, pregnancy: { ...d.pregnancy, birthDate: date, babyName: name.trim() || undefined } }))
  }

  return (
    <>
      <PageHeader
        title={born ? `${data.pregnancy.babyName || 'Baby'}’s vaccines` : 'Baby’s first vaccines'}
        subtitle={born ? `Born ${formatLong(born)} · Nigeria’s routine immunisation schedule` : `Expected dates if your baby arrives on ${formatLong(data.pregnancy.edd)}`}
      />

      <section className="grid items-start gap-5 xl:grid-cols-[700fr_410fr]">
        <div className="flex flex-col gap-[15px]">
          {IMMUNISATION_SCHEDULE.map((visit) => {
            const due = addDays(anchor, visit.ageDays)
            const allDone = visit.vaccines.every((v) => data.vaccines[v.id])
            const d = daysBetween(g.today, due)
            const state = !born ? ['Expected', 'bg-[#F7F7F8] text-[#666670]']
              : allDone ? ['Complete', 'bg-[#E7F5EE] text-[#28795A]']
              : d < 0 ? [`Overdue by ${-d} days`, 'bg-red-50 text-red-600']
              : d <= 7 ? [d === 0 ? 'Due today' : `Due in ${d} days`, 'bg-blush text-rose']
              : ['Upcoming', 'bg-[#F7F7F8] text-[#666670]']
            return (
              <div key={visit.id} className="card flex flex-col gap-3 p-[22px]">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-[18px] font-semibold leading-[1.45] text-coal">{visit.label}</h3>
                    <p className="text-[11px] text-slate">{born ? 'Due' : 'Expected around'} {formatMedium(due)}</p>
                  </div>
                  <span className={`pill ${state[1]}`}>{state[0]}</span>
                </div>
                {visit.vaccines.map((v) => {
                  const on = data.vaccines[v.id]
                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={!born}
                      onClick={() => toggle(v.id)}
                      aria-pressed={!!on}
                      className={`flex items-center gap-2.5 rounded-[11px] p-2.5 text-left transition disabled:cursor-default ${on ? 'bg-petal' : 'bg-[#FAFAFA] enabled:hover:bg-petal/60'}`}
                    >
                      <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${on ? 'bg-rose text-white' : 'border border-[#C9C9CF] bg-white'}`}>
                        {on && <Check size={13} strokeWidth={3} />}
                      </span>
                      <span className="min-w-0 flex-1 leading-[1.45]">
                        <span className={`block text-[13px] font-semibold ${on ? 'text-[#A2A2AA] line-through' : 'text-coal'}`}>{v.name}</span>
                        <span className="block text-[11px] text-slate">Protects against {v.protects.toLowerCase()}</span>
                      </span>
                      {on && <span className="text-[10px] text-slate">Given {formatMedium(on)}</span>}
                    </button>
                  )
                })}
              </div>
            )
          })}
        </div>

        <div className="flex flex-col gap-5">
          {!born && (
            <form onSubmit={saveBirth} noValidate className="card flex flex-col gap-3 p-[22px]">
              <h3 className="font-serif text-[18px] font-semibold leading-[1.45] text-coal">Has your baby arrived?</h3>
              <p className="text-[12px] leading-[1.45] text-slate">Congratulations! Add the birth date and Natal Diary becomes your baby’s vaccine tracker.</p>
              <div>
                <label className="app-label">Birth date</label>
                <input type="date" max={today()} className="app-input" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div>
                <label className="app-label">Baby’s name (optional)</label>
                <input className="app-input" value={name} placeholder="Chiamaka" onChange={(e) => setName(e.target.value)} />
              </div>
              <FormError>{error}</FormError>
              <button type="submit" className="app-btn w-full"><Heart size={14} /> Start the tracker</button>
            </form>
          )}
          <div className="card flex flex-col gap-3 p-[22px]">
            <h3 className="font-serif text-[18px] font-semibold leading-[1.45] text-coal">Good to know</h3>
            {[
              'Vaccines are free at government health facilities. Bring the immunisation card to every visit.',
              'Mild fever or fussiness after vaccines is common and passes in a day or two.',
              'Return to the clinic if your baby has a high fever, fits, or cries for more than three hours.',
              'Missed a visit? Go as soon as you can — your baby does not restart the schedule.',
            ].map((t) => (
              <p key={t} className="flex gap-2.5 text-[12px] leading-[1.45] text-slate">
                <Sparkles size={14} className="mt-0.5 shrink-0 text-rose" /> {t}
              </p>
            ))}
          </div>
          {born && (
            <button type="button" onClick={() => { if (window.confirm('Remove the birth date? Vaccine records are kept.')) update((d) => ({ ...d, pregnancy: { ...d.pregnancy, birthDate: undefined } })) }} className="text-[11px] text-slate hover:text-rose">
              Entered the birth date by mistake?
            </button>
          )}
          <Disclaimer />
        </div>
      </section>
    </>
  )
}
