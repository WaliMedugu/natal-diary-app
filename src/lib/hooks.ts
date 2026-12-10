import { useEffect, useMemo, useState } from 'react'
import { addDays, daysBetween, formatTime, toISODate, today } from './date'
import { gestation, weekInfo, bmi, bmiBand, gainStatus, expectedGain } from './pregnancy'
import { IMMUNISATION_SCHEDULE } from './content'
import { useUser, type UserData } from './store'

/** Re-render at midnight so "today", the week and day counts roll over. */
export function useToday(): string {
  const [t, setT] = useState(today)
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = today()
      setT((prev) => (prev === now ? prev : now))
    }, 60_000)
    return () => window.clearInterval(id)
  }, [])
  return t
}

export function usePregnancy() {
  const { data } = useUser()
  const t = useToday()
  return useMemo(() => {
    const g = gestation(data.pregnancy.edd, t)
    return { ...g, info: weekInfo(g.week), today: t }
  }, [data.pregnancy.edd, t])
}

export function useWeightGain() {
  const { data } = useUser()
  const { week } = usePregnancy()
  return useMemo(() => {
    const pre = data.profile.prePregnancyWeightKg
    const latest = [...data.weights].sort((a, b) => b.date.localeCompare(a.date))[0]
    const b = bmi(data.profile.heightCm, pre)
    if (!pre || !latest) return { gain: null as number | null, latest, status: null, range: null, band: null }
    const band = b ? bmiBand(b) : 'normal'
    const gain = +(latest.kg - pre).toFixed(1)
    return { gain, latest, status: gainStatus(gain, week, band), range: expectedGain(week, band), band }
  }, [data.profile, data.weights, week])
}

export function upcomingAppointments(data: UserData, from = today()) {
  return data.appointments
    .filter((a) => a.date >= from && a.status !== 'Completed' && a.status !== 'Missed')
    .sort((a, b) => (a.date + (a.time ?? '')).localeCompare(b.date + (b.time ?? '')))
}

export function pastAppointments(data: UserData, from = today()) {
  return data.appointments
    .filter((a) => a.date < from || a.status === 'Completed' || a.status === 'Missed')
    .sort((a, b) => (b.date + (b.time ?? '')).localeCompare(a.date + (a.time ?? '')))
}

/* ------------------------------------------------------------------ */
/* In-app notifications                                                */
/* ------------------------------------------------------------------ */

export interface AppNotification {
  id: string
  title: string
  text: string
  to: string
  tone: 'info' | 'warn'
}

export function useNotifications(): AppNotification[] {
  const { data } = useUser()
  const g = usePregnancy()
  return useMemo(() => {
    const list: AppNotification[] = []
    const t = g.today

    for (const a of upcomingAppointments(data, t)) {
      const d = daysBetween(t, a.date)
      if (d <= 2) {
        list.push({
          id: `appt-${a.id}-${a.date}`,
          title: d === 0 ? 'Appointment today' : d === 1 ? 'Appointment tomorrow' : 'Appointment in 2 days',
          text: `${a.title} · ${formatTime(a.time)}${a.location ? ` · ${a.location}` : ''}`,
          to: '/app/appointments',
          tone: 'info',
        })
      }
    }

    // Past appointments still marked upcoming.
    for (const a of data.appointments) {
      if (a.date < t && (a.status === 'Confirmed' || a.status === 'Pending')) {
        list.push({ id: `stale-${a.id}`, title: 'Did this visit happen?', text: `Mark “${a.title}” as completed or missed.`, to: '/app/appointments', tone: 'info' })
      }
    }

    if (g.week >= 28 && !data.kicks.some((k) => k.end && toISODate(new Date(k.start)) === t)) {
      list.push({ id: `kicks-${t}`, title: 'Time for a kick count', text: 'From 28 weeks, a daily count helps you notice changes early.', to: '/app/symptoms', tone: 'info' })
    }

    if (data.pregnancy.birthDate) {
      for (const v of IMMUNISATION_SCHEDULE) {
        const due = addDays(data.pregnancy.birthDate, v.ageDays)
        const missing = v.vaccines.some((x) => !data.vaccines[x.id])
        const d = daysBetween(t, due)
        if (missing && d <= 7) {
          list.push({ id: `vac-${v.id}`, title: d < 0 ? `${v.label} vaccines overdue` : `${v.label} vaccines due soon`, text: v.vaccines.map((x) => x.name).join(', '), to: '/app/immunisations', tone: d < 0 ? 'warn' : 'info' })
        }
      }
    }

    if (g.likelyDelivered && !data.pregnancy.birthDate) {
      list.push({ id: 'born', title: 'Has your baby arrived?', text: 'Add the birth date to start the immunisation tracker.', to: '/app/immunisations', tone: 'info' })
    }

    return list.filter((n) => !data.dismissed.includes(n.id))
  }, [data, g])
}

/**
 * Browser notifications 24 h before an appointment (when the user allowed them
 * and the app is open). A real push service would need a server; this is the
 * honest offline version.
 */
export function useAppointmentReminders() {
  const { data, update } = useUser()
  useEffect(() => {
    if (!data.settings.reminders.appointments) return
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
    const check = () => {
      const now = Date.now()
      const due = data.appointments.filter((a) => {
        if (a.status === 'Completed' || a.status === 'Missed' || a.remindedAt || !a.reminder) return false
        const at = new Date(`${a.date}T${a.time || '09:00'}`).getTime()
        return at - now <= 24 * 3_600_000 && at > now
      })
      if (!due.length) return
      for (const a of due) {
        new Notification('Natal Diary · appointment tomorrow', { body: `${a.title} at ${formatTime(a.time)}${a.location ? `, ${a.location}` : ''}` })
      }
      const ids = new Set(due.map((a) => a.id))
      update((d) => ({ ...d, appointments: d.appointments.map((a) => (ids.has(a.id) ? { ...a, remindedAt: now } : a)) }))
    }
    check()
    const id = window.setInterval(check, 5 * 60_000)
    return () => window.clearInterval(id)
  }, [data.appointments, data.settings.reminders.appointments, update])
}
