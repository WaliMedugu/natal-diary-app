import { useState, type ReactNode, type SVGProps } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Card, FormError, Toggle } from '../../components/ui'
import {
  IconEdit, IconType, IconContrast, IconGlobe, IconBell, IconDrop, IconMoon, IconAlert, IconPill,
} from '../../components/icons'
import { useStore, useUser, type BabySex, type Settings as SettingsT } from '../../lib/store'
import { usePregnancy } from '../../lib/hooks'
import { validateEdd } from '../../lib/pregnancy'
import { formatLong, today } from '../../lib/date'
import { BLOOD_GROUPS, GENOTYPES } from '../auth/AboutYou'

type IconT = (p: SVGProps<SVGSVGElement>) => ReactNode

function Row({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-blush py-2.5 text-[13px] last:border-0">
      <span className="text-muted">{label}</span>
      <span className="text-right font-semibold text-ink">{value || '—'}</span>
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  )
}

function SwitchRow({ Icon, title, text, on, onChange }: { Icon: IconT; title: string; text: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between border-b border-blush py-3 last:border-0">
      <div className="flex items-center gap-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blush text-brand">
          <Icon width={14} height={14} />
        </span>
        <div className="leading-tight">
          <p className="text-[13px] font-semibold text-ink">{title}</p>
          <p className="text-[10.5px] text-muted">{text}</p>
        </div>
      </div>
      <Toggle on={on} onChange={onChange} label={title} />
    </div>
  )
}

const SEX_LABEL: Record<BabySex, string> = { girl: "It's a girl", boy: "It's a boy", surprise: 'Surprise' }

export default function Settings() {
  const { account, data, update } = useUser()
  const { updateAccount, deleteAccount, signOut } = useStore()
  const g = usePregnancy()
  const navigate = useNavigate()
  const p = data.profile

  const [editingPersonal, setEditingPersonal] = useState(false)
  const [editingPregnancy, setEditingPregnancy] = useState(false)
  const [error, setError] = useState('')
  const [flash, setFlash] = useState('')

  const [form, setForm] = useState({
    name: account.name, email: account.email, phone: p.phone ?? '', location: p.location ?? '', dob: p.dob ?? '',
    bloodGroup: p.bloodGroup ?? 'Not sure', genotype: p.genotype ?? 'Not sure',
    heightCm: p.heightCm?.toString() ?? '', pre: p.prePregnancyWeightKg?.toString() ?? '',
    hospitalName: p.hospitalName ?? '', hospitalPhone: p.hospitalPhone ?? '',
    edd: data.pregnancy.edd, babySex: data.pregnancy.babySex, babyName: data.pregnancy.babyName ?? '', birthDate: data.pregnancy.birthDate ?? '',
  })
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const setSetting = <K extends keyof SettingsT>(k: K, v: SettingsT[K]) =>
    update((d) => ({ ...d, settings: { ...d.settings, [k]: v } }))
  const setReminder = (k: keyof SettingsT['reminders'], v: boolean) =>
    update((d) => ({ ...d, settings: { ...d.settings, reminders: { ...d.settings.reminders, [k]: v } } }))

  async function toggleAppointmentReminders(v: boolean) {
    setReminder('appointments', v)
    if (v && typeof Notification !== 'undefined' && Notification.permission === 'default') await Notification.requestPermission()
  }

  function save() {
    setError('')
    if (form.name.trim().length < 2) return setError('Please enter your name.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return setError('Please enter a valid email.')
    const eddProblem = form.birthDate ? null : validateEdd(form.edd)
    if (eddProblem) return setError(eddProblem)
    if (form.birthDate && form.birthDate > today()) return setError('The birth date can’t be in the future.')
    updateAccount({ name: form.name.trim(), email: form.email })
    update((d) => ({
      ...d,
      profile: {
        ...d.profile,
        phone: form.phone.trim() || undefined, location: form.location.trim() || undefined, dob: form.dob || undefined,
        bloodGroup: form.bloodGroup, genotype: form.genotype,
        heightCm: Number(form.heightCm) || undefined, prePregnancyWeightKg: Number(form.pre) || undefined,
        hospitalName: form.hospitalName.trim() || undefined, hospitalPhone: form.hospitalPhone.trim() || undefined,
      },
      pregnancy: { ...d.pregnancy, edd: form.edd, babySex: form.babySex as BabySex, babyName: form.babyName.trim() || undefined, birthDate: form.birthDate || undefined },
    }))
    setEditingPersonal(false)
    setEditingPregnancy(false)
    setFlash('Changes saved.')
    window.setTimeout(() => setFlash(''), 2500)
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
    if (!window.confirm('Delete your diary from this device? This removes every log, appointment and setting and cannot be undone.')) return
    deleteAccount()
    navigate('/auth/signup', { replace: true })
  }

  const s = data.settings
  const editBtn = (on: boolean, set: (v: boolean) => void) => (
    <button type="button" aria-label={on ? 'Cancel editing' : 'Edit'} onClick={() => set(!on)} className={`text-muted hover:text-brand ${on ? 'text-brand' : ''}`}>
      {on ? <span className="text-[11px] font-semibold">Cancel</span> : <IconEdit width={15} height={15} />}
    </button>
  )

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <div className="space-y-5">
        <Card title="Personal information" right={editBtn(editingPersonal, setEditingPersonal)}>
          {editingPersonal ? (
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2"><Field label="Full name"><input className="input" value={form.name} onChange={set('name')} /></Field></div>
              <div className="col-span-2"><Field label="Email"><input type="email" className="input" value={form.email} onChange={set('email')} /></Field></div>
              <Field label="Phone"><input type="tel" className="input" placeholder="+234…" value={form.phone} onChange={set('phone')} /></Field>
              <Field label="Location"><input className="input" value={form.location} onChange={set('location')} /></Field>
              <Field label="Date of birth"><input type="date" max={today()} className="input" value={form.dob} onChange={set('dob')} /></Field>
              <Field label="Blood group"><select className="input" value={form.bloodGroup} onChange={set('bloodGroup')}>{BLOOD_GROUPS.map((b) => <option key={b}>{b}</option>)}</select></Field>
              <Field label="Genotype"><select className="input" value={form.genotype} onChange={set('genotype')}>{GENOTYPES.map((b) => <option key={b}>{b}</option>)}</select></Field>
              <Field label="Height (cm)"><input type="number" className="input" value={form.heightCm} onChange={set('heightCm')} /></Field>
              <Field label="Pre-pregnancy weight (kg)"><input type="number" className="input" value={form.pre} onChange={set('pre')} /></Field>
              <Field label="Clinic / hospital"><input className="input" value={form.hospitalName} onChange={set('hospitalName')} /></Field>
              <div className="col-span-2"><Field label="Clinic phone (used by the emergency button)"><input type="tel" className="input" value={form.hospitalPhone} onChange={set('hospitalPhone')} /></Field></div>
            </div>
          ) : (
            <>
              <Row label="Full name" value={account.name} />
              <Row label="Email" value={account.email} />
              <Row label="Phone" value={p.phone} />
              <Row label="Location" value={p.location} />
              <Row label="Clinic" value={p.hospitalName ? `${p.hospitalName}${p.hospitalPhone ? ` · ${p.hospitalPhone}` : ''}` : undefined} />
            </>
          )}
        </Card>

        <Card title="Health reminders">
          <SwitchRow Icon={IconDrop} title="Hydration" text="Water goal on today's activities" on={s.reminders.hydration} onChange={(v) => setReminder('hydration', v)} />
          <SwitchRow Icon={IconPill} title="Medication" text="Prenatal vitamins at 8:00 AM" on={s.reminders.medication} onChange={(v) => setReminder('medication', v)} />
          <SwitchRow Icon={IconBell} title="Appointments" text="24 hours before each visit" on={s.reminders.appointments} onChange={toggleAppointmentReminders} />
          <SwitchRow Icon={IconMoon} title="Sleep" text="Wind-down reminder at 9:30 PM" on={s.reminders.sleep} onChange={(v) => setReminder('sleep', v)} />
        </Card>

        <Card title="Your pregnancy" right={editBtn(editingPregnancy, setEditingPregnancy)}>
          {editingPregnancy ? (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Estimated due date"><input type="date" className="input" value={form.edd} onChange={set('edd')} /></Field>
              <Field label="Baby's sex">
                <select className="input" value={form.babySex} onChange={set('babySex')}>
                  <option value="girl">It's a girl</option><option value="boy">It's a boy</option><option value="surprise">Surprise</option>
                </select>
              </Field>
              <Field label="Baby's name (optional)"><input className="input" value={form.babyName} onChange={set('babyName')} /></Field>
              <Field label="Birth date (once born)"><input type="date" max={today()} className="input" value={form.birthDate} onChange={set('birthDate')} /></Field>
            </div>
          ) : (
            <>
              <Row label="Estimated due date" value={formatLong(data.pregnancy.edd)} />
              <Row label="Currently" value={data.pregnancy.birthDate ? `Born ${formatLong(data.pregnancy.birthDate)}` : `${g.week} weeks${g.day ? `, ${g.day} days` : ''} along`} />
              <Row label="Baby's sex" value={SEX_LABEL[data.pregnancy.babySex]} />
              <Row label="Blood group · genotype" value={`${p.bloodGroup ?? '—'} · ${p.genotype ?? '—'}`} />
            </>
          )}
        </Card>
      </div>

      <div className="space-y-5">
        <Card title="Quick navigation">
          {[
            ['Nausea & vomiting', 'vomiting'],
            ['Bleeding & spotting', 'bleeding'],
            ['Reduced fetal movement', 'reduced-movement'],
            ['Severe headache', 'severe-headache'],
            ['Fever or chills', 'fever'],
          ].map(([t, id]) => (
            <Link key={id} to={`/app/symptoms?s=${id}`} className="flex items-center justify-between border-b border-blush py-2.5 text-[13px] last:border-0 hover:text-brand">
              <span className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand/10 text-brand">
                  <IconAlert width={13} height={13} />
                </span>
                <span className="font-medium text-ink">{t}</span>
              </span>
              <span className="text-muted">›</span>
            </Link>
          ))}
        </Card>

        <Card title="Accessibility">
          <div className="border-b border-blush py-3">
            <div className="mb-2 flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blush text-brand">
                <IconType width={14} height={14} />
              </span>
              <p className="text-[13px] font-semibold text-ink">Text size</p>
            </div>
            <div className="flex items-center gap-3 pl-11">
              <span className="text-[11px] text-muted">A</span>
              <input type="range" min={1} max={3} value={s.textSize} aria-label="Text size" onChange={(e) => setSetting('textSize', Number(e.target.value) as 1 | 2 | 3)} className="w-full accent-[#D6226C]" />
              <span className="text-[15px] text-muted">A</span>
            </div>
          </div>
          <SwitchRow Icon={IconContrast} title="High contrast" text="Deeper colours, softer light" on={s.highContrast} onChange={(v) => setSetting('highContrast', v)} />
          <SwitchRow Icon={IconMoon} title="Reduce motion" text="Calm, gentle animations only" on={s.reduceMotion} onChange={(v) => setSetting('reduceMotion', v)} />
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blush text-brand">
                <IconGlobe width={14} height={14} />
              </span>
              <div className="leading-tight">
                <p className="text-[13px] font-semibold text-ink">Language</p>
                <p className="text-[10.5px] text-muted">Hausa, Yorùbá, Igbo and Pidgin are coming</p>
              </div>
            </div>
            <select className="rounded-lg border border-blush bg-white px-3 py-1.5 text-xs text-ink outline-none" value="en" onChange={() => undefined}>
              <option value="en">English</option>
            </select>
          </div>
        </Card>

        <Card title="Your data">
          <p className="mb-3 text-[11.5px] leading-relaxed text-muted">
            Your diary is stored only on this device. Export a copy to keep a backup or share it with your clinic.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={exportData} className="btn-ghost !py-2 text-xs">Export my diary</button>
            <button type="button" onClick={() => { signOut(); navigate('/auth/signin') }} className="btn-ghost !py-2 text-xs">Sign out</button>
            <button type="button" onClick={removeAccount} className="btn-ghost !border-red-100 !py-2 text-xs !text-red-600 hover:!bg-red-50">Delete diary</button>
          </div>
        </Card>

        <FormError>{error}</FormError>
        {flash && <p role="status" className="rounded-xl bg-blush px-4 py-2.5 text-center text-[12px] font-medium text-brand-deep">{flash}</p>}
        <button type="button" onClick={save} disabled={!editingPersonal && !editingPregnancy} className="btn-primary w-full">
          {editingPersonal || editingPregnancy ? 'Save changes' : 'All changes saved'}
        </button>
      </div>
    </div>
  )
}
