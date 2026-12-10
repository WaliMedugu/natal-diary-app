import { useEffect, useState } from 'react'
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom'
import { House, MapPin, Activity, CalendarDays, NotebookText, Settings, Phone, Menu, X } from 'lucide-react'
import { useUser } from '../../lib/store'
import { useAppointmentReminders } from '../../lib/hooks'
import brand from '../../assets/brand-lockup.png'
import logo from '../../assets/logo.png'

const NAV = [
  { to: '/app', label: 'Dashboard', icon: House, end: true },
  { to: '/app/journey', label: 'My Journey', icon: MapPin },
  { to: '/app/symptoms', label: 'Symptoms', icon: Activity },
  { to: '/app/appointments', label: 'Appointments', icon: CalendarDays },
  { to: '/app/resources', label: 'Health Information & Tips', icon: NotebookText },
  { to: '/app/settings', label: 'Settings', icon: Settings },
]

/** Figma 06–11: 244px white sidebar + #F5F5F5 workspace. */
export default function AppLayout() {
  const [open, setOpen] = useState(false)
  const { data } = useUser()
  const { pathname } = useLocation()
  useAppointmentReminders()

  useEffect(() => { window.scrollTo(0, 0); setOpen(false) }, [pathname])

  const phone = data.profile.hospitalPhone?.replace(/[^\d+]/g, '') || '112'

  return (
    <div className="flex min-h-screen bg-page">
      {open && <button type="button" aria-label="Close menu" className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setOpen(false)} />}

      <aside
        aria-label="Main navigation"
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-[244px] shrink-0 flex-col justify-between overflow-y-auto bg-white p-[18px] transition-transform lg:sticky lg:top-0 lg:translate-x-0 ${open ? 'translate-x-0 shadow-xl' : '-translate-x-full'}`}
      >
        <div className="flex flex-col gap-7">
          <div className="flex items-start justify-between">
            <Link to="/app" aria-label="Natal Diary — dashboard">
              <img src={brand} alt="Natal Diary — pregnancy companion" className="h-[49px] w-[208px] object-contain object-left" />
            </Link>
            <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="text-slate lg:hidden"><X size={18} /></button>
          </div>
          <nav className="flex flex-col gap-[9px]">
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex min-h-[46px] items-center gap-[13px] rounded-[14px] px-[14px] py-[10px] text-[15px] leading-[1.4] transition ${
                    isActive ? 'bg-rose text-white' : 'text-[#545560] hover:bg-petal'
                  }`
                }
              >
                <Icon size={19} strokeWidth={1.6} className="shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-8">
          <div className="flex flex-col gap-2.5 rounded-[18px] bg-blush p-4">
            <p className="flex items-center gap-2 text-[13px] font-semibold leading-[1.4] text-rose">
              <Phone size={17} strokeWidth={1.8} /> Emergency?
            </p>
            <p className="text-[12px] leading-[1.4] text-[#666671]">
              Heavy bleeding, severe headache or reduced baby movement — call your hospital or 112 now.
            </p>
            <a href={`tel:${phone}`} className="flex h-9 items-center justify-center rounded-[13px] bg-rose text-[12px] font-semibold text-white transition hover:brightness-95">
              Call my hospital
            </a>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-edge bg-white/90 px-5 py-3 backdrop-blur lg:hidden">
          <button type="button" aria-label="Open menu" onClick={() => setOpen(true)} className="flex h-9 w-9 items-center justify-center rounded-full border border-edge text-coal">
            <Menu size={18} />
          </button>
          <img src={logo} alt="" className="h-8 w-7 object-contain" />
          <span className="font-serif text-[17px] font-semibold text-coal">Natal Diary</span>
        </div>
        <main className="flex w-full max-w-[1196px] flex-1 flex-col gap-[22px] px-5 pb-[18px] pt-6 lg:px-8 lg:pt-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
