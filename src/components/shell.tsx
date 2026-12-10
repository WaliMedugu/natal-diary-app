import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, Search, X } from 'lucide-react'
import { useUser, initials } from '../lib/store'
import { useNotifications, usePregnancy } from '../lib/hooks'
import { ARTICLES, SYMPTOMS } from '../lib/content'
import { formatLong } from '../lib/date'

/* ------------------------------------------------------------------ */
/* Search                                                              */
/* ------------------------------------------------------------------ */

interface Hit { kind: string; title: string; sub: string; to: string }

function useSearch(q: string, scope: 'all' | 'symptoms' | 'articles'): Hit[] {
  const { data } = useUser()
  return useMemo(() => {
    const s = q.trim().toLowerCase()
    if (s.length < 2) return []
    const has = (...xs: (string | undefined)[]) => xs.some((x) => x?.toLowerCase().includes(s))
    const hits: Hit[] = []
    if (scope !== 'articles') for (const x of SYMPTOMS) if (has(x.name, x.text, x.category)) hits.push({ kind: 'Symptom', title: x.name, sub: x.text, to: `/app/symptoms?s=${x.id}` })
    if (scope !== 'symptoms') for (const a of ARTICLES) if (has(a.title, a.summary, a.tag)) hits.push({ kind: 'Article', title: a.title.replace('\n', ' '), sub: a.summary, to: `/app/resources?a=${a.id}` })
    if (scope === 'all') {
      for (const a of data.appointments) if (has(a.title, a.location, a.who, a.notes)) hits.push({ kind: 'Appointment', title: a.title, sub: `${formatLong(a.date)}${a.location ? ` · ${a.location}` : ''}`, to: '/app/appointments' })
      for (const l of data.symptoms) if (has(l.name, l.note)) hits.push({ kind: 'Your log', title: l.name, sub: l.note || 'Logged symptom', to: '/app/symptoms' })
    }
    return hits.slice(0, 8)
  }, [q, scope, data.appointments, data.symptoms])
}

export function SearchBox({ placeholder, scope = 'all' }: { placeholder: string; scope?: 'all' | 'symptoms' | 'articles' }) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const hits = useSearch(q, scope)
  const navigate = useNavigate()
  const go = (to: string) => { navigate(to); setQ(''); setOpen(false) }

  return (
    <div className="relative hidden w-[267px] md:block">
      <div className="flex h-[42px] items-center gap-2.5 rounded-[24px] border border-[#EFDFE7] bg-white px-[13px]">
        <Search size={16} className="shrink-0 text-[#9898A5]" strokeWidth={1.9} />
        <input
          className="min-w-0 flex-1 bg-transparent text-[13px] text-coal outline-none placeholder:text-[#898990]"
          placeholder={placeholder}
          aria-label={placeholder}
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => { if (e.key === 'Enter' && hits[0]) go(hits[0].to); if (e.key === 'Escape') setOpen(false) }}
        />
      </div>
      {open && q.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-[15px] border border-edge bg-white shadow-lg">
          {hits.length === 0 ? (
            <p className="px-4 py-3 text-[12px] text-slate">Nothing found for “{q}”.</p>
          ) : hits.map((h, i) => (
            <button key={i} type="button" onMouseDown={() => go(h.to)} className="block w-full border-b border-edge px-4 py-2.5 text-left last:border-0 hover:bg-petal">
              <span className="text-[9.5px] font-semibold uppercase tracking-wide text-rose">{h.kind}</span>
              <span className="block truncate text-[12.5px] font-semibold text-coal">{h.title}</span>
              <span className="block truncate text-[10.5px] text-slate">{h.sub}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Notifications                                                       */
/* ------------------------------------------------------------------ */

export function NotificationBell() {
  const notes = useNotifications()
  const { update } = useUser()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  const dismiss = (id: string) => update((d) => ({ ...d, dismissed: [...d.dismissed, id] }))

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label={`Notifications${notes.length ? ` (${notes.length})` : ''}`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="relative flex h-[42px] w-[42px] items-center justify-center rounded-[24px] border border-[#EFDFE7] bg-white text-coal transition hover:text-rose"
      >
        <Bell size={20} strokeWidth={1.7} />
        {notes.length > 0 && <span className="absolute right-[11px] top-[10px] h-2 w-2 rounded-full bg-rose ring-2 ring-white" />}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-[310px] overflow-hidden rounded-[18px] border border-edge bg-white shadow-lg">
          <p className="border-b border-edge px-4 py-3 font-serif text-[16px] font-semibold text-coal">Gentle nudges</p>
          {notes.length === 0 ? (
            <p className="px-4 py-4 text-[12px] text-slate">You’re all caught up.</p>
          ) : notes.map((n) => (
            <div key={n.id} className="flex items-start gap-2 border-b border-edge px-4 py-3 last:border-0">
              <button type="button" className="min-w-0 flex-1 text-left" onClick={() => { setOpen(false); navigate(n.to) }}>
                <span className={`block text-[12.5px] font-semibold ${n.tone === 'warn' ? 'text-red-600' : 'text-coal'}`}>{n.title}</span>
                <span className="block text-[11px] leading-snug text-slate">{n.text}</span>
              </button>
              <button type="button" aria-label="Dismiss" onClick={() => dismiss(n.id)} className="text-slate hover:text-rose">
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Profile pill + page header                                          */
/* ------------------------------------------------------------------ */

export function ProfilePill() {
  const { account, data } = useUser()
  const g = usePregnancy()
  const sub = data.pregnancy.birthDate ? 'Baby has arrived' : g.daysToGo < 0 ? `${-g.daysToGo} days past due` : `Week ${g.week} · Trimester ${g.trimester}`
  return (
    <Link to="/app/settings" className="flex h-11 items-center gap-2 rounded-[24px] border border-[#EFDFE7] bg-white p-[5px] pr-3 transition hover:border-rose/40">
      <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-rose text-[13px] font-semibold text-white">{initials(account.name)}</span>
      <span className="hidden min-w-[104px] flex-col leading-[1.4] sm:flex">
        <span className="max-w-[140px] truncate text-[12px] font-semibold text-coal">{account.name}</span>
        <span className="text-[10px] text-slate">{sub}</span>
      </span>
    </Link>
  )
}

export function PageHeader({
  title,
  subtitle,
  search,
  bell = true,
  serifColor = '#252525',
  right,
}: {
  title: string
  subtitle: string
  search?: { placeholder: string; scope?: 'all' | 'symptoms' | 'articles' }
  bell?: boolean
  serifColor?: string
  right?: ReactNode
}) {
  return (
    <header className="flex w-full flex-wrap items-center gap-4">
      <div className="min-w-[200px] flex-1">
        <h1 className="font-serif text-[28px] font-semibold leading-[1.4] lg:text-[32px]" style={{ color: serifColor }}>{title}</h1>
        <p className="mt-0.5 text-[14px] leading-[1.4] text-slate">{subtitle}</p>
      </div>
      {right}
      {search && <SearchBox placeholder={search.placeholder} scope={search.scope} />}
      {bell && <NotificationBell />}
      <ProfilePill />
    </header>
  )
}
