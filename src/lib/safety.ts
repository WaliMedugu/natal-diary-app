/**
 * Red-flag assessment: decides when a logged symptom should stop being
 * "noted in your diary" and become "please call your clinic".
 *
 * This is the single most safety-critical piece of logic in the app, so it is
 * isolated here, pure, and easy for a clinician to review line by line.
 */
import { symptomById } from './content'
import type { SymptomLog } from './store'

export type AlertLevel = 'urgent' | 'watch' | 'none'

export interface SafetyAlert {
  level: AlertLevel
  title: string
  message: string
}

const NONE: SafetyAlert = { level: 'none', title: '', message: '' }

/**
 * @param log     the entry just logged
 * @param recent  all of the mother's previous logs (newest first)
 * @param week    current gestational week
 */
export function assessLog(log: Pick<SymptomLog, 'symptomId' | 'severity' | 'mood'>, recent: SymptomLog[], week: number): SafetyAlert {
  const info = log.symptomId ? symptomById(log.symptomId) : undefined

  // 1. Anything on the WHO danger-sign list is urgent, whatever the severity.
  if (info?.redFlag) {
    return { level: 'urgent', title: `${info.name} needs care today`, message: info.callIf }
  }

  // 2. Escalation rules for everyday symptoms.
  // TODO(human): decide when an everyday symptom escalates to 'watch'.
  // Inputs available: log.severity (1–10), log.mood, week, and `recent`
  // (to spot the same symptom repeating). Return a SafetyAlert or fall through.
  const repeats = recent.filter(
    (r) => r.symptomId && r.symptomId === log.symptomId && Date.now() - r.ts < 48 * 3_600_000 && r.severity >= 5,
  ).length
  if (log.severity >= 8 || (log.severity >= 6 && log.mood === 'Unwell') || repeats >= 2) {
    return {
      level: 'watch',
      title: 'Worth a call to your clinic',
      message: info?.callIf ?? 'This sounds more uncomfortable than usual. Please call your clinic today and describe what you are feeling.',
    }
  }

  return NONE
}
