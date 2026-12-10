import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, ChevronDown, Phone, TriangleAlert, Trash2 } from 'lucide-react'
import { Disclaimer, Empty, FormError, Modal } from '../../components/ui'
import { PageHeader } from '../../components/shell'
import { symptomIcon } from '../../components/icons'
import { useUser, uid, type SymptomLog } from '../../lib/store'
import { usePregnancy } from '../../lib/hooks'
import { SYMPTOMS, symptomById, type SymptomCategory, type SymptomInfo } from '../../lib/content'
import { assessLog, type SafetyAlert } from '../../lib/safety'
import { formatRelative } from '../../lib/date'

const FILTERS: { label: string; cat?: SymptomCategory }[] = [
  { label: 'All' },
  { label: 'Body pain', cat: 'Body' },
  { label: 'Digestion', cat: 'Digestion' },
  { label: 'Sleep / mood', cat: 'Sleep' },
  { label: 'Skin', cat: 'Skin' },
  { label: 'Warning signs', cat: 'Warning sign' },
]

const SEVERITY = [
  { label: 'Mild', value: 3 },
  { label: 'Moderate', value: 6 },
  { label: 'Severe', value: 9 },
] as const

export function severityLabel(n: number) {
  if (n <= 3) return 'Mild'
  if (n <= 6) return 'Moderate'
  return 'Severe'
}

function SymptomCard({ s, onOpen }: { s: SymptomInfo; onOpen: () => void }) {
  const Icon = symptomIcon(s)
  const warn = !!s.redFlag
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`flex min-h-[200px] flex-col items-start gap-3 rounded-[20px] border p-5 text-left transition hover:shadow-sm ${warn ? 'border-[#FFC1C6] bg-[#FFF9F9]' : 'border-edge bg-white hover:border-rose/40'}`}
    >
      <span className="flex w-full items-center justify-between gap-2">
        <span className={`flex h-[42px] w-[42px] items-center justify-center rounded-[14px] ${warn ? 'bg-[#FFE9E9] text-[#C42A21]' : 'bg-[#FCE5EF] text-rose'}`}>
          <Icon size={20} strokeWidth={1.7} />
        </span>
        <span className={`pill px-[11px] ${warn ? 'bg-[#FFE8E9] text-[#C42A21]' : 'bg-[#F7F7F8] text-[#61616B]'}`}>{s.category}</span>
      </span>
      <span className={`font-semibold leading-[1.45] text-coal ${warn ? 'text-[15px]' : 'text-[16px]'}`}>{s.name}</span>
      <span className={`leading-[1.45] text-slate ${warn ? 'text-[12px]' : 'text-[13px]'}`}>{s.text}</span>
      <span className="mt-auto text-[12px] font-medium leading-[1.45] text-rose">View guidance&nbsp;&nbsp;›</span>
    </button>
  )
}

function LogRow({ l, first, onDelete }: { l: SymptomLog; first: boolean; onDelete?: () => void }) {
  const urgent = !!(l.symptomId && symptomById(l.symptomId)?.redFlag)
  return (
    <li className="group flex h-[52px] items-center gap-2.5 border-b border-edge last:border-0">
      <span className={`h-[9px] w-[9px] shrink-0 rounded-full ${first ? 'bg-rose' : 'bg-[#F489B6]'}`} />
      <span className="min-w-0 flex-1 leading-[1.45]">
        <span className="block truncate text-[13px] font-semibold text-coal">{l.name}</span>
        <span className="block truncate text-[11px] text-slate">{formatRelative(l.ts)}{l.note ? ` · ${l.note}` : ''}</span>
      </span>
      {onDelete && (
        <button type="button" aria-label={`Delete ${l.name}`} onClick={onDelete} className="text-slate opacity-0 transition hover:text-red-600 focus:opacity-100 group-hover:opacity-100">
          <Trash2 size={13} />
        </button>
      )}
      <span className={`pill px-[11px] ${urgent ? 'bg-red-50 text-red-700' : 'bg-[#F7F7F8] text-[#656570]'}`}>{urgent ? 'Urgent' : severityLabel(l.severity)}</span>
    </li>
  )
}

export default function Symptoms() {
  const { data, update } = useUser()
  const g = usePregnancy()
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState(0)

  const [symptomId, setSymptomId] = useState('back')
  const [custom, setCustom] = useState('')
  const [severity, setSeverity] = useState(6)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [alert, setAlert] = useState<SafetyAlert | null>(null)
  const [saved, setSaved] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const formRef = useRef<HTMLDivElement>(null)

  const detail = params.get('s') ? symptomById(params.get('s')!) : undefined
  const closeDetail = () => { params.delete('s'); setParams(params, { replace: true }) }

  useEffect(() => {
    if (params.get('log')) {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      params.delete('log')
      setParams(params, { replace: true })
    }
  }, [params, setParams])

  const list = useMemo(() => {
    const cat = FILTERS[filter].cat
    return SYMPTOMS.filter((s) => s.trimesters.includes(g.trimester) && (!cat || s.category === cat))
  }, [filter, g.trimester])

  function logThis(id: string) {
    setSymptomId(id)
    closeDetail()
    window.setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const info = symptomId !== 'other' ? symptomById(symptomId) : undefined
    const name = info?.name ?? custom.trim()
    if (!name) return setError('Choose a symptom, or describe how you feel.')
    const entry: SymptomLog = { id: uid(), symptomId: info?.id, name, severity, note: note.trim() || undefined, ts: Date.now() }
    const verdict = assessLog(entry, data.symptoms, g.week)
    update((d) => ({ ...d, symptoms: [entry, ...d.symptoms] }))
    setError('')
    setNote('')
    setCustom('')
    if (verdict.level !== 'none') setAlert(verdict)
    else { setSaved(true); window.setTimeout(() => setSaved(false), 2500) }
  }

  const remove = (id: string) => update((d) => ({ ...d, symptoms: d.symptoms.filter((s) => s.id !== id) }))
  const phone = data.profile.hospitalPhone?.replace(/[^\d+]/g, '') || '112'

  return (
    <>
      <PageHeader title="Symptoms" subtitle="Tap a card for guidance" search={{ placeholder: 'Search Symptoms', scope: 'symptoms' }} />

      <section className="mt-[18px] flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2.5">
          {FILTERS.map((f, i) => (
            <button
              key={f.label}
              type="button"
              aria-pressed={filter === i}
              onClick={() => setFilter(i)}
              className={`h-10 rounded-[22px] border border-edge px-[15px] text-[12px] font-medium transition ${filter === i ? 'bg-rose text-white' : 'bg-white text-[#50505A] hover:bg-petal'}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="grid items-start gap-5 xl:grid-cols-[714fr_398fr]">
          <div className="grid gap-3 sm:grid-cols-2">
            {list.length === 0
              ? <div className="sm:col-span-2"><Empty>No symptoms in this group for trimester {g.trimester}.</Empty></div>
              : list.map((s) => <SymptomCard key={s.id} s={s} onOpen={() => setParams({ s: s.id })} />)}
            <Disclaimer className="sm:col-span-2" />
          </div>

          <div className="flex flex-col gap-4" ref={formRef}>
            <form onSubmit={onSubmit} noValidate className="card flex flex-col gap-2.5 py-6 pl-6 pr-6 sm:pl-[30px]">
              <h3 className="font-serif text-[20px] font-semibold leading-[1.45] text-coal">Log how you feel</h3>

              <label className="text-[13px] font-medium leading-[1.45] text-[#484851]" htmlFor="symptom">Symptom</label>
              <div className="relative">
                <select id="symptom" value={symptomId} onChange={(e) => setSymptomId(e.target.value)} className="h-[47px] w-full appearance-none rounded-[14px] border border-edge bg-white px-[15px] text-[14px] text-coal outline-none focus:border-rose">
                  {SYMPTOMS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  <option value="other">Something else…</option>
                </select>
                <ChevronDown size={15} className="pointer-events-none absolute right-[15px] top-1/2 -translate-y-1/2 text-slate" />
              </div>
              {symptomId === 'other' && (
                <input className="h-[47px] rounded-[14px] border border-edge px-[15px] text-[14px] outline-none focus:border-rose" placeholder="Describe it in a few words" value={custom} onChange={(e) => setCustom(e.target.value)} />
              )}

              <p className="text-[13px] font-medium leading-[1.45] text-[#484851]">How strong is it?</p>
              <div className="grid grid-cols-3 gap-[9px]">
                {SEVERITY.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    aria-pressed={severity === s.value}
                    onClick={() => setSeverity(s.value)}
                    className={`h-[41px] rounded-[14px] border border-edge text-[12px] transition ${severity === s.value ? 'bg-rose font-semibold text-white' : 'bg-white font-medium text-[#50505B] hover:bg-petal'}`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <label className="text-[13px] font-medium leading-[1.45] text-[#484851]" htmlFor="note">Notes (optional)</label>
              <textarea id="note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Worse after standing at the market for long." className="h-[79px] resize-none rounded-[14px] border border-edge p-[15px] text-[14px] leading-[1.45] text-coal outline-none placeholder:text-[#A9A9B0] focus:border-rose" />

              <FormError>{error}</FormError>
              <button type="submit" className="mt-2 flex h-10 items-center justify-center gap-2 rounded-[14px] bg-rose text-[15px] font-semibold text-white transition hover:brightness-95">
                <Plus size={16} strokeWidth={2.2} /> {saved ? 'Saved to your journey' : 'Save to my journey'}
              </button>
            </form>

            <div className="card px-6 pt-6">
              <div className="mb-3 flex items-start justify-between">
                <h3 className="font-serif text-[18px] font-semibold leading-[1.45] text-coal">Recently logged</h3>
                <button type="button" onClick={() => setHistoryOpen(true)} className="card-link !text-rose">History&nbsp;&nbsp;›</button>
              </div>
              {data.symptoms.length === 0 ? (
                <div className="pb-6"><Empty>Nothing logged yet. How are you feeling today?</Empty></div>
              ) : (
                <ul>{data.symptoms.slice(0, 4).map((l, i) => <LogRow key={l.id} l={l} first={i === 0} />)}</ul>
              )}
            </div>
          </div>
        </div>
      </section>

      <Modal open={!!detail} title={detail?.name ?? ''} onClose={closeDetail}>
        {detail && (
          <div className="space-y-4">
            <p className="text-[13px] leading-relaxed text-slate">{detail.text}</p>
            <div className="rounded-[15px] bg-petal p-4">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-rose">What usually helps</p>
              <p className="text-[13px] leading-relaxed text-coal">{detail.care}</p>
            </div>
            <div className="rounded-[15px] border border-[#FFC1C6] bg-[#FFF9F9] p-4">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[#C42A21]">Call your clinic if</p>
              <p className="text-[13px] leading-relaxed text-[#7A1F1A]">{detail.callIf}</p>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => logThis(detail.id)} className="app-btn flex-1">Log this symptom</button>
              {detail.redFlag && <a href={`tel:${phone}`} className="app-btn-ghost !text-[#C42A21]"><Phone size={14} /> Call</a>}
            </div>
            <Disclaimer />
          </div>
        )}
      </Modal>

      <Modal open={!!alert} title={alert?.title ?? ''} onClose={() => setAlert(null)}>
        {alert && (
          <div className="space-y-4">
            <div className={`flex items-start gap-3 rounded-[15px] p-4 ${alert.level === 'urgent' ? 'bg-red-50 text-red-800' : 'bg-amber-50 text-amber-800'}`}>
              <TriangleAlert size={18} className="mt-0.5 shrink-0" />
              <p className="text-[13px] leading-relaxed">{alert.message}</p>
            </div>
            <p className="text-[12px] text-slate">Your entry has been saved — show it to your midwife or doctor.</p>
            <div className="flex gap-3">
              <a href={`tel:${phone}`} className={`app-btn flex-1 ${alert.level === 'urgent' ? '!bg-red-600' : ''}`}>
                <Phone size={14} /> {data.profile.hospitalPhone ? `Call ${data.profile.hospitalName || 'my hospital'}` : 'Call 112'}
              </a>
              <button type="button" onClick={() => setAlert(null)} className="app-btn-ghost">Close</button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={historyOpen} title="Symptom history" onClose={() => setHistoryOpen(false)}>
        {data.symptoms.length === 0
          ? <Empty>Nothing logged yet.</Empty>
          : <ul>{data.symptoms.map((l, i) => <LogRow key={l.id} l={l} first={i === 0} onDelete={() => remove(l.id)} />)}</ul>}
      </Modal>
    </>
  )
}
