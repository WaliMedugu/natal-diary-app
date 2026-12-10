import { useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { Modal } from '../../components/ui'
import logo from '../../assets/logo.png'
import illustration from '../../assets/mother-illustration.jpg'

/** Figma 01–05: brand story panel (520px) + white form panel (636px content). */
export default function AuthLayout() {
  const { pathname } = useLocation()
  const [helpOpen, setHelpOpen] = useState(false)
  const onboarding = /about-you|about-baby|recap/.test(pathname)

  return (
    <div className="flex min-h-screen bg-cream">
      <aside className="sticky top-0 hidden h-screen min-h-[760px] w-[520px] shrink-0 flex-col gap-7 overflow-hidden bg-[linear-gradient(135deg,#FFF4F7_0%,#F7D7E3_71.43%)] px-11 py-10 lg:flex">
        <Link to="/auth/signin" className="flex items-center gap-3">
          <img src={logo} alt="" className="h-[52px] w-[42px] object-contain" />
          <span className="font-serif text-[26px] leading-[1.45] text-brand">natal diary</span>
        </Link>

        <div className="flex flex-col gap-3">
          <h1 className="font-serif text-[38px] leading-[1.45] text-ink">
            A little guidance.
            <br />
            A lot of love.
          </h1>
          <p className="text-[15px] leading-[1.45] text-muted">
            Your companion from the first flutter
            <br />
            to the first hello.
          </p>
        </div>

        <img
          src={illustration}
          alt="Watercolour illustration of a pregnant woman resting among magnolias"
          className="h-[392px] w-[432px] shrink-0 rounded-[120px] object-cover"
        />

        <div className="flex flex-col gap-3">
          <p className="font-serif text-[21px] leading-[1.45] text-ink">
            Every journey is unique.
            <br />
            You don’t have to navigate yours alone.
          </p>
          <p className="text-[10px] font-semibold uppercase leading-[1.45] text-muted">Informed. Supported. Empowered.</p>
        </div>

        <p className="mt-auto text-[12px] leading-[1.45] text-muted">Made with care, for you and your little one.</p>
      </aside>

      <main className="flex min-h-screen flex-1 flex-col justify-between gap-12 bg-white px-6 pb-8 pt-11 sm:px-12 xl:px-[142px]">
        <div className="mx-auto flex w-full max-w-[636px] items-start gap-2">
          <p className="flex-1 text-[10px] font-semibold uppercase leading-[1.45] text-muted">
            {onboarding ? 'Let’s make this yours' : 'Your mobile pregnancy companion'}
          </p>
          <button type="button" onClick={() => setHelpOpen(true)} className="text-[12px] font-medium leading-[1.45] text-brand hover:underline">
            Need help?
          </button>
        </div>

        <div className="mx-auto w-full max-w-[636px]">
          <Outlet />
        </div>

        <div className="mx-auto flex w-full max-w-[636px] flex-col gap-1.5 text-center text-[11px] leading-[1.45] text-muted">
          <p>
            <button type="button" onClick={() => setHelpOpen(true)} className="hover:text-brand">Privacy policy</button>
            <span className="mx-2.5">·</span>
            <button type="button" onClick={() => setHelpOpen(true)} className="hover:text-brand">Terms of use</button>
          </p>
          <p>A companion to your care, not a replacement for it.</p>
        </div>
      </main>

      <Modal open={helpOpen} title="We’re here to help" onClose={() => setHelpOpen(false)}>
        <div className="space-y-3 text-[13px] leading-relaxed text-muted">
          <p>
            <span className="font-semibold text-ink">Your privacy.</span> Natal Diary keeps your diary on this device only.
            Nothing is sent to a server, so it works offline and uses no data after the first load.
          </p>
          <p>
            <span className="font-semibold text-ink">Not medical advice.</span> Natal Diary offers general guidance reviewed
            against WHO and Nigerian antenatal recommendations. It never replaces your doctor, midwife or nurse.
          </p>
          <p>
            <span className="font-semibold text-ink">In an emergency</span> — heavy bleeding, severe headache, fits, or your
            baby moving less — call your hospital or <a href="tel:112" className="font-semibold text-brand">112</a> now.
          </p>
        </div>
        <button type="button" onClick={() => setHelpOpen(false)} className="auth-btn mt-5">Got it</button>
      </Modal>
    </div>
  )
}
