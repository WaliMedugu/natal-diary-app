/**
 * Pregnancy maths. Everything is derived from the estimated due date (EDD),
 * which is what Nigerian antenatal cards record. Naegele's rule: a pregnancy
 * is 280 days from the first day of the last menstrual period (LMP), so
 * LMP = EDD − 280 and gestational age = today − LMP.
 */
import { addDays, daysBetween, today } from './date'

export const PREGNANCY_DAYS = 280

export interface Gestation {
  /** Completed weeks, e.g. 16 for 16w3d. Clamped to 0..42. */
  week: number
  /** Extra days past the completed week, 0..6. */
  day: number
  /** Total days since LMP. */
  totalDays: number
  /** Days until the due date (negative once overdue). */
  daysToGo: number
  trimester: 1 | 2 | 3
  /** 0..1 progress through the 280 days. */
  progress: number
  /** True once the due date has passed by more than two weeks — treat as delivered. */
  likelyDelivered: boolean
}

export function lmpFromEdd(edd: string): string {
  return addDays(edd, -PREGNANCY_DAYS)
}

export function eddFromLmp(lmp: string): string {
  return addDays(lmp, PREGNANCY_DAYS)
}

export function trimesterForWeek(week: number): 1 | 2 | 3 {
  // Figma: Trimester 1 = weeks 1–12, 2 = 13–27, 3 = 28–40
  if (week < 13) return 1
  if (week < 28) return 2
  return 3
}

export function gestation(edd: string, on: string = today()): Gestation {
  const totalDays = Math.max(0, daysBetween(lmpFromEdd(edd), on))
  const week = Math.min(42, Math.floor(totalDays / 7))
  const daysToGo = daysBetween(on, edd)
  return {
    week,
    day: totalDays % 7,
    totalDays,
    daysToGo,
    trimester: trimesterForWeek(week),
    progress: Math.min(1, totalDays / PREGNANCY_DAYS),
    likelyDelivered: daysToGo < -14,
  }
}

/** Basic sanity check for an EDD typed during onboarding. */
export function validateEdd(edd: string, on: string = today()): string | null {
  if (!edd) return 'Please add your estimated due date.'
  const toGo = daysBetween(on, edd)
  if (toGo > PREGNANCY_DAYS) return 'That date is more than 40 weeks away — please double-check it.'
  if (toGo < -60) return 'That date is over two months ago. If baby has arrived, congratulations! Add the date you were given anyway.'
  return null
}

/* ------------------------------------------------------------------ */
/* Week-by-week baby development                                       */
/* ------------------------------------------------------------------ */

export interface WeekInfo {
  week: number
  /** Comparison object — chosen to be familiar in Nigeria where possible. */
  size: string
  /** Length in cm: crown–rump until week 20, crown–heel after. */
  lengthCm: number
  weightG: number
  facts: [string, string, string]
}

const W = (
  week: number, size: string, lengthCm: number, weightG: number,
  a: string, b: string, c: string,
): WeekInfo => ({ week, size, lengthCm, weightG, facts: [a, b, c] })

export const WEEKS: WeekInfo[] = [
  W(4, 'a poppy seed', 0.1, 0, 'Your baby has just implanted in the wall of your womb.', 'The placenta and amniotic sac are beginning to form.', 'A missed period is often the very first sign.'),
  W(5, 'a sesame seed', 0.2, 0, 'The neural tube — the start of the brain and spine — is forming.', 'Folic acid matters most right now: 400 mcg every day.', 'A tiny heart is starting to take shape.'),
  W(6, 'a lentil', 0.4, 0, 'A flicker of a heartbeat may be seen on an early scan.', 'Little buds that will become arms and legs appear.', 'Morning sickness often starts around now.'),
  W(7, 'a blueberry', 1, 0, 'The brain is growing very quickly this week.', 'Tiny hands and feet are forming, still paddle-shaped.', 'Eat small, frequent meals if nausea is strong.'),
  W(8, 'a bean seed', 1.6, 1, 'Baby has started making small movements you cannot feel yet.', 'Eyelids, ears and the tip of the nose are forming.', 'Book your first antenatal (booking) visit if you have not yet.'),
  W(9, 'a grape', 2.3, 2, 'All the major organs have started to develop.', 'Fingers and toes are separating.', 'Tiredness is very common — rest when you can.'),
  W(10, 'a kumquat', 3.1, 4, 'Baby is now called a fetus, no longer an embryo.', 'Tiny tooth buds are forming under the gums.', 'Your booking visit will include blood tests and your blood pressure.'),
  W(11, 'a fig', 4.1, 7, 'Baby can open and close tiny fists.', 'Hair follicles are forming on the scalp.', 'Keep taking folic acid and iron as your clinic advises.'),
  W(12, 'a lime', 5.4, 14, 'Reflexes are developing — baby may jump if your belly is pressed.', 'The kidneys are starting to make urine.', 'For many mothers, nausea begins to ease from now.'),
  W(13, 'a pea pod', 7.4, 23, 'Fingerprints are forming on tiny fingertips.', 'Vocal cords are developing.', 'This is the last week of your first trimester.'),
  W(14, 'a lemon', 8.7, 43, 'Baby can squint, frown and make faces.', 'A fine, soft hair called lanugo covers the body.', 'Welcome to the second trimester — often the gentlest stretch.'),
  W(15, 'an apple', 10.1, 70, 'Baby can sense light through closed eyelids.', 'Bones are hardening and becoming visible on scans.', 'Iron-rich meals like beans, ugu and liver help prevent anaemia.'),
  W(16, 'an avocado', 11.6, 100, 'Tiny fingernails are forming.', 'Baby can hear muffled sounds — including your voice.', 'Many mothers feel the first flutters between weeks 16 and 22.'),
  W(17, 'a turnip', 13, 140, 'Baby is laying down fat to keep warm after birth.', 'The umbilical cord is growing stronger and thicker.', 'Sleeping on your side becomes more comfortable from now.'),
  W(18, 'a bell pepper', 14.2, 190, 'Ears are in their final position and baby may hear your heartbeat.', 'Baby is yawning, hiccupping and stretching.', 'You may notice a darker line down your belly — it is normal.'),
  W(19, 'a tomato', 15.3, 240, 'A protective coating called vernix covers baby’s skin.', 'Senses — taste, touch, smell, hearing — are developing fast.', 'Leg cramps at night are common; stretch your calves before bed.'),
  W(20, 'a ripe plantain', 25.6, 300, 'Halfway there! Length is now measured head to heel.', 'Your anatomy scan may happen around now.', 'Baby swallows amniotic fluid to practise digestion.'),
  W(21, 'a carrot', 26.7, 360, 'Movements are getting stronger and more regular.', 'Eyebrows and eyelids are fully formed.', 'Keep drinking plenty of clean water through the day.'),
  W(22, 'a large sweet potato', 27.8, 430, 'Baby looks like a tiny newborn now.', 'The sense of touch is developing — baby may stroke their face.', 'Mild swelling of feet by evening is common. Sudden swelling is not.'),
  W(23, 'a mango', 28.9, 501, 'Baby can feel you move and may respond to music.', 'Lungs are developing tiny air sacs.', 'Ask your clinic about tetanus-diphtheria (Td) vaccination.'),
  W(24, 'a corn cob (agbado)', 30, 600, 'Baby’s face is almost fully formed.', 'Babies born from now have a chance of survival with special care.', 'Your clinic may check your blood sugar for gestational diabetes.'),
  W(25, 'a cucumber', 34.6, 660, 'Baby is gaining weight and filling out.', 'Hands are fully developed and can grasp.', 'Back pain is common — wear flat, supportive shoes.'),
  W(26, 'a bunch of spring onions', 35.6, 760, 'Eyes are beginning to open.', 'Baby responds to voices and loud sounds.', 'Your next antenatal contact is due around now.'),
  W(27, 'a cauliflower', 36.6, 875, 'Baby is sleeping and waking on a regular pattern.', 'The brain is very active.', 'Last week of the second trimester — you are doing so well.'),
  W(28, 'an aubergine', 37.6, 1000, 'Welcome to the third trimester. Baby can blink.', 'Start paying attention to baby’s usual pattern of movements.', 'Your clinic may give you anti-malaria medicine (IPTp) at visits.'),
  W(29, 'a butternut squash', 38.6, 1150, 'Muscles and lungs keep maturing.', 'Baby is getting stronger — kicks may be quite firm.', 'Heartburn may return as baby pushes up on your stomach.'),
  W(30, 'a cabbage', 39.9, 1300, 'Baby’s brain is forming more folds and grooves.', 'Lanugo hair is starting to fall away.', 'Sleep under an insecticide-treated mosquito net every night.'),
  W(31, 'a coconut', 41.1, 1500, 'Baby can turn their head from side to side.', 'All five senses are now working.', 'Start thinking about your birth plan and who will come with you.'),
  W(32, 'a pawpaw', 42.4, 1700, 'Toenails and fingernails are fully grown.', 'Baby is practising breathing movements.', 'Pack your hospital bag gradually from now.'),
  W(33, 'a pineapple', 43.7, 1900, 'Bones are hardening, though the skull stays soft for birth.', 'Baby’s immune system is developing.', 'If you feel fewer movements than usual, call your clinic the same day.'),
  W(34, 'a soursop', 45, 2100, 'The central nervous system is maturing.', 'Baby is putting on about 200 g a week.', 'Ask your midwife what signs of labour to look out for.'),
  W(35, 'a honeydew melon', 46.2, 2400, 'Kidneys are fully developed.', 'There is less room to move — kicks may feel like rolls.', 'Rest often. Your body is doing heavy work.'),
  W(36, 'a head of lettuce', 47.4, 2600, 'Baby may be moving head-down into position.', 'Cheeks are filling out with fat.', 'From now, antenatal contacts are usually every two weeks.'),
  W(37, 'a bunch of ugu leaves', 48.6, 2900, 'Baby is considered early term.', 'Baby is practising sucking and gripping.', 'Keep your hospital bag and transport plan ready.'),
  W(38, 'a stalk of sugarcane', 49.8, 3100, 'Organs are ready for life outside the womb.', 'Baby has a firm grasp.', 'Know the way to the hospital and keep your card with you.'),
  W(39, 'a small watermelon', 50.7, 3300, 'Baby is full term.', 'The brain is still growing quickly.', 'Watch for regular contractions, waters breaking or bleeding.'),
  W(40, 'a small pumpkin', 51.2, 3500, 'Your due date! Only about 1 in 20 babies arrive exactly on it.', 'Baby is ready to meet you.', 'If you pass 41 weeks, your clinic will discuss next steps with you.'),
]

export function weekInfo(week: number): WeekInfo {
  const w = Math.min(40, Math.max(4, week))
  return WEEKS.find((x) => x.week === w)!
}

const SIZE_LABEL: Record<number, string> = {
  22: 'Sweet potato-sized', 24: 'Corn-sized', 26: 'Spring onion-sized', 37: 'Ugu-sized', 4: 'Poppy seed-sized', 5: 'Sesame seed-sized', 8: 'Bean-sized', 13: 'Pea pod-sized',
}

/** "Corn-sized", "Pepper-sized" — the short label on My Journey. */
export function sizeLabel(info: WeekInfo): string {
  if (SIZE_LABEL[info.week]) return SIZE_LABEL[info.week]
  const noun = info.size.replace(/\(.*\)/, '').trim().split(/\s+/).pop() ?? ''
  return `${noun.charAt(0).toUpperCase()}${noun.slice(1)}-sized`
}

export function formatWeight(g: number): string {
  if (g <= 0) return 'Less than 1 g'
  if (g < 1000) return `${g} g`
  return `${(g / 1000).toFixed(g % 1000 === 0 ? 0 : 1)} kg`
}

/* ------------------------------------------------------------------ */
/* Weight gain guidance (IOM 2009, used by WHO-aligned clinics)        */
/* ------------------------------------------------------------------ */

export type BmiBand = 'under' | 'normal' | 'over' | 'obese'

export function bmi(heightCm?: number, weightKg?: number): number | null {
  if (!heightCm || !weightKg) return null
  const m = heightCm / 100
  return weightKg / (m * m)
}

export function bmiBand(value: number): BmiBand {
  if (value < 18.5) return 'under'
  if (value < 25) return 'normal'
  if (value < 30) return 'over'
  return 'obese'
}

/** Recommended total gain range (kg) by BMI band, and weekly rate after week 13. */
const GAIN: Record<BmiBand, { total: [number, number]; weekly: [number, number] }> = {
  under: { total: [12.5, 18], weekly: [0.44, 0.58] },
  normal: { total: [11.5, 16], weekly: [0.35, 0.5] },
  over: { total: [7, 11.5], weekly: [0.23, 0.33] },
  obese: { total: [5, 9], weekly: [0.17, 0.27] },
}

/** Expected cumulative gain range at a given week. First trimester: 0.5–2 kg. */
export function expectedGain(week: number, band: BmiBand): [number, number] {
  if (week <= 13) return [0, 2 * (week / 13)]
  const { weekly } = GAIN[band]
  const extra = week - 13
  return [0.5 + weekly[0] * extra, 2 + weekly[1] * extra]
}

export function gainStatus(gain: number, week: number, band: BmiBand): 'below' | 'on track' | 'above' {
  const [lo, hi] = expectedGain(week, band)
  if (gain < lo - 0.5) return 'below'
  if (gain > hi + 0.5) return 'above'
  return 'on track'
}

export function totalGainRange(band: BmiBand) {
  return GAIN[band].total
}

export const TRIMESTER_GREETING: Record<1 | 2 | 3, string> = {
  1: 'Welcome to the first trimester — a quiet, important beginning.',
  2: 'Hello, second trimester — often the gentlest, glowiest chapter of all.',
  3: 'The third trimester — the home stretch. Almost in your arms.',
}
