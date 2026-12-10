import { useRef, useState, type FormEvent } from 'react'
import { Plus, Clock3, MapPin, UserRound, ChevronLeft, ChevronRight, Sparkles, Check, X, Bell } from 'lucide-react'
import { Empty, FormError, Modal } from '../../components/ui'
import { PageHeader } from '../../components/shell'
import { useUser, uid, recommendedAppointments, type Appointment, type AppointmentStatus } from '../../lib/store'
import { pastAppointments, upcomingAppointments, usePregnancy } from '../../lib/hooks'
import { badge, daysBetween, formatLong, formatMedium, formatTime, fromISODate, monthGrid, monthName, relativeDay, weekdayName } from '../../lib/date'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const TYPES = ['ANC visit', 'Lab test', 'Ultrasound', 'Immunisation', 'Other']

/** Guess the visit type from what the mother typed. */
function inferType(title: string): string {
  const t = title.toLowerCase()
  if (/scan|ultrasound|sono/.test(t)) return 'Ultrasound'
  if (/test|lab|blood|glucose|urine/.test(t)) return 'Lab test'
  if (/vaccin|booster|td\b|tetanus|immun|jab/.test(t)) return 'Immunisation'
  if (/anc|antenatal|check|booking|midwife|doctor/.test(t)) return 'ANC visit'
  return 'Other'
}

function StatusPill({ a, today }: { a: Appointment; today: string }) {
  const d = daysBetween(today, a.date)
  if (a.status === 'Completed') return <span className="pill bg-[#E7F5EE] text-[#28795A]">Completed</span>
  if (a.status === 'Missed') return <span className="pill bg-red-50 text-red-600">Missed</span>
  if (d >= 0 && d <= 7) return <span className="pill bg-blush text-rose">{relativeDay(d)}</span>
  if (a.status === 'Confirmed') return <span className="pill bg-[#E7F5EE] text-[#28795A]">Confirmed</span>
  if (a.reminder) return <span className="pill bg-[#F7F7F8] text-[#666670]">Reminder set</span>
  return <span className="pill bg-amber-50 text-amber-700">Pending</span>
}

function AppointmentRow({ a, highlight, today, onOpen }: { a: Appointment; highlight: boolean; today: string; onOpen: () => void }) {
  const b = badge(a.date)
  const wd = weekdayName(fromISODate(a.date).getDay(), true)
  return (
    <div className={`flex min-h-[99px] items-center gap-5 rounded-[20px] bg-white p-5 ${highlight ? 'border-[0.5px] border-rose' : 'border border-edge'}`}>
      <span className={`flex h-[70px] w-[62px] shrink-0 flex-col items-center justify-center rounded-xl px-[3px] ${highlight ? 'bg-rose text-white' : 'bg-blush'}`}>
        <span className={`text-[10px] font-semibold uppercase leading-[1.45] ${highlight ? '' : 'text-rose'}`}>{b.mon}</span>
        <span className={`font-serif text-[27px] font-semibold leading-[1.45] ${highlight ? '' : 'text-[#BC155A]'}`}>{b.day}</span>
        <span className={`text-[10px] leading-[1.45] ${highlight ? '' : 'text-rose'}`}>{wd}</span>
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-[7px]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[15px] font-semibold leading-[1.45] text-coal">{a.title}</span>
          {a.type && <span className="pill bg-[#F7F7F8] text-[#60616B]">{a.type}</span>}
        </div>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] leading-[1.45] text-slate">
          <span className="flex items-center gap-1.5"><Clock3 size={11} /> {formatTime(a.time)}{a.notes && a.notes.length < 14 ? ` · ${a.notes.toLowerCase()}` : ''}</span>
          {a.location && <span className="flex items-center gap-1.5"><MapPin size={11} /> {a.location}</span>}
          {a.who && <span className="flex items-center gap-1.5"><UserRound size={11} /> {a.who}</span>}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span className="hidden sm:inline"><StatusPill a={a} today={today} /></span>
        <button type="button" aria-label={`Open ${a.title}`} onClick={onOpen} className="flex h-[39px] w-9 items-center justify-center rounded-xl border border-edge bg-white text-coal transition hover:bg-petal">
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  )
}

type Draft = { title: string; date: string; time: string; note: string }

export default function Appointments() {
  const { data, update } = useUser()
  const g = usePregnancy()
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming')
  const [selected, setSelected] = useState<string | null>(null)
  const now = fromISODate(g.today)
  const [view, setView] = useState({ y: now.getFullYear(), m: now.getMonth() })
  const [draft, setDraft] = useState<Draft>({ title: '', date: '', time: '09:00', note: '' })
  const [error, setError] = useState('')
  const [flash, setFlash] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const titleRef = useRef<HTMLInputElement>(null)

  const upcoming = upcomingAppointments(data, g.today)
  const past = pastAppointments(data, g.today)
  let rows = tab === 'upcoming' ? upcoming : past
  if (selected) rows = data.appointments.filter((a) => a.date === selected).sort((a, b) => (a.time ?? '').localeCompare(b.time ?? ''))
  const next = upcoming[0]
  const recommended = recommendedAppointments(data.pregnancy.edd, data.profile.hospitalName)
  const hasAnc = upcoming.some((a) => a.type === 'ANC visit')
  const open = data.appointments.find((a) => a.id === openId)

  const byDate = new Map<string, Appointment[]>()
  for (const a of data.appointments) if (a.status !== 'Missed') byDate.set(a.date, [...(byDate.get(a.date) ?? []), a])

  function focusForm(date?: string) {
    setDraft((d) => ({ ...d, date: date ?? selected ?? d.date }))
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    window.setTimeout(() => titleRef.current?.focus(), 300)
  }

  function save(e: FormEvent) {
    e.preventDefault()
    if (!draft.title.trim()) return setError('What is the appointment for?')
    if (!draft.date) return setError('Pick a date.')
    const appt: Appointment = {
      id: uid(),
      title: draft.title.trim(),
      date: draft.date,
      time: draft.time || undefined,
      notes: draft.note.trim() || undefined,
      location: data.profile.hospitalName,
      type: inferType(draft.title),
      reminder: data.settings.reminders.appointments ? '1 day before' : undefined,
      status: 'Confirmed',
    }
    update((d) => ({ ...d, appointments: [...d.appointments, appt] }))
    setDraft({ title: '', date: '', time: '09:00', note: '' })
    setError('')
    const d = fromISODate(appt.date)
    setView({ y: d.getFullYear(), m: d.getMonth() })
    setFlash(`Added “${appt.title}” on ${formatLong(appt.date)}.`)
    window.setTimeout(() => setFlash(''), 3000)
  }

  const patch = (id: string, p: Partial<Appointment>) =>
    update((d) => ({ ...d, appointments: d.appointments.map((a) => (a.id === id ? { ...a, ...p } : a)) }))
  const remove = (id: string) => { update((d) => ({ ...d, appointments: d.appointments.filter((a) => a.id !== id) })); setOpenId(null) }

  const shiftMonth = (n: number) => setView(({ y, m }) => {
    const d = new Date(y, m + n, 1)
    return { y: d.getFullYear(), m: d.getMonth() }
  })

  return (
    <>
      <PageHeader title="Appointments" subtitle="Your antenatal visits, tests and reminders" />

      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex h-11 gap-[3px] rounded-[14px] border border-edge bg-white p-[5px]">
            {(['upcoming', 'past'] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={!selected && tab === t}
                onClick={() => { setTab(t); setSelected(null) }}
                className={`h-[34px] w-[120px] rounded-xl text-[13px] font-semibold transition sm:w-[140px] ${!selected && tab === t ? 'bg-rose text-white' : 'bg-white text-[#555560] hover:bg-petal'}`}
              >
                {t === 'upcoming' ? `Upcoming (${upcoming.length})` : `Past (${past.length})`}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => focusForm()} className="app-btn w-[210px]"><Plus size={15} strokeWidth={2.2} /> New appointment</button>
        </div>

        {flash && <p role="status" className="rounded-[14px] bg-blush px-4 py-2.5 text-[12px] font-medium text-rose">{flash}</p>}

        <div className="grid items-start gap-[22px] xl:grid-cols-[700fr_410fr]">
          <div className="flex flex-col gap-[15px]">
            {selected && (
              <p className="flex items-center gap-2 text-[12px] text-slate">
                Showing {formatLong(selected)}
                <button type="button" onClick={() => setSelected(null)} className="font-semibold text-rose">Clear</button>
              </p>
            )}
            {rows.length === 0 ? (
              <Empty>
                {selected ? 'Nothing on this day. ' : tab === 'upcoming' ? 'No upcoming visits. ' : 'No past visits yet. '}
                <button type="button" className="font-semibold text-rose" onClick={() => focusForm()}>Add one</button>
              </Empty>
            ) : rows.map((a) => (
              <AppointmentRow key={a.id} a={a} today={g.today} highlight={!selected && tab === 'upcoming' && a.id === next?.id} onOpen={() => setOpenId(a.id)} />
            ))}

            {tab === 'upcoming' && !selected && (
              <div className="flex items-center gap-[15px] rounded-[20px] border border-edge bg-[#FFF1F7] p-5">
                <Sparkles size={24} className="shrink-0 text-rose" strokeWidth={1.6} />
                <div className="flex flex-col gap-0.5">
                  <p className="text-[14px] font-semibold leading-[1.45] text-coal">Bring to your next ANC visit</p>
                  <p className="max-w-[420px] text-[12px] leading-[1.45] text-slate">
                    Antenatal card, previous scan reports, list of symptoms logged this month, and your iron tablets.
                  </p>
                </div>
              </div>
            )}

            {!hasAnc && recommended.length > 0 && (
              <div className="flex flex-wrap items-center gap-4 rounded-[20px] border border-edge bg-white p-5">
                <p className="min-w-[220px] flex-1 text-[12px] leading-[1.45] text-slate">
                  <span className="font-semibold text-coal">WHO recommends at least 8 antenatal contacts.</span> Add the {recommended.length} still ahead of you.
                </p>
                <button type="button" onClick={() => update((d) => ({ ...d, appointments: [...d.appointments, ...recommended] }))} className="app-btn-ghost !h-9">Add them</button>
              </div>
            )}

            <div className="card flex flex-col gap-[9px] p-[22px]">
              <h3 className="font-serif text-[18px] font-semibold leading-[1.45] text-coal">Past visits</h3>
              {past.length === 0 ? <Empty>Your completed visits will appear here.</Empty> : past.slice(0, 3).map((a) => (
                <button key={a.id} type="button" onClick={() => setOpenId(a.id)} className="flex min-h-[45px] items-center justify-between border-b border-edge pb-1 text-left last:border-0">
                  <span className="leading-[1.45]">
                    <span className="block text-[13px] font-medium text-coal">{a.title}</span>
                    <span className="block text-[11px] text-slate">{formatMedium(a.date)}{a.location ? ` · ${a.location.split(',')[0]}` : ''}</span>
                  </span>
                  {a.status === 'Missed' ? <X size={17} className="text-red-500" /> : a.status === 'Completed' ? <Check size={18} className="text-[#28795A]" /> : <span className="pill bg-amber-50 text-amber-700">Did it happen?</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-[30px]">
            <div className="card flex flex-col gap-3 p-[22px]">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-[18px] font-semibold leading-[1.45] text-coal">{monthName(view.m)} {view.y}</h3>
                <div className="flex gap-1.5">
                  <button type="button" aria-label="Previous month" onClick={() => shiftMonth(-1)} className="flex h-[31px] w-8 items-center justify-center rounded-[11px] border border-edge text-coal hover:bg-petal"><ChevronLeft size={15} /></button>
                  <button type="button" aria-label="Next month" onClick={() => shiftMonth(1)} className="flex h-[31px] w-8 items-center justify-center rounded-[11px] border border-edge text-coal hover:bg-petal"><ChevronRight size={15} /></button>
                </div>
              </div>
              <div className="grid grid-cols-7 text-center text-[11px] font-semibold leading-[22px] text-[#60616B]">
                {WEEKDAYS.map((d) => <span key={d}>{d}</span>)}
              </div>
              <div className="grid grid-cols-7 gap-y-1">
                {monthGrid(view.y, view.m).map((iso, i) => {
                  if (!iso) return <span key={i} className="h-[37px]" />
                  const appts = byDate.get(iso) ?? []
                  const isToday = iso === g.today
                  const isNext = iso === next?.date
                  const isSel = iso === selected
                  const isDue = iso === data.pregnancy.edd
                  return (
                    <button
                      key={iso}
                      type="button"
                      title={isDue ? 'Your due date' : appts.map((a) => a.title).join(', ') || formatLong(iso)}
                      onClick={() => { setSelected(isSel ? null : iso); setDraft((d) => ({ ...d, date: iso })) }}
                      className="relative mx-auto flex h-[37px] w-[37px] items-center justify-center"
                    >
                      <span className={`flex h-[37px] w-[37px] items-center justify-center rounded-[10px] text-[13px] font-medium transition ${
                        isToday ? 'bg-[#202020] text-white' : isNext ? 'bg-rose text-white' : 'text-[#454650] hover:bg-petal'
                      } ${isSel ? 'ring-2 ring-rose ring-offset-1' : ''} ${isDue && !isToday && !isNext ? 'ring-1 ring-rose' : ''}`}>
                        {fromISODate(iso).getDate()}
                      </span>
                      {appts.length > 0 && !isNext && (
                        <span className={`absolute -bottom-0.5 h-1 w-1 rounded-full ${appts.some((a) => a.type === 'ANC visit') ? 'bg-rose' : 'bg-[#F489B6]'}`} />
                      )}
                    </button>
                  )
                })}
              </div>
              <div className="flex flex-wrap gap-4 border-t border-edge pt-3 text-[11px] text-slate">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-rose" /> ANC visit</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#F489B6]" /> Test / scan</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#202020]" /> Today</span>
              </div>
            </div>

            <form ref={formRef} onSubmit={save} noValidate className="card flex flex-col gap-3 p-[22px]">
              <h3 className="font-serif text-[18px] font-semibold leading-[1.45] text-coal">New Appointment</h3>
              <div>
                <label className="app-label" htmlFor="what">What’s it for?</label>
                <input id="what" ref={titleRef} className="app-input" placeholder="e.g. ANC visit, scan, lab test" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="app-label" htmlFor="date">Date</label>
                  <input id="date" type="date" className="app-input !text-[13px]" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
                </div>
                <div>
                  <label className="app-label" htmlFor="time">Time</label>
                  <input id="time" type="time" className="app-input !text-[13px]" value={draft.time} onChange={(e) => setDraft({ ...draft, time: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="app-label" htmlFor="note">Note</label>
                <input id="note" className="app-input" placeholder="What would you like to bring to this visit" value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} />
              </div>
              <FormError>{error}</FormError>
              <button type="submit" className="app-btn w-full"><Plus size={15} strokeWidth={2.2} /> Add to schedule</button>
            </form>
          </div>
        </div>
      </section>

      <Modal open={!!open} title={open?.title ?? ''} onClose={() => setOpenId(null)}>
        {open && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="app-label">Title</label>
                <input className="app-input" value={open.title} onChange={(e) => patch(open.id, { title: e.target.value })} />
              </div>
              <div>
                <label className="app-label">Date</label>
                <input type="date" className="app-input" value={open.date} onChange={(e) => e.target.value && patch(open.id, { date: e.target.value, remindedAt: undefined })} />
              </div>
              <div>
                <label className="app-label">Time</label>
                <input type="time" className="app-input" value={open.time ?? ''} onChange={(e) => patch(open.id, { time: e.target.value || undefined, remindedAt: undefined })} />
              </div>
              <div>
                <label className="app-label">Where</label>
                <input className="app-input" value={open.location ?? ''} onChange={(e) => patch(open.id, { location: e.target.value || undefined })} />
              </div>
              <div>
                <label className="app-label">With</label>
                <input className="app-input" value={open.who ?? ''} placeholder="Doctor, midwife…" onChange={(e) => patch(open.id, { who: e.target.value || undefined })} />
              </div>
              <div>
                <label className="app-label">Type</label>
                <select className="app-input" value={open.type ?? 'Other'} onChange={(e) => patch(open.id, { type: e.target.value })}>
                  {TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="app-label">Status</label>
                <select className="app-input" value={open.status} onChange={(e) => patch(open.id, { status: e.target.value as AppointmentStatus })}>
                  {['Confirmed', 'Pending', 'Completed', 'Missed'].map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="app-label">Notes</label>
                <textarea rows={2} className="app-input !h-auto resize-none py-2.5" value={open.notes ?? ''} onChange={(e) => patch(open.id, { notes: e.target.value || undefined })} />
              </div>
            </div>
            <label className="flex items-center gap-2 text-[12px] text-slate">
              <input type="checkbox" checked={!!open.reminder} onChange={(e) => patch(open.id, { reminder: e.target.checked ? '1 day before' : undefined, remindedAt: undefined })} className="accent-[#E71B70]" />
              <Bell size={12} /> Remind me 1 day before
            </label>
            <div className="flex flex-wrap gap-2">
              {open.status !== 'Completed' && <button type="button" onClick={() => { patch(open.id, { status: 'Completed' }); setOpenId(null) }} className="app-btn">Mark completed</button>}
              {open.status !== 'Missed' && <button type="button" onClick={() => { patch(open.id, { status: 'Missed' }); setOpenId(null) }} className="app-btn-ghost">Mark missed</button>}
              <button type="button" onClick={() => { if (window.confirm(`Delete “${open.title}”?`)) remove(open.id) }} className="app-btn-ghost !text-red-600">Delete</button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
