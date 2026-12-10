import { useEffect, useMemo, useRef, useState } from 'react'
import { NavLink, Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  IconHome, IconJourney, IconPulse, IconCalendar, IconBook, IconSliders,
  IconAlert, IconSearch, IconBell, IconLogout, IconHeart, IconMenu, IconClose, IconSyringe,
} from '../../components/icons'
import { useStore, useUser, initials } from '../../lib/store'
import { useAppointmentReminders, useNotifications, usePregnancy } from '../../lib/hooks'
import { ARTICLES, SYMPTOMS } from '../../lib/content'
import { formatLong } from '../../lib/date'

const NAV = [
  { to: '/app', label: 'Dashboard', icon: IconHome, end: true },
  { to: '/app/journey', label: 'My Journey', icon: IconJourney },
  { to: '/app/symptoms', label: 'Symptoms', icon: IconPulse },
  { to: '/app/appointments', label: 'Appointments', icon: IconCalendar },
  { to: '/app/resources', label: 'Health Information & Tips', icon: IconBook },
  { to: '/app/immunisations', label: 'Baby & Immunisations', icon: IconSyringe },
  { to: '/app/settings', label: 'Settings', icon: IconSliders },
]

interface SearchHit { kind: string; title: string; sub: string; to: string }

function useSearch(q: string): SearchHit[] {
  const { data } = useUser()
  return useMemo(() => {
    const s = q.trim().toLowerCase()
    if (s.length < 2) return []
    const has = (...xs: (string | undefined)[]) => xs.some((x) => x?.toLowerCase().includes(s))
    const hits: SearchHit[] = []
    for (const x of SYMPTOMS) if (has(x.name, x.text)) hits.push({ kind: 'Symptom guide', title: x.name, sub: x.text, to: `/app/symptoms?s=${x.id}` })
    for (const a of ARTICLES) if (has(a.title, a.summary, a.tag)) hits.push({ kind: 'Article', title: a.title, sub: a.summary, to: `/app/resources?a=${a.id}` })
    for (const a of data.appointments) if (has(a.title, a.location, a.who, a.notes)) hits.push({ kind: 'Appointment', title: a.title, sub: `${formatLong(a.date)}${a.location ? ` · ${a.location}` : ''}`, to: '/app/appointments' })
    for (const l of data.symptoms) if (has(l.name, l.note)) hits.push({ kind: 'Your log', title: l.name, sub: l.note || `Severity ${l.severity}/10 · ${l.mood}`, to: '/app/symptoms' })
    return hits.slice(0, 8)
  }, [q, data.appointments, data.symptoms])
}

function SearchBox() {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const hits = useSearch(q)
  const navigate = useNavigate()
  const go = (to: string) => { navigate(to); setQ(''); setOpen(false) }

  return (
    <div className="relative hidden max-w-sm flex-1 sm:block">
      <IconSearch width={15} height={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
      <input
        className="input !rounded-full !pl-10"
        placeholder="Search your diary…"
        aria-label="Search your diary"
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => { if (e.key === 'Enter' && hits[0]) go(hits[0].to); if (e.key === 'Escape') setOpen(false) }}
      />
      {open && q.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-blush bg-white shadow-soft">
          {hits.length === 0 ? (
            <p className="px-4 py-3 text-[12px] text-muted">Nothing found for “{q}”.</p>
          ) : hits.map((h, i) => (
            <button key={i} type="button" onMouseDown={() => go(h.to)} className="block w-full border-b border-blush px-4 py-2.5 text-left last:border-0 hover:bg-blush/50">
              <span className="text-[9.5px] font-semibold uppercase tracking-wider text-brand">{h.kind}</span>
              <span className="block truncate text-[12.5px] font-semibold text-ink">{h.title}</span>
              <span className="block truncate text-[10.5px] text-muted">{h.sub}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Notifications() {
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
        className="relative flex h-9 w-9 items-center justify-center rounded-full border border-blush bg-white text-muted transition hover:text-brand"
      >
        <IconBell width={16} height={16} />
        {notes.length > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand ring-2 ring-white" />}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-[300px] overflow-hidden rounded-2xl border border-blush bg-white shadow-soft">
          <p className="border-b border-blush px-4 py-2.5 font-serif text-[15px] italic text-ink">Gentle nudges</p>
          {notes.length === 0 ? (
            <p className="px-4 py-4 text-[12px] text-muted">You're all caught up. 🌸</p>
          ) : notes.map((n) => (
            <div key={n.id} className="flex items-start gap-2 border-b border-blush px-4 py-3 last:border-0">
              <button type="button" className="min-w-0 flex-1 text-left" onClick={() => { setOpen(false); navigate(n.to) }}>
                <span className={`block text-[12.5px] font-semibold ${n.tone === 'warn' ? 'text-red-600' : 'text-ink'}`}>{n.title}</span>
                <span className="block text-[11px] leading-snug text-muted">{n.text}</span>
              </button>
              <button type="button" aria-label="Dismiss" onClick={() => dismiss(n.id)} className="text-muted hover:text-brand">
                <IconClose width={13} height={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { account, data } = useUser()
  const { signOut } = useStore()
  const g = usePregnancy()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  useAppointmentReminders()

  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  const hospitalPhone = data.profile.hospitalPhone?.replace(/[^\d+]/g, '') || '112'
  const born = !!data.pregnancy.birthDate
  const subtitle = born ? 'Baby has arrived 💗' : g.daysToGo < 0 ? `${-g.daysToGo} days past due` : `Week ${g.week} of 40 weeks`

  return (
    <div className="flex min-h-screen bg-cream">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed inset-0 z-20 bg-black/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        aria-label="Main navigation"
        className={`fixed inset-y-0 left-0 z-30 flex h-screen w-[280px] max-w-[85vw] shrink-0 flex-col overflow-y-auto border-r border-blush bg-white px-4 py-6 transition-transform duration-200 lg:sticky lg:top-0 lg:z-auto lg:w-[240px] lg:max-w-none lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-8 flex items-center justify-between">
          <Link to="/app" className="flex items-center gap-2 px-0" onClick={() => setSidebarOpen(false)}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-brand">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                <path d="M12 21C12 21 4 16 4 9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 16 12 21 12 21Z" />
                <path d="M8.5 12.5c1.2 1.2 5.8 1.2 7 0M12 8v8" />
              </svg>
            </span>
            <span className="flex flex-col leading-none text-ink">
              <span className="font-serif text-[13px] italic">Natal Diary</span>
              <span className="mt-1 text-[6.5px] uppercase tracking-[0.12em] text-muted">Pregnancy companion</span>
            </span>
          </Link>
          <button
            type="button"
            aria-label="Close navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-blush/60 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <IconClose width={18} height={18} />
          </button>
        </div>

        <nav className="space-y-0.5">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-[11.5px] font-medium leading-tight transition ${
                  isActive ? 'bg-brand text-white' : 'text-[#6F6670] hover:bg-blush/60 hover:text-ink'
                }`
              }
            >
              <Icon width={16} height={16} className={label.length > 18 ? 'shrink-0' : ''} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto rounded-lg border border-red-100 bg-red-50 px-3 py-3">
          <p className="flex items-center gap-2 text-[11px] font-semibold text-red-700">
            <IconAlert width={14} height={14} /> Emergency?
          </p>
          <p className="mt-2 text-[8.5px] leading-relaxed text-red-700/70">
            Experiencing severe headache, bleeding or reduced baby movement — call your hospital or 112 now
          </p>
          <a
            href={`tel:${hospitalPhone}`}
            className="mt-3 block w-full rounded-full bg-red-600 py-2 text-center text-[9.5px] font-semibold text-white transition hover:bg-red-700"
          >
            {data.profile.hospitalPhone ? `Call ${data.profile.hospitalName || 'my hospital'}` : 'Call 112'}
          </a>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex items-center gap-4 border-b border-blush bg-cream/80 px-5 py-3.5 backdrop-blur lg:px-8">
          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={sidebarOpen}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-blush bg-white text-muted transition hover:text-brand lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <IconMenu width={18} height={18} />
          </button>

          <Link to="/app" className="flex items-center gap-2 lg:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand text-white">
              <IconHeart width={14} height={14} />
            </span>
          </Link>

          <SearchBox />

          <div className="ml-auto flex items-center gap-3">
            <Notifications />
            <span className="hidden h-6 w-px bg-blush sm:block" />
            <Link to="/app/settings" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand-deep text-[11px] font-bold text-white">
                {initials(account.name)}
              </span>
              <div className="hidden leading-tight md:block">
                <p className="text-[12px] font-semibold text-ink">{account.name}</p>
                <p className="text-[10.5px] text-muted">{subtitle}</p>
              </div>
            </Link>
            <button
              type="button"
              title="Sign out"
              aria-label="Sign out"
              onClick={() => { signOut(); navigate('/auth/signin') }}
              className="text-muted transition hover:text-brand"
            >
              <IconLogout width={16} height={16} />
            </button>
          </div>
        </header>

        <main className="min-w-0 flex-1 p-5 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
