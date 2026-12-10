/**
 * App state + persistence.
 *
 * Natal Diary is local-first: everything lives in the browser's localStorage,
 * so the app works offline and costs a mother zero data after the first load —
 * a core promise in the business model. The `Storage` boundary below is the only
 * place that touches localStorage, so swapping in a server (Supabase, Firebase…)
 * later means replacing these few functions, not the screens.
 *
 * Accounts are device-local. Passwords are salted and hashed with PBKDF2 via
 * Web Crypto so they are never stored in plain text, but this is NOT a
 * substitute for server-side auth — anyone with the device can clear storage.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { addDays, today } from './date'
import { ANC_SCHEDULE } from './content'
import { lmpFromEdd } from './pregnancy'

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type BabySex = 'girl' | 'boy' | 'surprise'
export type Mood = 'Great' | 'Okay' | 'Tired' | 'Unwell'
export type AppointmentStatus = 'Confirmed' | 'Pending' | 'Completed' | 'Missed'

export interface Account {
  id: string
  name: string
  email: string
  salt: string
  hash: string
  createdAt: number
}

export interface Profile {
  dob?: string
  phone?: string
  country?: string
  city?: string
  /** 'yes' = first pregnancy */
  firstPregnancy?: 'yes' | 'no'
  /** Preferred hospital (Figma: "Preferred hospital (optional)") */
  hospitalName?: string
  /** Called by the "Call my hospital" button; falls back to 112. */
  hospitalPhone?: string
  // Kept for diaries created before the Figma rebuild.
  location?: string
  heightCm?: number
  prePregnancyWeightKg?: number
}

export interface Pregnancy {
  edd: string
  babySex: BabySex
  babyName?: string
  /** Set once the baby is born — unlocks the immunisation tracker. */
  birthDate?: string
}

export interface SymptomLog {
  id: string
  symptomId?: string
  name: string
  mood?: Mood
  severity: number
  note?: string
  ts: number
}

export interface Appointment {
  id: string
  title: string
  date: string
  time?: string
  location?: string
  who?: string
  notes?: string
  /** ANC visit, Lab test, Ultrasound, Immunisation, Other */
  type?: string
  /** e.g. "1 day before" */
  reminder?: string
  status: AppointmentStatus
  /** Epoch ms when we last nudged about it, so we don't nudge twice. */
  remindedAt?: number
}

export interface KickSession {
  id: string
  start: number
  end?: number
  count: number
}

export interface WeightLog {
  date: string
  kg: number
}

export type ReminderDelivery = 'Push & email' | 'Push only' | 'Email only' | 'SMS'

export interface Settings {
  reminders: { appointments: boolean; weekly: boolean; tips: boolean; email: boolean }
  delivery: ReminderDelivery
  textSize: 1 | 2 | 3
  highContrast: boolean
  reduceMotion: boolean
  language: 'en'
}

export interface UserData {
  onboarded: boolean
  profile: Profile
  pregnancy: Pregnancy
  symptoms: SymptomLog[]
  appointments: Appointment[]
  /** checklist item id → done */
  checklist: Record<string, boolean>
  /** ISO day → completed daily-activity ids */
  activities: Record<string, string[]>
  savedArticles: string[]
  kicks: KickSession[]
  weights: WeightLog[]
  /** ISO day → cups of water drunk */
  water: Record<string, number>
  /** vaccine id → ISO day given */
  vaccines: Record<string, string>
  settings: Settings
  /** notification ids the user has dismissed */
  dismissed: string[]
}

/* ------------------------------------------------------------------ */
/* Storage boundary                                                    */
/* ------------------------------------------------------------------ */

const K_ACCOUNTS = 'nd:accounts'
const K_SESSION = 'nd:session'
const kData = (id: string) => `nd:data:${id}`

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value))
}

export const uid = () =>
  (crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`)

/* ------------------------------------------------------------------ */
/* Password hashing (PBKDF2-SHA256)                                    */
/* ------------------------------------------------------------------ */

const enc = new TextEncoder()
const toHex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')

async function hashPassword(password: string, saltHex: string): Promise<string> {
  const salt = new Uint8Array(saltHex.match(/.{2}/g)!.map((h) => parseInt(h, 16)))
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 120_000, hash: 'SHA-256' }, key, 256)
  return toHex(bits)
}

function newSalt() {
  return toHex(crypto.getRandomValues(new Uint8Array(16)).buffer)
}

/* ------------------------------------------------------------------ */
/* Defaults & seed data                                                */
/* ------------------------------------------------------------------ */

export const DEFAULT_SETTINGS: Settings = {
  reminders: { appointments: true, weekly: true, tips: true, email: false },
  delivery: 'Push & email',
  textSize: 2,
  highContrast: false,
  reduceMotion: false,
  language: 'en',
}

export function emptyData(): UserData {
  return {
    onboarded: false,
    profile: {},
    pregnancy: { edd: addDays(today(), 168), babySex: 'surprise' },
    symptoms: [],
    appointments: [],
    checklist: {},
    activities: {},
    savedArticles: [],
    kicks: [],
    weights: [],
    water: {},
    vaccines: {},
    settings: DEFAULT_SETTINGS,
    dismissed: [],
  }
}

/** Recommended WHO antenatal contacts that are still in the future for this EDD. */
export function recommendedAppointments(edd: string, hospital?: string): Appointment[] {
  const lmp = lmpFromEdd(edd)
  const t = today()
  return ANC_SCHEDULE
    .map((v) => ({ v, date: addDays(lmp, v.week * 7) }))
    .filter(({ date }) => date >= t)
    .map(({ v, date }) => ({
      id: uid(),
      title: v.title,
      date,
      time: '09:00',
      location: hospital || 'My antenatal clinic',
      who: `Week ${v.week}`,
      notes: v.notes,
      type: 'ANC visit',
      reminder: '1 day before',
      status: 'Pending' as const,
    }))
}

function demoData(): UserData {
  const t = today()
  const edd = addDays(t, 280 - 24 * 7 - 2) // Week 24, Day 2 — matches the Figma screens
  const hour = 3_600_000
  const now = Date.now()
  return {
    ...emptyData(),
    onboarded: true,
    profile: {
      dob: '1996-05-14', phone: '+234 801 234 5678', country: 'Nigeria', city: 'Lagos',
      firstPregnancy: 'yes', hospitalName: 'Lagos University Teaching Hospital', hospitalPhone: '112',
    },
    pregnancy: { edd, babySex: 'surprise' },
    symptoms: [
      { id: uid(), symptomId: 'back', name: 'Back pain', severity: 6, ts: now - 2 * hour },
      { id: uid(), symptomId: 'heartburn', name: 'Heartburn', severity: 3, ts: now - 26 * hour },
      { id: uid(), symptomId: 'cramps', name: 'Leg cramps', severity: 3, ts: now - 4 * 24 * hour },
      { id: uid(), symptomId: 'back', name: 'Back pain', severity: 3, ts: now - 5 * 24 * hour },
    ],
    appointments: [
      { id: uid(), title: 'Booking visit & blood tests', date: addDays(t, -77), time: '09:00', location: 'LUTH', type: 'ANC visit', status: 'Completed' },
      { id: uid(), title: 'ANC check-up', date: addDays(t, -41), time: '09:00', location: 'LUTH', type: 'ANC visit', status: 'Completed' },
      { id: uid(), title: 'Anatomy scan (20 weeks)', date: addDays(t, -28), time: '10:00', location: 'LUTH', type: 'Ultrasound', status: 'Completed' },
      { id: uid(), title: 'Antenatal check-up', date: addDays(t, 3), time: '09:00', location: 'LUTH, Idi-Araba', who: 'Dr. F. Adeyemi', type: 'ANC visit', reminder: '1 day before', status: 'Confirmed' },
      { id: uid(), title: 'Glucose tolerance test', date: addDays(t, 10), time: '08:00', location: 'LUTH Laboratory', who: 'Lab unit', notes: 'Fasting', type: 'Lab test', status: 'Confirmed' },
      { id: uid(), title: 'Growth scan', date: addDays(t, 21), time: '11:00', location: 'Clina-Lancet, Ikeja', who: 'Sonographer', type: 'Ultrasound', status: 'Confirmed' },
      { id: uid(), title: 'Tetanus–diphtheria (Td) booster', date: addDays(t, 31), time: '10:30', location: 'PHC Surulere', who: 'Nurse Bisi', type: 'Immunisation', reminder: '1 day before', status: 'Pending' },
    ],
    checklist: { 't2-gtt': true, 't2-iron': true },
    water: { [t]: 5 },
  }
}

/* ------------------------------------------------------------------ */
/* Context                                                             */
/* ------------------------------------------------------------------ */

interface StoreValue {
  account: Account | null
  data: UserData | null
  /** Apply an immutable update to the signed-in user's data and persist it. */
  update: (fn: (d: UserData) => UserData) => void
  signUp: (name: string, email: string, password: string) => Promise<void>
  signIn: (email: string, password: string, remember: boolean) => Promise<void>
  startDemo: () => void
  signOut: () => void
  updateAccount: (patch: Partial<Pick<Account, 'name' | 'email'>>) => void
  changePassword: (current: string, next: string) => Promise<void>
  deleteAccount: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

function loadSession(): { account: Account | null; data: UserData | null } {
  const id = localStorage.getItem(K_SESSION) ?? sessionStorage.getItem(K_SESSION)
  if (!id) return { account: null, data: null }
  const account = read<Account[]>(K_ACCOUNTS, []).find((a) => a.id === id) ?? null
  if (!account) return { account: null, data: null }
  // Merge with defaults so data saved by an older version gains new fields.
  const saved = read<Partial<UserData>>(kData(id), {})
  const base = emptyData()
  const data: UserData = { ...base, ...saved, settings: { ...base.settings, ...saved.settings, reminders: { ...base.settings.reminders, ...saved.settings?.reminders } } }
  return { account, data }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [{ account, data }, setState] = useState(loadSession)

  // Persist on every change.
  useEffect(() => {
    if (account && data) write(kData(account.id), data)
  }, [account, data])

  const update = useCallback((fn: (d: UserData) => UserData) => {
    setState((s) => (s.data ? { ...s, data: fn(s.data) } : s))
  }, [])

  const startSession = (acc: Account, remember: boolean, d?: UserData) => {
    localStorage.removeItem(K_SESSION)
    sessionStorage.removeItem(K_SESSION)
    ;(remember ? localStorage : sessionStorage).setItem(K_SESSION, acc.id)
    if (d) write(kData(acc.id), d)
    setState(loadSession())
  }

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    const accounts = read<Account[]>(K_ACCOUNTS, [])
    const normalized = email.trim().toLowerCase()
    if (accounts.some((a) => a.email === normalized)) {
      throw new Error('An account with this email already exists on this device. Try signing in.')
    }
    const salt = newSalt()
    const acc: Account = { id: uid(), name: name.trim(), email: normalized, salt, hash: await hashPassword(password, salt), createdAt: Date.now() }
    write(K_ACCOUNTS, [...accounts, acc])
    startSession(acc, true, emptyData())
  }, [])

  const signIn = useCallback(async (email: string, password: string, remember: boolean) => {
    const acc = read<Account[]>(K_ACCOUNTS, []).find((a) => a.email === email.trim().toLowerCase())
    // Same message for both cases so the form doesn't reveal which emails exist.
    const fail = new Error('That email and password don’t match an account on this device.')
    if (!acc) throw fail
    if ((await hashPassword(password, acc.salt)) !== acc.hash) throw fail
    startSession(acc, remember)
  }, [])

  const startDemo = useCallback(() => {
    const accounts = read<Account[]>(K_ACCOUNTS, [])
    let acc = accounts.find((a) => a.email === 'demo@nataldiary.app')
    if (!acc) {
      acc = { id: uid(), name: 'Adaeze Okafor', email: 'demo@nataldiary.app', salt: '', hash: '', createdAt: Date.now() }
      write(K_ACCOUNTS, [...accounts, acc])
    }
    // Demo always starts fresh so dates stay relative to today.
    startSession(acc, false, demoData())
  }, [])

  const signOut = useCallback(() => {
    localStorage.removeItem(K_SESSION)
    sessionStorage.removeItem(K_SESSION)
    setState({ account: null, data: null })
  }, [])

  const updateAccount = useCallback((patch: Partial<Pick<Account, 'name' | 'email'>>) => {
    setState((s) => {
      if (!s.account) return s
      const next = { ...s.account, ...patch, email: (patch.email ?? s.account.email).trim().toLowerCase() }
      write(K_ACCOUNTS, read<Account[]>(K_ACCOUNTS, []).map((a) => (a.id === next.id ? next : a)))
      return { ...s, account: next }
    })
  }, [])

  const changePassword = useCallback(async (current: string, next: string) => {
    const acc = account
    if (!acc) throw new Error('Please sign in again.')
    if (acc.hash && (await hashPassword(current, acc.salt)) !== acc.hash) throw new Error('Your current password is not right.')
    const salt = newSalt()
    const updated = { ...acc, salt, hash: await hashPassword(next, salt) }
    write(K_ACCOUNTS, read<Account[]>(K_ACCOUNTS, []).map((a) => (a.id === updated.id ? updated : a)))
    setState((s) => ({ ...s, account: updated }))
  }, [account])

  const deleteAccount = useCallback(() => {
    setState((s) => {
      if (s.account) {
        write(K_ACCOUNTS, read<Account[]>(K_ACCOUNTS, []).filter((a) => a.id !== s.account!.id))
        localStorage.removeItem(kData(s.account.id))
      }
      localStorage.removeItem(K_SESSION)
      sessionStorage.removeItem(K_SESSION)
      return { account: null, data: null }
    })
  }, [])

  const value = useMemo<StoreValue>(
    () => ({ account, data, update, signUp, signIn, startDemo, signOut, updateAccount, changePassword, deleteAccount }),
    [account, data, update, signUp, signIn, startDemo, signOut, updateAccount, changePassword, deleteAccount],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>')
  return ctx
}

/** For screens behind <RequireAuth>, where account and data are guaranteed. */
export function useUser() {
  const { account, data, update } = useStore()
  if (!account || !data) throw new Error('useUser called without a signed-in user')
  return { account, data, update }
}

export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join('') || 'ND'
}

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || 'mama'
}

export function splitName(name: string): [string, string] {
  const parts = name.trim().split(/\s+/)
  return [parts[0] ?? '', parts.slice(1).join(' ')]
}
