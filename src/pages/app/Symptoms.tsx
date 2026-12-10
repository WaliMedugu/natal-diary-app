import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Card, Disclaimer, Empty, FormError, Modal } from '../../components/ui'
import { IconPulse, IconCheck, IconClock, IconChevronR, IconAlert, IconTrash, IconHand, IconPhone } from '../../components/icons'
import { useUser, uid, type Mood, type SymptomLog } from '../../lib/store'
import { usePregnancy } from '../../lib/hooks'
import { SYMPTOMS, symptomById, type SymptomInfo } from '../../lib/content'
import { assessLog, type SafetyAlert } from '../../lib/safety'
import { formatRelative, toISODate } from '../../lib/date'

const MOODS: Mood[] = ['Great', 'Okay', 'Tired', 'Unwell']
const TABS = ['Common now', 'Danger signs', 'All'] as const

function severityLabel(n: number) {
  if (n <= 3) return 'Mild'
  if (n <= 6) return 'Moderate'
  return 'Severe'
}

const LEVEL_TONE: Record<SymptomInfo['level'], string> = {
  Common: 'bg-blush text-brand-deep',
  Mild: 'bg-blush text-brand-deep',
  Watch: 'bg-amber-50 text-amber-700',
  Urgent: 'bg-red-50 text-red-700',
}

function KickCounter() {
  const { data, update } = useUser()
  const g = usePregnancy()
  const active = data.kicks.find((k) => !k.end)
  const [, tick] = useState(0)
  useEffect(() => {
    if (!active) return
    const id = window.setInterval(() => tick((n) => n + 1), 1000)
    return () => window.clearInterval(id)
  }, [active])

  const start = () => update((d) => ({ ...d, kicks: [{ id: uid(), start: Date.now(), count: 0 }, ...d.kicks] }))
  const kick = () => update((d) => ({ ...d, kicks: d.kicks.map((k) => (k.id === active?.id ? { ...k, count: k.count + 1 } : k)) }))
  const stop = () => update((d) => ({ ...d, kicks: d.kicks.map((k) => (k.id === active?.id ? { ...k, end: Date.now() } : k)) }))

  const elapsed = active ? Date.now() - active.start : 0
  const mins = Math.floor(elapsed / 60000)
  const secs = Math.floor((elapsed % 60000) / 1000)
  const overTwoHours = elapsed > 2 * 3_600_000
  const history = data.kicks.filter((k) => k.end).slice(0, 3)

  return (
    <Card title="Kick counter" right={<span className="chip">{g.week >= 28 ? 'Daily from 28 wks' : 'From 28 weeks'}</span>}>
      {active ? (
        <div className="text-center">
          <p className="text-[11px] text-muted">{mins}:{String(secs).padStart(2, '0')} elapsed · aim for 10 movements</p>
          <button type="button" onClick={kick} className="mx-auto my-4 flex h-28 w-28 flex-col items-center justify-center rounded-full bg-brand text-white shadow-soft transition active:scale-95">
            <span className="font-serif text-[34px] italic leading-none">{active.count}</span>
            <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-white/80">Tap each kick</span>
          </button>
          {active.count >= 10 && <p className="mb-3 rounded-xl bg-blush px-3 py-2 text-[11.5px] font-medium text-brand-deep">10 movements — lovely! You can stop counting.</p>}
          {overTwoHours && active.count < 10 && (
            <p className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-[11.5px] font-medium text-red-700">
              Fewer than 10 movements in 2 hours. Please contact your clinic or go to hospital now.
            </p>
          )}
          <button type="button" onClick={stop} className="btn-ghost w-full !py-2.5 text-xs">Finish session</button>
        </div>
      ) : (
        <>
          <p className="mb-4 text-[11.5px] leading-relaxed text-muted">
            Lie on your left side when baby is usually active and tap for every kick, roll or flutter.
          </p>
          <button type="button" onClick={start} className="btn-primary w-full !py-2.5 text-xs"><IconHand width={14} height={14} /> Start counting</button>
          {history.length > 0 && (
            <ul className="mt-4 space-y-2">
              {history.map((k) => {
                const m = Math.max(1, Math.round((k.end! - k.start) / 60000))
                return (
                  <li key={k.id} className="flex justify-between text-[11.5px]">
                    <span className="text-muted">{formatRelative(k.start)}</span>
                    <span className="font-semibold text-ink">{k.count} in {m} min</span>
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}
    </Card>
  )
}

export default function Symptoms() {
  const { data, update } = useUser()
  const g = usePregnancy()
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState(0)

  const [symptomId, setSymptomId] = useState('')
  const [custom, setCustom] = useState('')
  const [mood, setMood] = useState<Mood>('Okay')
  const [severity, setSeverity] = useState(3)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [alert, setAlert] = useState<SafetyAlert | null>(null)
  const [saved, setSaved] = useState(false)
  const formRef = useRef<HTMLDivElement>(null)

  const detail = params.get('s') ? symptomById(params.get('s')!) : undefined
  const closeDetail = () => { params.delete('s'); setParams(params, { replace: true }) }

  const list = useMemo(() => {
    if (tab === 0) return SYMPTOMS.filter((s) => !s.redFlag && s.trimesters.includes(g.trimester))
    if (tab === 1) return SYMPTOMS.filter((s) => s.redFlag && s.trimesters.includes(g.trimester))
    return SYMPTOMS
  }, [tab, g.trimester])

  function rate(id: string) {
    setSymptomId(id)
    closeDetail()
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const info = symptomId && symptomId !== 'other' ? symptomById(symptomId) : undefined
    const name = info?.name ?? custom.trim()
    if (!name) return setError('Choose a symptom, or describe how you feel.')
    const entry: SymptomLog = { id: uid(), symptomId: info?.id, name, mood, severity, note: note.trim() || undefined, ts: Date.now() }
    const verdict = assessLog(entry, data.symptoms, g.week)
    update((d) => ({ ...d, symptoms: [entry, ...d.symptoms] }))
    setError('')
    setNote('')
    setCustom('')
    setSymptomId('')
    setSeverity(3)
    if (verdict.level !== 'none') setAlert(verdict)
    else { setSaved(true); window.setTimeout(() => setSaved(false), 2500) }
  }

  const remove = (id: string) => update((d) => ({ ...d, symptoms: d.symptoms.filter((s) => s.id !== id) }))
  const hospitalPhone = data.profile.hospitalPhone?.replace(/[^\d+]/g, '') || '112'
  const todayCount = data.symptoms.filter((s) => toISODate(new Date(s.ts)) === g.today).length

  return (
    <div className="grid gap-5 xl:grid-cols-3">
      <div className="xl:col-span-2">
        <div className="mb-5 flex flex-wrap gap-2">
          {TABS.map((t, i) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(i)}
              aria-pressed={tab === i}
              className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
                tab === i ? 'bg-brand text-white' : 'border border-blush bg-white text-muted'
              } ${i === 1 && tab !== 1 ? '!text-red-600' : ''}`}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === 1 && (
          <p className="mb-4 flex items-start gap-2 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-[12px] leading-relaxed text-red-700">
            <IconAlert width={16} height={16} className="mt-0.5 shrink-0" />
            If you have any of these, do not wait for your next appointment. Call your clinic or go to hospital today.
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((s) => (
            <div key={s.id} className={`card flex flex-col p-4 ${s.redFlag ? '!border-red-100' : ''}`}>
              <div className="mb-3 flex items-start justify-between">
                <span className={`flex h-9 w-9 items-center justify-center rounded-full ${s.redFlag ? 'bg-red-50 text-red-600' : 'bg-blush text-brand'}`}>
                  {s.redFlag ? <IconAlert width={16} height={16} /> : <IconPulse width={16} height={16} />}
                </span>
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${LEVEL_TONE[s.level]}`}>{s.level}</span>
              </div>
              <button type="button" onClick={() => setParams({ s: s.id })} className="text-left">
                <p className="mb-1 text-[13px] font-semibold text-ink hover:text-brand">{s.name}</p>
                <p className="mb-3 text-[11px] leading-relaxed text-muted">{s.text}</p>
              </button>
              <div className="mt-auto flex items-center justify-between">
                <button type="button" onClick={() => rate(s.id)} className="flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline">
                  Rate symptom <IconChevronR width={12} height={12} />
                </button>
                <button type="button" onClick={() => setParams({ s: s.id })} className="text-[11px] font-medium text-muted hover:text-brand">
                  What helps?
                </button>
              </div>
            </div>
          ))}
        </div>
        <Disclaimer className="mt-5" />
      </div>

      <div className="space-y-5" ref={formRef}>
        <Card title="Log how you feel" right={todayCount ? <span className="chip">{todayCount} today</span> : undefined}>
          <form onSubmit={onSubmit} noValidate>
            <label className="label" htmlFor="symptom">Symptom</label>
            <select id="symptom" className="input mb-3" value={symptomId} onChange={(e) => setSymptomId(e.target.value)}>
              <option value="">Choose a symptom…</option>
              {SYMPTOMS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              <option value="other">Something else…</option>
            </select>
            {symptomId === 'other' && (
              <input className="input mb-3" placeholder="Describe it in a few words" value={custom} onChange={(e) => setCustom(e.target.value)} />
            )}

            <p className="label">Overall mood</p>
            <div className="mb-5 grid grid-cols-4 gap-2">
              {MOODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={mood === m}
                  onClick={() => setMood(m)}
                  className={`rounded-xl border py-2.5 text-[11px] font-medium transition ${
                    mood === m ? 'border-brand bg-blush text-brand-deep' : 'border-blush text-muted'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <p className="label">Severity · {severity}/10 ({severityLabel(severity)})</p>
            <input type="range" min={1} max={10} value={severity} onChange={(e) => setSeverity(Number(e.target.value))} aria-label="Severity" className="mb-1 w-full accent-[#D6226C]" />
            <div className="mb-5 flex justify-between text-[10px] text-muted">
              <span>Mild</span><span>Moderate</span><span>Severe</span>
            </div>

            <label className="label" htmlFor="note">A short note (optional)</label>
            <textarea id="note" rows={3} className="input mb-4 resize-none" placeholder="Anything you'd like to remember about today…" value={note} onChange={(e) => setNote(e.target.value)} />
            <FormError>{error}</FormError>
            <button type="submit" className="btn-primary mt-1 w-full">
              <IconCheck width={15} height={15} /> {saved ? 'Saved to your diary' : 'Log entry'}
            </button>
          </form>
        </Card>

        <KickCounter />

        <Card title="Recently logged">
          {data.symptoms.length === 0 ? (
            <Empty>Nothing logged yet. How are you feeling today?</Empty>
          ) : (
            <ul className="space-y-3">
              {data.symptoms.slice(0, 8).map((l) => (
                <li key={l.id} className="group flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <IconClock width={14} height={14} className="shrink-0 text-muted" />
                    <div className="min-w-0 leading-tight">
                      <p className="truncate text-[12.5px] font-semibold text-ink">{l.name}</p>
                      <p className="truncate text-[10.5px] text-muted">{formatRelative(l.ts)} · {l.mood}{l.note ? ` · ${l.note}` : ''}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {(() => {
                      const urgent = !!(l.symptomId && symptomById(l.symptomId)?.redFlag)
                      return (
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${urgent || l.severity >= 7 ? 'bg-red-50 text-red-700' : 'bg-blush text-brand-deep'}`}>
                          {urgent ? 'Urgent' : severityLabel(l.severity)}
                        </span>
                      )
                    })()}
                    <button type="button" aria-label={`Delete ${l.name} entry`} onClick={() => remove(l.id)} className="text-muted opacity-0 transition hover:text-red-600 focus:opacity-100 group-hover:opacity-100">
                      <IconTrash width={13} height={13} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Modal open={!!detail} title={detail?.name ?? ''} onClose={closeDetail}>
        {detail && (
          <div className="space-y-4">
            <p className="text-[13px] leading-relaxed text-muted">{detail.text}</p>
            <div className="rounded-2xl bg-blush p-4">
              <p className="label !text-brand-deep">What usually helps</p>
              <p className="text-[12.5px] leading-relaxed text-ink">{detail.care}</p>
            </div>
            <div className="rounded-2xl border border-red-100 bg-red-50 p-4">
              <p className="label !text-red-700">Call your clinic if</p>
              <p className="text-[12.5px] leading-relaxed text-red-800">{detail.callIf}</p>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => rate(detail.id)} className="btn-primary flex-1">Log this symptom</button>
              {detail.redFlag && <a href={`tel:${hospitalPhone}`} className="btn-ghost !border-red-200 !text-red-700"><IconPhone width={14} height={14} /> Call</a>}
            </div>
            <Disclaimer />
          </div>
        )}
      </Modal>

      <Modal open={!!alert} title={alert?.title ?? ''} onClose={() => setAlert(null)}>
        {alert && (
          <div className="space-y-4">
            <div className={`flex items-start gap-3 rounded-2xl p-4 ${alert.level === 'urgent' ? 'bg-red-50 text-red-800' : 'bg-amber-50 text-amber-800'}`}>
              <IconAlert width={18} height={18} className="mt-0.5 shrink-0" />
              <p className="text-[13px] leading-relaxed">{alert.message}</p>
            </div>
            <p className="text-[12px] text-muted">Your entry has been saved to your diary — show it to your midwife or doctor.</p>
            <div className="flex gap-3">
              <a href={`tel:${hospitalPhone}`} className={`btn-primary flex-1 ${alert.level === 'urgent' ? '!bg-red-600 hover:!bg-red-700' : ''}`}>
                <IconPhone width={14} height={14} /> {data.profile.hospitalPhone ? `Call ${data.profile.hospitalName || 'my clinic'}` : 'Call 112'}
              </a>
              <button type="button" onClick={() => setAlert(null)} className="btn-ghost">Close</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
