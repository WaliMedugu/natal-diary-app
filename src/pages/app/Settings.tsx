import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { FormError, Modal, Toggle } from '../../components/ui'
import { PageHeader } from '../../components/shell'
import { COUNTRIES, NIGERIAN_CITIES } from '../../components/auth'
import { splitName, useStore, useUser, type ReminderDelivery, type Settings as SettingsT } from '../../lib/store'
import { usePregnancy } from '../../lib/hooks'
import { gestation, validateEdd } from '../../lib/pregnancy'
import { today } from '../../lib/date'

function Field({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block min-w-0 flex-1 ${className}`}>
      <span className="set-label">{label}</span>
      {children}
    </label>
  )
}

function Panel({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-[18px] rounded-[18px] bg-white p-6">
      <div className="flex flex-col gap-[3px]">
        <h2 className="font-serif text-[22px] leading-[1.45] text-ink">{title}</h2>
        {sub && <p className="text-[12px] leading-[1.45] text-[#99818D]">{sub}</p>}
      </div>
      {children}
    </section>
  )
}

const REMINDERS: { key: keyof SettingsT['reminders']; title: string; text: string }[] = [
  { key: 'appointments', title: 'Appointments', text: 'Stay on top of your care visits' },
  { key: 'weekly', title: 'Weekly development', text: 'A new chapter, every week' },
  { key: 'tips', title: 'Daily wellbeing tips', text: 'Small nudges for your wellbeing' },
  { key: 'email', title: 'Email updates', text: 'Occasional notes in your inbox' },
]
const DELIVERY: ReminderDelivery[] = ['Push & email', 'Push only', 'Email only', 'SMS']

export default function Settings() {
  const { account, data, update } = useUser()
  const { updateAccount, changePassword, deleteAccount, signOut } = useStore()
  const g = usePregnancy()
  const navigate = useNavigate()
  const p = data.profile
  const [f0, l0] = splitName(account.name)

  const initial = useMemo(() => ({
    first: f0, last: l0, email: account.email, dob: p.dob ?? '', phone: p.phone ?? '',
    country: p.country ?? 'Nigeria', city: p.city ?? '', edd: data.pregnancy.edd,
    hospital: p.hospitalName ?? '', hospitalPhone: p.hospitalPhone ?? '',
  }), [f0, l0, account.email, p, data.pregnancy.edd])

  const [form, setForm] = useState(initial)
  const [error, setError] = useState('')
  const [flash, setFlash] = useState('')
  const [modal, setModal] = useState<'password' | 'privacy' | 'help' | null>(null)
  const dirty = JSON.stringify(form) !== JSON.stringify(initial)
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const previewStage = !validateEdd(form.edd) ? gestation(form.edd) : g

  function save() {
    setError('')
    if (!form.first.trim() || !form.last.trim()) return setError('Please add your first and last name.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return setError('Please enter a valid email address.')
    const problem = data.pregnancy.birthDate ? null : validateEdd(form.edd)
    if (problem) return setError(problem)
    updateAccount({ name: `${form.first.trim()} ${form.last.trim()}`, email: form.email })
    update((d) => ({
      ...d,
      profile: {
        ...d.profile,
        dob: form.dob || undefined, phone: form.phone.trim() || undefined, country: form.country, city: form.city.trim() || undefined,
        hospitalName: form.hospital.trim() || undefined, hospitalPhone: form.hospitalPhone.trim() || undefined,
      },
      pregnancy: { ...d.pregnancy, edd: form.edd },
    }))
    setFlash('Your changes are saved.')
    window.setTimeout(() => setFlash(''), 2500)
  }

  async function setReminder(k: keyof SettingsT['reminders'], v: boolean) {
    update((d) => ({ ...d, settings: { ...d.settings, reminders: { ...d.settings.reminders, [k]: v } } }))
    if (k === 'appointments' && v && typeof Notification !== 'undefined' && Notification.permission === 'default') await Notification.requestPermission()
  }

  function exportData() {
    const blob = new Blob([JSON.stringify({ account: { name: account.name, email: account.email }, ...data }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `natal-diary-${today()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function removeAccount() {
    if (!window.confirm('Delete your diary from this device? Every log, appointment and setting will be removed. This cannot be undone.')) return
    deleteAccount()
    navigate('/auth/signup', { replace: true })
  }

  const s = data.settings
  const rows: { label: string; onClick: () => void }[] = [
    { label: 'Change password', onClick: () => setModal('password') },
    { label: 'Privacy & data permissions', onClick: () => setModal('privacy') },
    { label: 'Download my data', onClick: exportData },
    { label: 'Help & support', onClick: () => setModal('help') },
    { label: 'Sign out', onClick: () => { signOut(); navigate('/auth/signin') } },
  ]

  return (
    <>
      <PageHeader title="Make yourself at home." subtitle="Your details, your preferences, your journey." bell={false} serifColor="#30262D" />

      <section className="flex flex-col gap-6 pb-7 pt-[30px]">
        <div className="grid items-start gap-[22px] xl:grid-cols-[730fr_380fr]">
          <div className="flex flex-col gap-[22px]">
            <Panel title="Personal information" sub="The little details that make this yours.">
              <div className="flex flex-col gap-4 sm:flex-row">
                <Field label="First name"><input className="set-input" value={form.first} onChange={set('first')} /></Field>
                <Field label="Last name"><input className="set-input" value={form.last} onChange={set('last')} /></Field>
              </div>
              <Field label="Email address"><input type="email" className="set-input" value={form.email} onChange={set('email')} /></Field>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Field label="Date of birth"><input type="date" max={today()} className="set-input" value={form.dob} onChange={set('dob')} /></Field>
                <Field label="Phone number"><input type="tel" className="set-input" value={form.phone} placeholder="+234 801 234 5678" onChange={set('phone')} /></Field>
              </div>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Field label="Country">
                  <select className="set-input" value={form.country} onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}>
                    {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label="City">
                  {form.country === 'Nigeria'
                    ? <select className="set-input" value={form.city} onChange={set('city')}>{['', ...NIGERIAN_CITIES].map((c) => <option key={c} value={c}>{c || 'Choose a city'}</option>)}</select>
                    : <input className="set-input" value={form.city} onChange={set('city')} />}
                </Field>
              </div>
            </Panel>

            <Panel title="Your pregnancy">
              <div className="flex flex-col gap-4 sm:flex-row">
                <Field label="Estimated due date"><input type="date" className="set-input" value={form.edd} onChange={set('edd')} /></Field>
                <Field label="Current stage"><input disabled className="set-input" value={`Week ${previewStage.week} · Trimester ${previewStage.trimester}`} /></Field>
              </div>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Field label="Preferred hospital" className="sm:flex-[2]"><input className="set-input" value={form.hospital} placeholder="Lagos University Teaching Hospital" onChange={set('hospital')} /></Field>
                <Field label="Hospital phone"><input type="tel" className="set-input" value={form.hospitalPhone} placeholder="Used by “Call my hospital”" onChange={set('hospitalPhone')} /></Field>
              </div>
              <p className="-mt-1 text-[11px] leading-[1.45] text-[#99818D]">Changing your due date updates your weekly guidance.</p>
            </Panel>
          </div>

          <div className="flex flex-col gap-[22px]">
            <Panel title="Gentle reminders">
              {REMINDERS.map((r) => (
                <div key={r.key} className="flex items-center gap-3.5">
                  <div className="flex flex-1 flex-col gap-[3px] leading-[1.45]">
                    <span className="text-[13px] font-medium text-ink">{r.title}</span>
                    <span className="text-[11px] text-[#99818D]">{r.text}</span>
                  </div>
                  <Toggle on={s.reminders[r.key]} onChange={(v) => setReminder(r.key, v)} label={r.title} />
                </div>
              ))}
              <label className="flex items-center gap-2 rounded-[10px] bg-[#FAF7F9] p-3 text-[11px] leading-[1.45]">
                <span className="flex-1 text-[#99818D]">Reminder delivery</span>
                <select
                  value={s.delivery}
                  onChange={(e) => update((d) => ({ ...d, settings: { ...d.settings, delivery: e.target.value as ReminderDelivery } }))}
                  className="bg-transparent text-right text-muted outline-none"
                >
                  {DELIVERY.map((x) => <option key={x}>{x}</option>)}
                </select>
              </label>
            </Panel>

            <Panel title="Account & privacy">
              {rows.map((r) => (
                <button key={r.label} type="button" onClick={r.onClick} className="flex items-center gap-3 text-left text-[13px] leading-[1.45] text-muted transition hover:text-brand">
                  <span className="flex-1">{r.label}</span>
                  <ChevronRight size={15} className="text-[#99818D]" />
                </button>
              ))}
              <button type="button" onClick={removeAccount} className="text-left text-[12px] leading-[1.45] text-[#BE4661] hover:underline">Delete account</button>
            </Panel>
          </div>
        </div>

        <p className="text-[10px] leading-[1.45] text-[#92848D]">Your changes are only applied when you save. Natal Diary keeps your personal information private.</p>
      </section>

      {(dirty || flash || error) && (
        <div className="sticky bottom-4 z-20 flex flex-wrap items-center gap-3 rounded-[18px] border border-edge bg-white px-5 py-3 shadow-lg">
          <p className={`flex-1 text-[13px] ${error ? 'text-red-600' : 'text-muted'}`}>{error || flash || 'You have unsaved changes.'}</p>
          {dirty && (
            <>
              <button type="button" onClick={() => { setForm(initial); setError('') }} className="app-btn-ghost !h-10">Discard</button>
              <button type="button" onClick={save} className="auth-btn !h-10 !w-auto px-6">Save changes</button>
            </>
          )}
        </div>
      )}

      <PasswordModal open={modal === 'password'} onClose={() => setModal(null)} change={changePassword} />

      <Modal open={modal === 'privacy'} title="Privacy & data permissions" onClose={() => setModal(null)}>
        <div className="space-y-3 text-[13px] leading-relaxed text-muted">
          <p>Your diary lives only on this device, in your browser’s storage. Natal Diary has no server and never sends your health information anywhere.</p>
          <p>Notifications: <span className="font-semibold text-ink">{typeof Notification === 'undefined' ? 'not supported in this browser' : Notification.permission}</span>. Appointment reminders appear while Natal Diary is open.</p>
          <p>You can download a copy of your data at any time, or delete it completely from Account &amp; privacy.</p>
        </div>
        {typeof Notification !== 'undefined' && Notification.permission === 'default' && (
          <button type="button" onClick={() => Notification.requestPermission().then(() => setModal(null))} className="auth-btn mt-5">Allow notifications</button>
        )}
      </Modal>

      <Modal open={modal === 'help'} title="Help & support" onClose={() => setModal(null)}>
        <div className="space-y-3 text-[13px] leading-relaxed text-muted">
          <p><span className="font-semibold text-ink">In an emergency</span> — heavy bleeding, severe headache or blurred vision, fits, fever, or your baby moving less — call your hospital or <a href="tel:112" className="font-semibold text-brand">112</a> now.</p>
          <p><span className="font-semibold text-ink">Questions about your care</span> belong with your doctor, midwife or nurse. Natal Diary helps you remember what to ask.</p>
          <p><span className="font-semibold text-ink">Questions about the app?</span> Reach the Natal Diary team (SEN 322, Nile University) through your clinic’s pilot coordinator.</p>
        </div>
      </Modal>
    </>
  )
}

function PasswordModal({ open, onClose, change }: { open: boolean; onClose: () => void; change: (c: string, n: string) => Promise<void> }) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (next.length < 8 || !/\d/.test(next)) return setError('Use at least 8 characters, including a number.')
    if (next !== confirm) return setError('The new passwords don’t match.')
    try {
      await change(current, next)
      setDone(true)
      setCurrent(''); setNext(''); setConfirm('')
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <Modal open={open} title="Change password" onClose={() => { setDone(false); setError(''); onClose() }}>
      {done ? (
        <p className="text-[13px] text-muted">Your password has been updated.</p>
      ) : (
        <form onSubmit={submit} className="space-y-3" noValidate>
          <label className="block"><span className="set-label">Current password</span><input type="password" className="set-input" value={current} onChange={(e) => setCurrent(e.target.value)} /></label>
          <label className="block"><span className="set-label">New password</span><input type="password" className="set-input" value={next} onChange={(e) => setNext(e.target.value)} /></label>
          <label className="block"><span className="set-label">Confirm new password</span><input type="password" className="set-input" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></label>
          <FormError>{error}</FormError>
          <button type="submit" className="auth-btn">Update password</button>
        </form>
      )}
    </Modal>
  )
}
