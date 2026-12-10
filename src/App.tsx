import { useEffect, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { StoreProvider, useStore } from './lib/store'
import AuthLayout from './pages/auth/AuthLayout'
import SignIn from './pages/auth/SignIn'
import SignUp from './pages/auth/SignUp'
import AboutYou from './pages/auth/AboutYou'
import AboutBaby from './pages/auth/AboutBaby'
import Recap from './pages/auth/Recap'
import AppLayout from './pages/app/AppLayout'
import Dashboard from './pages/app/Dashboard'
import Journey from './pages/app/Journey'
import Symptoms from './pages/app/Symptoms'
import Appointments from './pages/app/Appointments'
import Articles from './pages/app/Articles'
import Settings from './pages/app/Settings'
import Immunisations from './pages/app/Immunisations'

/** Signed-in and onboarded users only. */
function RequireUser({ children }: { children: ReactNode }) {
  const { account, data } = useStore()
  const location = useLocation()
  if (!account || !data) return <Navigate to="/auth/signin" replace state={{ from: location.pathname }} />
  if (!data.onboarded) return <Navigate to="/auth/about-you" replace />
  return <>{children}</>
}

/** Onboarding steps: need an account, but not finished onboarding. */
function RequireAccount({ children }: { children: ReactNode }) {
  const { account, data } = useStore()
  if (!account) return <Navigate to="/auth/signup" replace />
  if (data?.onboarded) return <Navigate to="/app" replace />
  return <>{children}</>
}

/** Sign in / sign up: bounce people who are already in. */
function GuestOnly({ children }: { children: ReactNode }) {
  const { account, data } = useStore()
  if (account && data?.onboarded) return <Navigate to="/app" replace />
  if (account) return <Navigate to="/auth/about-you" replace />
  return <>{children}</>
}

/** Applies accessibility settings to <html> so every screen honours them. */
function AccessibilityRoot() {
  const { data } = useStore()
  const s = data?.settings
  useEffect(() => {
    const root = document.documentElement
    root.dataset.textSize = String(s?.textSize ?? 2)
    root.classList.toggle('hc', !!s?.highContrast)
    root.classList.toggle('reduce-motion', !!s?.reduceMotion)
  }, [s?.textSize, s?.highContrast, s?.reduceMotion])
  return null
}

export default function App() {
  return (
    <StoreProvider>
      <AccessibilityRoot />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/app" replace />} />
          <Route path="/auth" element={<AuthLayout />}>
            <Route index element={<Navigate to="/auth/signin" replace />} />
            <Route path="signin" element={<GuestOnly><SignIn /></GuestOnly>} />
            <Route path="signup" element={<GuestOnly><SignUp /></GuestOnly>} />
            <Route path="about-you" element={<RequireAccount><AboutYou /></RequireAccount>} />
            <Route path="about-baby" element={<RequireAccount><AboutBaby /></RequireAccount>} />
            <Route path="recap" element={<RequireAccount><Recap /></RequireAccount>} />
          </Route>
          <Route path="/app" element={<RequireUser><AppLayout /></RequireUser>}>
            <Route index element={<Dashboard />} />
            <Route path="journey" element={<Journey />} />
            <Route path="symptoms" element={<Symptoms />} />
            <Route path="appointments" element={<Appointments />} />
            <Route path="resources" element={<Articles />} />
            <Route path="immunisations" element={<Immunisations />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          <Route path="*" element={<Navigate to="/app" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  )
}
