import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Card, Empty, FormError, StatusPill } from '../../components/ui'
import { IconDots, IconPlus, IconMapPin, IconClock, IconChevronL, IconChevronR, IconBell, IconSparkles } from '../../components/icons'
import { useUser, uid, recommendedAppointments, type Appointment, type AppointmentStatus } from '../../lib/store'
import { pastAppointments, upcomingAppointments, usePregnancy } from '../../lib/hooks'
import { badge, formatLong, formatTime, fromISODate, monthGrid, monthName } from '../../lib/date'

const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

type Draft = Omit<Appointment, 'id' | 'status'> & { status: AppointmentStatus }
const blank = (date: string): Draft => ({ title: '', date, time: '09:00', location: '', who: '', notes: '', status: 'Confirmed' })

function RowMenu({ a, onEdit }: { a: Appointment; onEdit: () => void }) {
  const { update } = useUser()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  const setStatus = (status: AppointmentStatus) => {
    update((d) => ({ ...d, appointments: d.appointments.map((x) => (x.id === a.id ? { ...x, status } : x)) }))
    setOpen(false)
  }
  const remove = () => {
    if (!window.confirm(`Delete “${a.title}”?`)) return
    update((d) => ({ ...d, appointments: d.appointments.filter((x) => x.id !== a.id) }))
  }

  const item = 'block w-full px-4 py-2 text-left text-[12px] text-ink hover:bg-blush/60'
  return (
    <div className="relative" ref={ref}>
      <button type="button" aria-label={`Options for ${a.title}`} aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-blush hover:text-brand">
        <IconDots width={16} height={16} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-30 mt-1 w-44 overflow-hidden rounded-xl border border-blush bg-white py-1 shadow-soft">
          <button type="button" className={item} onClick={() => { setOpen(false); onEdit() }}>Edit</button>
          {a.status === 'Pending' && <button type="button" className={item} onClick={() => setStatus('Confirmed')}>Mark confirmed</button>}
          {a.status !== 'Completed' && <button type="button" className={item} onClick={() => setStatus('Completed')}>Mark completed</button>}
          {a.status !== 'Missed' && <button type="button" className={item} onClick={() => setStatus('Missed')}>Mark missed</button>}
          {(a.status === 'Completed' || a.status === 'Missed') && <button type="button" className={item} onClick={() => setStatus('Confirmed')}>Move back to upcoming</button>}
          <button type="button" className={`${item} !text-red-600`} onClick={remove}>Delete</button>
        </div>
      )}
    </div>
  )
}

export default function Appointments() {
  const { data, update } = useUser()
  const g = usePregnancy()
  const [tab, setTab] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const now = fromISODate(g.today)
  const [view, setView] = useState({ y: now.getFullYear(), m: now.getMonth() })
  const [draft, setDraft] = useState<Draft>(blank(g.today))
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [flash, setFlash] = useState('')
  const formRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLInputElement>(null)
  const [perm, setPerm] = useState(typeof Notification === 'undefined' ? 'unsupported' : Notification.permission)

  const upcoming = upcomingAppointments(data, g.today)
  const past = pastAppointments(data, g.today)
  let rows = tab === 0 ? upcoming : past
  if (selected) rows = data.appointments.filter((a) => a.date === selected).sort((a, b) => (a.time ?? '').localeCompare(b.time ?? ''))
  const datesWithAppts = new Set(data.appointments.filter((a) => a.status !== 'Missed').map((a) => a.date))
  const recommended = recommendedAppointments(data.pregnancy.edd, data.profile.hospitalName)
  const hasAnc = data.appointments.some((a) => /antenatal contact/i.test(a.title))

  function focusForm(date?: string) {
    setEditingId(null)
    setDraft(blank(date ?? selected ?? g.today))
    setError('')
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    window.setTimeout(() => titleRef.current?.focus(), 300)
  }

  function edit(a: Appointment) {
    setEditingId(a.id)
    setDraft({ title: a.title, date: a.date, time: a.time ?? '', location: a.location ?? '', who: a.who ?? '', notes: a.notes ?? '', status: a.status })
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function save(e: FormEvent) {
    e.preventDefault()
    if (!draft.title.trim()) return setError('Give your appointment a title.')
    if (!draft.date) return setError('Pick a date.')
    const clean = { ...draft, title: draft.title.trim(), location: draft.location?.trim() || undefined, who: draft.who?.trim() || undefined, notes: draft.notes?.trim() || undefined, time: draft.time || undefined }
    if (editingId) {
      update((d) => ({ ...d, appointments: d.appointments.map((a) => (a.id === editingId ? { ...a, ...clean, remindedAt: a.date === clean.date && a.time === clean.time ? a.remindedAt : undefined } : a)) }))
      setFlash('Appointment updated.')
    } else {
      update((d) => ({ ...d, appointments: [...d.appointments, { id: uid(), ...clean }] }))
      setFlash('Appointment scheduled.')
    }
    setEditingId(null)
    setDraft(blank(selected ?? g.today))
    setError('')
    const d = fromISODate(clean.date)
    setView({ y: d.getFullYear(), m: d.getMonth() })
    window.setTimeout(() => setFlash(''), 2500)
  }

  function addRecommended() {
    update((d) => ({ ...d, appointments: [...d.appointments, ...recommended] }))
    setFlash(`${recommended.length} recommended visits added as Pending.`)
    window.setTimeout(() => setFlash(''), 3000)
  }

  async function enableNotifications() {
    if (typeof Notification === 'undefined') return
    setPerm(await Notification.requestPermission())
  }

  const shiftMonth = (n: number) => setView(({ y, m }) => {
    const d = new Date(y, m + n, 1)
    return { y: d.getFullYear(), m: d.getMonth() }
  })

  const field = (k: keyof Draft) => ({
    value: (draft[k] as string) ?? '',
    onChange: (e: { target: { value: string } }) => setDraft((d) => ({ ...d, [k]: e.target.value })),
  })

  return (
    <div className="grid gap-5 xl:grid-cols-3">
      <div className="xl:col-span-2">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            {['Upcoming', 'Past'].map((t, i) => (
              <button
                key={t}
                type="button"
                aria-pressed={!selected && tab === i}
                onClick={() => { setTab(i); setSelected(null) }}
                className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
                  !selected && tab === i ? 'bg-brand text-white' : 'border border-blush bg-white text-muted'
                }`}
              >
                {t} <span className="opacity-70">({i === 0 ? upcoming.length : past.length})</span>
              </button>
            ))}
          </div>
          {selected && (
            <span className="chip">
              {formatLong(selected)}
              <button type="button" aria-label="Clear date filter" onClick={() => setSelected(null)} className="ml-2 text-brand">×</button>
            </span>
          )}
        </div>

        {flash && <p role="status" className="mb-4 rounded-xl bg-blush px-4 py-2.5 text-[12px] font-medium text-brand-deep">{flash}</p>}

        {rows.length === 0 ? (
          <div className="card">
            <Empty>
              {selected ? 'Nothing on this day. ' : tab === 0 ? 'No upcoming visits. ' : 'No past visits yet. '}
              <button type="button" className="font-semibold text-brand" onClick={() => focusForm()}>Schedule one</button>
            </Empty>
          </div>
        ) : (
          <div className="card divide-y divide-blush !p-0">
            {rows.map((a) => {
              const b = badge(a.date)
              const done = a.status === 'Completed' || a.status === 'Missed'
              return (
                <div key={a.id} className="flex items-center gap-4 p-4">
                  <span className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl ${done ? 'bg-blush text-brand-deep' : 'bg-brand text-white'}`}>
                    <span className="text-[16px] font-bold leading-none">{b.day}</span>
                    <span className="text-[8px] uppercase opacity-80">{b.mon}</span>
                  </span>
                  <div className="min-w-0 flex-1 leading-tight">
                    <p className="truncate text-[13.5px] font-semibold text-ink">{a.title}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[11px] text-muted">
                      {a.who && <span>{a.who}</span>}
                      {a.location && <span className="flex items-center gap-1"><IconMapPin width={11} height={11} /> {a.location}</span>}
                      <span className="flex items-center gap-1"><IconClock width={11} height={11} /> {formatTime(a.time)}</span>
                    </p>
                    {a.notes && <p className="mt-1 line-clamp-2 text-[10.5px] text-muted/90">{a.notes}</p>}
                  </div>
                  <StatusPill status={a.status} className="hidden !px-3 !text-[10px] sm:inline" />
                  <RowMenu a={a} onEdit={() => edit(a)} />
                </div>
              )
            })}
          </div>
        )}

        {!hasAnc && recommended.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-4 rounded-2xl border border-blush bg-white p-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blush text-brand"><IconSparkles width={15} height={15} /></span>
            <p className="min-w-[200px] flex-1 text-[12px] leading-relaxed text-muted">
              <span className="font-semibold text-ink">WHO recommends at least 8 antenatal contacts.</span> Add the {recommended.length} still ahead of you, based on your due date.
            </p>
            <button type="button" onClick={addRecommended} className="btn-ghost !py-2 text-xs">Add them</button>
          </div>
        )}
      </div>

      <div className="space-y-5">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <button type="button" aria-label="Previous month" onClick={() => shiftMonth(-1)} className="flex h-7 w-7 items-center justify-center rounded-full text-muted hover:bg-blush hover:text-brand">
              <IconChevronL width={14} height={14} />
            </button>
            <h3 className="font-serif text-[16px] italic text-ink">{monthName(view.m)} {view.y}</h3>
            <button type="button" aria-label="Next month" onClick={() => shiftMonth(1)} className="flex h-7 w-7 items-center justify-center rounded-full text-muted hover:bg-blush hover:text-brand">
              <IconChevronR width={14} height={14} />
            </button>
          </div>
          <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase text-muted">
            {DAYS.map((d) => <span key={d}>{d}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {monthGrid(view.y, view.m).map((iso, i) => {
              if (!iso) return <span key={i} />
              const isSel = iso === selected
              const isToday = iso === g.today
              const isDue = iso === data.pregnancy.edd
              return (
                <button
                  key={iso}
                  type="button"
                  title={isDue ? 'Your due date' : formatLong(iso)}
                  onClick={() => setSelected(isSel ? null : iso)}
                  className={`relative flex h-8 items-center justify-center rounded-lg text-[11px] transition ${
                    isSel ? 'bg-brand font-bold text-white' : isToday ? 'bg-blush font-bold text-brand-deep' : 'text-ink hover:bg-blush'
                  } ${isDue && !isSel ? 'ring-1 ring-brand' : ''}`}
                >
                  {fromISODate(iso).getDate()}
                  {datesWithAppts.has(iso) && <span className={`absolute bottom-1 h-1 w-1 rounded-full ${isSel ? 'bg-white' : 'bg-brand'}`} />}
                </button>
              )
            })}
          </div>
          <div className="mt-3 flex gap-4 text-[10px] text-muted">
            <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-brand" /> Appointment</span>
            <span className="flex items-center gap-1"><span className="h-3 w-3 rounded ring-1 ring-brand" /> Due date</span>
          </div>
          <button type="button" onClick={() => focusForm()} className="btn-primary mt-4 w-full !py-2.5 text-xs"><IconPlus width={14} height={14} /> New Appointment</button>
        </Card>

        <div ref={formRef}>
          <Card title={editingId ? 'Edit appointment' : 'New Appointment'}>
            <form className="space-y-3.5" onSubmit={save} noValidate>
              <div>
                <label className="label" htmlFor="t">Title</label>
                <input id="t" ref={titleRef} className="input" placeholder="e.g. Growth scan" {...field('title')} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label" htmlFor="d">Date</label>
                  <input id="d" type="date" className="input" {...field('date')} />
                </div>
                <div>
                  <label className="label" htmlFor="tm">Time</label>
                  <input id="tm" type="time" className="input" {...field('time')} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label" htmlFor="loc">Location</label>
                  <input id="loc" className="input" placeholder="Clinic or hospital" {...field('location')} />
                </div>
                <div>
                  <label className="label" htmlFor="who">With</label>
                  <input id="who" className="input" placeholder="Doctor / midwife" {...field('who')} />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="st">Status</label>
                <select id="st" className="input" {...field('status')}>
                  <option>Confirmed</option><option>Pending</option><option>Completed</option><option>Missed</option>
                </select>
              </div>
              <div>
                <label className="label" htmlFor="n">Notes</label>
                <textarea id="n" rows={2} className="input resize-none" placeholder="Anything to remember…" {...field('notes')} />
              </div>
              <FormError>{error}</FormError>
              <div className="flex gap-2">
                {editingId && <button type="button" className="btn-ghost" onClick={() => { setEditingId(null); setDraft(blank(g.today)) }}>Cancel</button>}
                <button type="submit" className="btn-primary flex-1">{editingId ? 'Save changes' : 'Schedule appointment'}</button>
              </div>
              {perm === 'granted' || perm === 'unsupported' ? (
                <p className="rounded-xl bg-blush px-3.5 py-2.5 text-center text-[11px] font-medium text-brand-deep">
                  {data.settings.reminders.appointments
                    ? "You'll get a kind nudge 24 hours before every appointment."
                    : 'Appointment reminders are off — turn them on in Settings.'}
                </p>
              ) : (
                <button type="button" onClick={enableNotifications} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blush px-3.5 py-2.5 text-[11px] font-semibold text-brand-deep hover:bg-blush/70">
                  <IconBell width={13} height={13} /> {perm === 'denied' ? 'Notifications are blocked in your browser settings' : 'Allow a nudge 24 hours before each visit'}
                </button>
              )}
            </form>
          </Card>
        </div>
      </div>
    </div>
  )
}
