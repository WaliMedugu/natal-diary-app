/**
 * Static health content. Plain-language, general guidance aligned with WHO
 * antenatal recommendations and Nigeria's National Programme on Immunization.
 * It is NOT a substitute for a clinician — every screen that shows this says so.
 *
 * Kept as data (not JSX) so a clinician reviewer can edit it without touching UI.
 */

/* ------------------------------------------------------------------ */
/* Symptoms                                                            */
/* ------------------------------------------------------------------ */

export type Trimester = 1 | 2 | 3

export type SymptomCategory = 'Body' | 'Digestion' | 'Sleep' | 'Skin' | 'Warning sign'

export interface SymptomInfo {
  id: string
  name: string
  category: SymptomCategory
  trimesters: Trimester[]
  /** Card description (Figma: one or two short lines). */
  text: string
  /** Dashboard "Possible symptoms this trimester" subtitle. */
  short: string
  /** What usually helps. */
  care: string
  /** When to stop self-care and call the clinic. */
  callIf: string
  /** Red-flag symptoms always deserve a same-day call. */
  redFlag?: boolean
}

export const SYMPTOMS: SymptomInfo[] = [
  { id: 'back', name: 'Back pain', category: 'Body', trimesters: [2, 3], short: 'Common in week 20 – 28', text: 'Lower back aches as your bump grows and posture changes.', care: 'Flat shoes, bend at the knees, a warm compress, and sleep on your side with a pillow between your knees.', callIf: 'Pain comes in regular waves, or comes with fever, bleeding or pain when passing urine.' },
  { id: 'swelling', name: 'Swollen feet & ankles', category: 'Body', trimesters: [2, 3], short: 'Mild swelling is normal', text: 'Mild puffiness by evening, worse in hot weather.', care: 'Put your feet up, avoid standing for long periods, drink water.', callIf: 'Your face or hands swell suddenly, or swelling comes with a headache — get your blood pressure checked.' },
  { id: 'braxton', name: 'Braxton Hicks', category: 'Digestion', trimesters: [2, 3], short: 'Practice contractions', text: 'Painless, irregular tightening of the bump. Practice contractions.', care: 'Change position, drink water, rest.', callIf: 'Tightenings become regular, stronger and closer together — especially before 37 weeks.' },
  { id: 'stretch', name: 'Stretch marks', category: 'Skin', trimesters: [2, 3], short: 'Pink or dark streaks', text: 'Pink or dark streaks on belly, hips or breasts.', care: 'Keep skin moisturised with shea butter or a plain cream. They fade with time after birth.', callIf: 'Your skin is very itchy, especially on the palms and soles — this can be a liver condition.' },
  { id: 'sleep', name: 'Trouble sleeping', category: 'Sleep', trimesters: [2, 3], short: 'Hard to get comfortable', text: 'Hard to get comfortable, frequent trips to the toilet.', care: 'Sleep on your side, use pillows for support, keep a calm bedtime routine.', callIf: 'You feel low, hopeless or anxious most days.' },
  { id: 'severe-headache', name: 'Severe headache & blurred vision', category: 'Warning sign', trimesters: [2, 3], redFlag: true, short: 'Get checked the same day', text: 'Could be a sign of pre-eclampsia. Get checked the same day.', care: 'Do not wait for it to pass.', callIf: 'Always — go to hospital now. Pre-eclampsia is a leading cause of maternal deaths in Nigeria and is treatable when caught early.' },
  { id: 'cramps', name: 'Leg cramps', category: 'Body', trimesters: [2, 3], short: 'Often at night', text: 'Sudden tight cramps, often at night. Gentle stretching helps.', care: 'Stretch your calves before bed, stay hydrated, walk daily.', callIf: 'One leg is swollen, red, warm and painful — this can be a blood clot.' },
  { id: 'heartburn', name: 'Heartburn', category: 'Digestion', trimesters: [2, 3], short: 'After heavy meals', text: 'A burning feeling after meals; smaller, slower meals help.', care: 'Eat smaller meals, avoid pepper-heavy and oily food late at night, stay upright after eating.', callIf: 'Pain is severe, high under the ribs, or comes with headache or vision changes.' },
  { id: 'constipation', name: 'Constipation', category: 'Digestion', trimesters: [1, 2, 3], short: 'Iron tablets can add to it', text: 'Hormones slow digestion, and iron tablets can add to it.', care: 'More water, fruit, vegetables, beans and whole grains; gentle daily walks.', callIf: 'You have bleeding from the back passage or severe tummy pain.' },
  { id: 'nausea', name: 'Nausea', category: 'Digestion', trimesters: [1, 2], short: 'Often in the morning', text: 'Often strongest in the morning; ginger tea and dry crackers help.', care: 'Eat small meals every 2–3 hours, sip cold water, try ginger, avoid strong smells and oily food.', callIf: 'You cannot keep any food or fluids down for 24 hours, or you feel dizzy and pass very little urine.' },
  { id: 'vomiting', name: 'Severe vomiting', category: 'Digestion', trimesters: [1, 2], short: 'More than morning sickness', text: 'Vomiting many times a day is more than ordinary morning sickness.', care: 'Sip fluids little and often; oral rehydration salts can help.', callIf: 'You vomit more than 3–4 times a day or cannot keep water down — this can cause dehydration.' },
  { id: 'fatigue', name: 'Fatigue', category: 'Sleep', trimesters: [1, 3], short: 'Rest when you can', text: 'A heavy, bone-deep tiredness as your body works hard.', care: 'Rest when you can, go to bed earlier, and eat iron-rich foods.', callIf: 'Tiredness comes with breathlessness, a racing heart or very pale skin (signs of anaemia).' },
  { id: 'breast', name: 'Breast tenderness', category: 'Body', trimesters: [1], short: 'Comes and goes', text: 'Sensitivity comes and goes as hormones change.', care: 'A soft, supportive bra (including at night) helps.', callIf: 'One area becomes red, hot and painful with fever.' },
  { id: 'itching', name: 'Itchy skin', category: 'Skin', trimesters: [2, 3], short: 'Stretching skin itches', text: 'Mild itching as your skin stretches over the bump.', care: 'Loose cotton clothes, cool showers and an unscented moisturiser.', callIf: 'Itching is intense, worse at night, or on your palms and soles.' },
  { id: 'mood', name: 'Low mood or worry', category: 'Sleep', trimesters: [1, 2, 3], short: 'Your feelings matter', text: 'Feeling anxious, tearful or low between visits.', care: 'Talk to someone you trust, rest, get some daylight and gentle movement.', callIf: 'You feel hopeless or anxious most days for two weeks, or have thoughts of harming yourself.' },
  // Red flags — always same-day care.
  { id: 'bleeding', name: 'Vaginal bleeding', category: 'Warning sign', trimesters: [1, 2, 3], redFlag: true, short: 'Always get checked', text: 'Any bleeding in pregnancy should be checked straight away.', care: 'Lie down, use a pad (not a tampon) and note how much you are losing.', callIf: 'Always — call your clinic or go to hospital now.' },
  { id: 'reduced-movement', name: 'Reduced baby movement', category: 'Warning sign', trimesters: [2, 3], redFlag: true, short: 'Act the same day', text: 'Fewer or weaker movements than your baby’s usual pattern.', care: 'Lie on your left side and focus on movements for up to 2 hours.', callIf: 'Fewer than 10 movements in 2 hours, or movements feel weaker than usual — go to hospital today.' },
  { id: 'fever', name: 'Fever or chills', category: 'Warning sign', trimesters: [1, 2, 3], redFlag: true, short: 'Get tested for malaria', text: 'Fever in pregnancy may be malaria or an infection.', care: 'Drink fluids. Do not self-treat malaria without a test.', callIf: 'Temperature is 38 °C or higher — get tested and treated the same day.' },
  { id: 'waters', name: 'Fluid leaking', category: 'Warning sign', trimesters: [2, 3], redFlag: true, short: 'Your waters may have broken', text: 'A gush or trickle of fluid may mean your waters have broken.', care: 'Use a pad and note the colour of the fluid.', callIf: 'Always — go to hospital, especially before 37 weeks or if the fluid is green or brown.' },
  { id: 'belly-pain', name: 'Severe belly pain', category: 'Warning sign', trimesters: [1, 2, 3], redFlag: true, short: 'Never wait it out', text: 'Strong or constant pain in the abdomen is never something to wait out.', care: 'Stop and rest while you arrange to be seen.', callIf: 'Always — go to hospital now.' },
  { id: 'fits', name: 'Fits or fainting', category: 'Warning sign', trimesters: [1, 2, 3], redFlag: true, short: 'Emergency — call 112', text: 'Convulsions or loss of consciousness are an emergency.', care: 'Someone with you should call for help immediately.', callIf: 'Always — call 112 or go to the nearest hospital now.' },
]

export const RED_FLAG_IDS = SYMPTOMS.filter((s) => s.redFlag).map((s) => s.id)

export function symptomById(id: string) {
  return SYMPTOMS.find((s) => s.id === id)
}

/* ------------------------------------------------------------------ */
/* Tips, checklists and daily activities                               */
/* ------------------------------------------------------------------ */

export const TRIMESTER_INFO: Record<Trimester, { name: string; weeks: string; range: [number, number]; text: string }> = {
  1: { name: 'First trimester', weeks: 'Weeks 1 – 12', range: [1, 12], text: 'Organs form, morning sickness peaks. Folic acid and early booking matter most.' },
  2: { name: 'Second trimester', weeks: 'Weeks 13 – 27', range: [13, 27], text: 'Energy returns, bump shows, and you’ll feel your baby move. Anatomy scan happens here.' },
  3: { name: 'Third trimester', weeks: 'Weeks 28 – 40', range: [28, 40], text: 'Baby gains weight and gets into position. Prepare your hospital bag and birth plan.' },
}

export type TipIcon = 'shield' | 'moon' | 'heart' | 'drop' | 'bowl' | 'sparkle' | 'walk' | 'pill'

export const TIPS: Record<Trimester, { title: string; text: string; icon: TipIcon }[]> = {
  1: [
    { title: 'Take folic acid daily', text: 'It protects your baby’s brain and spine as they form.', icon: 'pill' },
    { title: 'Book your first visit', text: 'Aim to be seen at the antenatal clinic before 12 weeks.', icon: 'heart' },
    { title: 'Small, frequent meals', text: 'An empty stomach often makes nausea worse.', icon: 'bowl' },
    { title: 'Stay hydrated', text: 'Aim for 8 – 10 cups of water, more in the heat.', icon: 'drop' },
  ],
  2: [
    { title: 'Sleep under a treated net', text: 'Malaria is riskier in pregnancy. Ask about your IPTp doses at ANC.', icon: 'shield' },
    { title: 'Sleep on your left side', text: 'It improves blood flow to your baby and kidneys.', icon: 'moon' },
    { title: 'Count kicks daily', text: 'Get to know your baby’s movement pattern from now.', icon: 'heart' },
    { title: 'Stay hydrated', text: 'Aim for 8 – 10 cups of water, more in the heat.', icon: 'drop' },
  ],
  3: [
    { title: 'Count kicks daily', text: 'Act the same day if your baby moves less than usual.', icon: 'heart' },
    { title: 'Sleep on your left side', text: 'Side-sleeping is safer for your baby from 28 weeks.', icon: 'moon' },
    { title: 'Sleep under a treated net', text: 'Keep protecting yourself from malaria every night.', icon: 'shield' },
    { title: 'Pack your hospital bag', text: 'Antenatal card, wrappers, pads and baby’s first clothes.', icon: 'sparkle' },
  ],
}

/** One piece of advice per day, rotated by date. */
export const DAILY_ADVICE: { title: string; text: string; tag: string; icon: TipIcon }[] = [
  { title: 'Boost your iron, the Naija way', text: 'Add ugu (fluted pumpkin), spinach (efo tete), beans and liver to your meals this week. Pair them with oranges or tomatoes to help your body absorb iron.', tag: 'Nutrition', icon: 'bowl' },
  { title: 'Keep a bottle of water close', text: 'Lagos heat makes you lose water fast. Sip through the day and aim for 8 – 10 cups — pale yellow urine is a good sign.', tag: 'Hydration', icon: 'drop' },
  { title: 'Protect yourself from malaria', text: 'Sleep under a treated net every night and ask about your IPTp doses at each antenatal visit. Fever needs a test the same day.', tag: 'Prevention', icon: 'shield' },
  { title: 'A gentle walk counts', text: 'Twenty minutes of walking most days eases back pain, lifts your mood and helps you sleep better.', tag: 'Movement', icon: 'walk' },
  { title: 'Rest is productive too', text: 'Put your feet up for a few minutes after lunch. Lying on your left side helps blood flow to your baby.', tag: 'Rest', icon: 'moon' },
  { title: 'Calcium for strong bones', text: 'Milk, yoghurt, crayfish and small fish eaten with their bones help build your baby’s bones and protect yours.', tag: 'Nutrition', icon: 'bowl' },
  { title: 'Take your tablets with water', text: 'Iron and folic acid work best with water or orange juice — tea and coffee block iron absorption.', tag: 'Medication', icon: 'pill' },
]

export interface ChecklistItem { id: string; title: string; text: string }

export const CHECKLISTS: Record<Trimester, ChecklistItem[]> = {
  1: [
    { id: 't1-booking', title: 'Book your first antenatal visit', text: 'Aim to be seen before 12 weeks.' },
    { id: 't1-folic', title: 'Take daily folic acid', text: 'As prescribed by your clinic — every day.' },
    { id: 't1-tests', title: 'Do your booking blood tests', text: 'HIV, hepatitis B, blood group, genotype and haemoglobin.' },
    { id: 't1-net', title: 'Get an insecticide-treated net', text: 'Many antenatal clinics give them free.' },
    { id: 't1-share', title: 'Tell someone you trust', text: 'Support makes the early weeks easier.' },
  ],
  2: [
    { id: 't2-gtt', title: 'Book glucose tolerance test', text: 'Usually between 24 and 28 weeks.' },
    { id: 't2-iron', title: 'Take daily iron and folic acid', text: 'With water or orange juice.' },
    { id: 't2-iptp', title: 'Ask about IPTp malaria dose at ANC', text: 'Given at antenatal visits from the second trimester.' },
    { id: 't2-kicks', title: 'Start a kick-count habit', text: 'Learn your baby’s pattern from now.' },
    { id: 't2-save', title: 'Begin saving for hospital delivery costs', text: 'A little each week adds up.' },
  ],
  3: [
    { id: 't3-bag', title: 'Pack your hospital bag', text: 'Include your antenatal card and baby’s first clothes.' },
    { id: 't3-plan', title: 'Make a birth and transport plan', text: 'Who drives? Which hospital? Keep money aside.' },
    { id: 't3-kicks', title: 'Count kicks every day', text: 'Act the same day if movements change.' },
    { id: 't3-blood', title: 'Line up a blood donor', text: 'Many hospitals ask families to identify a donor in advance.' },
    { id: 't3-feeding', title: 'Learn about breastfeeding', text: 'Ask your midwife about the first hour after birth.' },
  ],
}

export interface Activity { id: string; title: string; when: string; icon: 'pill' | 'water' | 'walk' | 'moon'; reminder?: 'medication' | 'hydration' | 'sleep' }

export const DAILY_ACTIVITIES: Activity[] = [
  { id: 'vitamins', title: 'Prenatal vitamins', when: '8:00 AM', icon: 'pill', reminder: 'medication' },
  { id: 'water', title: 'Drink 2.5 L of water', when: 'All day', icon: 'water', reminder: 'hydration' },
  { id: 'walk', title: 'Gentle 30-min walk', when: '6:00 PM', icon: 'walk' },
  { id: 'sleep', title: 'Sleep on your side', when: 'Tonight', icon: 'moon', reminder: 'sleep' },
]

/* ------------------------------------------------------------------ */
/* Schedules                                                           */
/* ------------------------------------------------------------------ */

/** WHO 2016: at least eight antenatal contacts. Week = gestational week. */
export const ANC_SCHEDULE: { week: number; title: string; notes: string }[] = [
  { week: 12, title: 'First antenatal contact (booking)', notes: 'Blood pressure, weight, blood tests (HIV, hepatitis B, genotype, blood group, haemoglobin), urine test.' },
  { week: 20, title: 'Second antenatal contact', notes: 'Anatomy scan, blood pressure, first dose of IPTp anti-malaria if due.' },
  { week: 26, title: 'Third antenatal contact', notes: 'Blood pressure, growth check, blood sugar screening.' },
  { week: 30, title: 'Fourth antenatal contact', notes: 'Blood pressure, haemoglobin, baby’s growth and heartbeat.' },
  { week: 34, title: 'Fifth antenatal contact', notes: 'Blood pressure, baby’s position, birth plan discussion.' },
  { week: 36, title: 'Sixth antenatal contact', notes: 'Baby’s position, signs of labour, hospital bag check.' },
  { week: 38, title: 'Seventh antenatal contact', notes: 'Blood pressure, baby’s movements and position.' },
  { week: 40, title: 'Eighth antenatal contact', notes: 'Due date review and next steps if labour has not started.' },
]

export interface Vaccine { id: string; name: string; protects: string }
export interface VaccineVisit { id: string; label: string; ageDays: number; vaccines: Vaccine[] }

/** Nigeria National Programme on Immunization routine schedule (simplified). */
export const IMMUNISATION_SCHEDULE: VaccineVisit[] = [
  { id: 'birth', label: 'At birth', ageDays: 0, vaccines: [
    { id: 'bcg', name: 'BCG', protects: 'Tuberculosis' },
    { id: 'opv0', name: 'OPV 0', protects: 'Polio' },
    { id: 'hepb0', name: 'Hepatitis B (birth dose)', protects: 'Hepatitis B' },
  ] },
  { id: '6w', label: '6 weeks', ageDays: 42, vaccines: [
    { id: 'penta1', name: 'Pentavalent 1', protects: 'Diphtheria, tetanus, whooping cough, hepatitis B, Hib' },
    { id: 'pcv1', name: 'PCV 1', protects: 'Pneumonia and meningitis' },
    { id: 'opv1', name: 'OPV 1', protects: 'Polio' },
    { id: 'rota1', name: 'Rotavirus 1', protects: 'Severe diarrhoea' },
    { id: 'ipv1', name: 'IPV 1', protects: 'Polio' },
  ] },
  { id: '10w', label: '10 weeks', ageDays: 70, vaccines: [
    { id: 'penta2', name: 'Pentavalent 2', protects: 'Diphtheria, tetanus, whooping cough, hepatitis B, Hib' },
    { id: 'pcv2', name: 'PCV 2', protects: 'Pneumonia and meningitis' },
    { id: 'opv2', name: 'OPV 2', protects: 'Polio' },
    { id: 'rota2', name: 'Rotavirus 2', protects: 'Severe diarrhoea' },
  ] },
  { id: '14w', label: '14 weeks', ageDays: 98, vaccines: [
    { id: 'penta3', name: 'Pentavalent 3', protects: 'Diphtheria, tetanus, whooping cough, hepatitis B, Hib' },
    { id: 'pcv3', name: 'PCV 3', protects: 'Pneumonia and meningitis' },
    { id: 'opv3', name: 'OPV 3', protects: 'Polio' },
    { id: 'rota3', name: 'Rotavirus 3', protects: 'Severe diarrhoea' },
    { id: 'ipv2', name: 'IPV 2', protects: 'Polio' },
  ] },
  { id: '6m', label: '6 months', ageDays: 183, vaccines: [
    { id: 'vita1', name: 'Vitamin A (1st dose)', protects: 'Healthy eyes and immunity' },
  ] },
  { id: '9m', label: '9 months', ageDays: 274, vaccines: [
    { id: 'mcv1', name: 'Measles 1', protects: 'Measles' },
    { id: 'yf', name: 'Yellow fever', protects: 'Yellow fever' },
    { id: 'mena', name: 'Meningitis A', protects: 'Meningitis' },
  ] },
  { id: '15m', label: '15 months', ageDays: 457, vaccines: [
    { id: 'mcv2', name: 'Measles 2', protects: 'Measles' },
  ] },
]

/* ------------------------------------------------------------------ */
/* Articles                                                            */
/* ------------------------------------------------------------------ */

export type ArticleTag = 'Pregnancy' | 'Nutrition' | 'Labour & birth' | 'Newborn care' | 'Mental wellbeing'
export type ArticleImage = 'food' | 'movements' | 'checklist' | 'feeding'

export interface Article {
  id: string
  title: string
  tag: ArticleTag
  minutes: number
  summary: string
  trimesters: Trimester[]
  body: string[]
  image: ArticleImage
  /** Source line, e.g. "NHS · Healthy eating in pregnancy" */
  source: string
}

export const ARTICLES: Article[] = [
  {
    id: 'nourishing', title: 'Nourishing you.\nNurturing your little one.', tag: 'Nutrition', minutes: 5, trimesters: [1, 2, 3],
    image: 'food', source: 'NHS · Healthy eating in pregnancy',
    summary: 'Simple ways to build balanced meals and support your energy through the second trimester.',
    body: [
      'You do not need special or expensive food to have a healthy pregnancy. Familiar Nigerian meals already carry most of what you and your baby need — the trick is variety and balance.',
      'Aim for a plate that is half vegetables (ugu, efo, okra, garden egg, carrots), a quarter protein (beans, fish, eggs, chicken, moi moi) and a quarter starch (rice, yam, plantain, whole-grain bread, garri in moderation).',
      'Iron prevents anaemia, which is very common in pregnancy. Good sources: beans, liver, dark leafy greens and red meat. Eating them with vitamin C (oranges, tomatoes, pepper) helps your body absorb the iron.',
      'Calcium builds your baby’s bones: milk, yoghurt, small fish eaten with bones (like sardines or crayfish) and leafy greens.',
      'Drink plenty of clean, safe water — about 8 to 10 cups a day, more in the heat.',
      'Limit sugary drinks, very salty food, raw or undercooked meat and eggs, and unpasteurised milk. Avoid alcohol completely.',
    ],
  },
  {
    id: 'nutrients', title: "A belly's best nutrients", tag: 'Nutrition', minutes: 4, trimesters: [1, 2],
    image: 'food', source: 'NHS · Vitamins and nutrition',
    summary: 'Iron, folate, calcium — the quiet heroes of every trimester.',
    body: [
      'Folic acid (folate) protects against problems with the baby’s brain and spine. It matters most in the first 12 weeks — take it every day as your clinic advises.',
      'Iron carries oxygen to your baby. Your clinic will likely give you iron tablets (often combined with folic acid). Take them with water or orange juice, not tea, which blocks absorption.',
      'Iodine supports brain development — using iodised salt in moderation is enough for most people.',
      'Protein is the building block of every cell. Beans, groundnuts, eggs and fish are affordable, excellent sources.',
    ],
  },
  {
    id: 'meal-checklist', title: 'Your trimester-wise meal checklist', tag: 'Nutrition', minutes: 5, trimesters: [1, 2, 3],
    image: 'food', source: 'WHO · Healthy diet',
    summary: 'Simple, nourishing plates you can plan a week at a time.',
    body: [
      'First trimester: if nausea is strong, focus on what stays down. Dry crackers, pap (ogi) with milk, boiled yam, bananas and ginger tea are gentle starts.',
      'Second trimester: your appetite often returns. Add an extra small meal or snack each day — a boiled egg, groundnuts, a fruit or a bowl of beans.',
      'Third trimester: baby presses on your stomach. Eat smaller meals more often and avoid heavy, oily food late at night to ease heartburn.',
      'Every week: aim for beans or lentils at least three times, leafy greens daily, fruit daily, and fish twice.',
    ],
  },
  {
    id: 'eating-for-two', title: 'Eating for two, the right way', tag: 'Nutrition', minutes: 3, trimesters: [2, 3],
    image: 'food', source: 'NHS · Eating well',
    summary: 'What “eating for two” really means — and what it doesn’t.',
    body: [
      'You do not need to eat double. In the first trimester you need no extra food at all. In the second, about one extra small meal a day; in the third, a little more.',
      'What changes is quality: your body needs more iron, protein, calcium and folate, not more sugar or oil.',
      'If you are worried about your weight gain — too much or too little — your Natal Diary dashboard shows a guide based on your pre-pregnancy weight. Talk to your clinic about it at your next visit.',
    ],
  },
  {
    id: 'walking', title: 'Gentle movement for every trimester', tag: 'Pregnancy', minutes: 4, trimesters: [1, 2, 3],
    image: 'movements', source: 'WHO · Physical activity in pregnancy',
    summary: 'Walking, stretching and breathing that keep aches away.',
    body: [
      'WHO recommends at least 150 minutes of moderate activity per week in pregnancy — that is just over 20 minutes a day. A brisk walk counts.',
      'Good choices: walking, gentle stretching, swimming, prenatal yoga and household tasks done at a comfortable pace.',
      'Avoid: contact sports, heavy lifting, activities with a risk of falling, and lying flat on your back for long periods after the first trimester.',
      'Stop and call your clinic if you feel dizzy, have chest pain, bleeding, fluid leaking or painful contractions while exercising.',
    ],
  },
  {
    id: 'sleep', title: 'Sleeping well with a growing bump', tag: 'Pregnancy', minutes: 4, trimesters: [2, 3],
    image: 'movements', source: 'NHS · Sleeping position',
    summary: 'Side-sleeping, pillows and calm evenings for better rest.',
    body: [
      'From about 28 weeks, going to sleep on your side (either side) is safer than on your back, which can reduce blood flow to your baby.',
      'A pillow between your knees and another behind your back makes side-sleeping much more comfortable.',
      'Keep a simple routine: a warm bath, light dinner a few hours before bed, and screens off half an hour before sleep.',
      'Always sleep under an insecticide-treated mosquito net.',
    ],
  },
  {
    id: 'feelings', title: 'Your feelings matter too', tag: 'Mental wellbeing', minutes: 5, trimesters: [1, 2, 3],
    image: 'checklist', source: 'NHS · Mental health in pregnancy',
    summary: 'Worry, joy and everything in between — and when to ask for help.',
    body: [
      'It is normal to feel excited one day and anxious the next. Pregnancy changes your hormones, your body and your plans.',
      'Share how you feel with someone you trust — your partner, a friend, a family member or your midwife.',
      'If you feel sad, hopeless, unable to enjoy anything, or anxious most days for more than two weeks, tell your clinic. Depression in and after pregnancy is common and treatable.',
      'If you ever have thoughts of harming yourself or your baby, seek help immediately — call 112 or go to the nearest hospital.',
    ],
  },
  {
    id: 'danger-signs', title: 'Danger signs every mother should know', tag: 'Labour & birth', minutes: 4, trimesters: [1, 2, 3],
    image: 'checklist', source: 'WHO · Antenatal care',
    summary: 'Seven signs that mean: go to hospital today, not tomorrow.',
    body: [
      'Go to hospital immediately if you have: vaginal bleeding; a severe headache with blurred vision; fits or fainting; fever of 38 °C or above; severe belly pain; fluid leaking from the vagina; or difficulty breathing.',
      'From 28 weeks, also go if your baby is moving less than usual.',
      'Keep your antenatal card, some money and a phone with credit ready, and know how you will get to hospital at any hour.',
      'You can save your hospital’s number in Natal Diary settings so the emergency button calls them directly.',
    ],
  },
  {
    id: 'kicks', title: 'A baby’s movements', tag: 'Pregnancy', minutes: 3, trimesters: [2, 3],
    image: 'movements', source: 'NHS · Your baby\'s movements',
    summary: 'Get to know your baby’s own pattern and when to contact your maternity team.',
    body: [
      'Every baby has their own pattern. From 28 weeks, get to know it — when they are usually active and how strong the movements feel.',
      'To count: lie on your left side at a time baby is usually active and count every kick, roll or flutter. Most babies make 10 movements within 2 hours, often much sooner.',
      'If movements are fewer, weaker or different from usual, do not wait until the next day. Call your clinic or go to hospital.',
      'Do not rely on a home heartbeat monitor — only a clinic check can tell you your baby is well.',
    ],
  },
  {
    id: 'newborn-vaccines', title: 'Your newborn’s first vaccines', tag: 'Newborn care', minutes: 4, trimesters: [3],
    image: 'feeding', source: 'NPHCDA · Routine immunisation',
    summary: 'What happens at birth, 6, 10 and 14 weeks — and why each visit counts.',
    body: [
      'Nigeria’s routine immunisation programme gives your baby free vaccines at government health facilities.',
      'At birth: BCG, polio (OPV 0) and hepatitis B. At 6, 10 and 14 weeks: pentavalent, pneumococcal (PCV), polio and rotavirus vaccines. At 9 months: measles, yellow fever and meningitis A.',
      'Bring your baby’s immunisation card to every visit. Natal Diary’s immunisation tracker reminds you of each due date once your baby is born.',
      'Mild fever or fussiness after vaccines is common. A high fever, fits or unusual crying for hours means you should return to the clinic.',
    ],
  },
  {
    id: 'antenatal-checklist', title: 'Your antenatal visit checklist', tag: 'Labour & birth', minutes: 4, trimesters: [1, 2, 3],
    image: 'checklist', source: 'WHO · Antenatal care',
    summary: 'Make room for your questions and know what to take to your next appointment.',
    body: [
      'Every antenatal visit is a chance to check on you and your baby — and to ask the questions on your mind. A little preparation helps you get the most from it.',
      'Bring: your antenatal card, previous scan and lab reports, your medication or iron tablets, and a list of symptoms you have logged since your last visit (Natal Diary keeps them for you).',
      'Expect: your blood pressure and weight to be checked, a urine test, your bump measured, and your baby’s heartbeat listened to. Some visits include blood tests or a scan.',
      'Ask about: your IPTp anti-malaria doses, your tetanus-diphtheria (Td) vaccine, and anything that worries you — no question is too small.',
      'Before you leave, confirm the date of your next visit and add it to your appointments.',
    ],
  },
  {
    id: 'feeding-cues', title: 'Knowing feeding cues', tag: 'Newborn care', minutes: 4, trimesters: [2, 3],
    image: 'feeding', source: 'NHS · Feeding your newborn',
    summary: 'Early signs your newborn may be hungry, and finding support with feeding.',
    body: [
      'Babies show they are hungry long before they cry. Watching for early cues makes feeding calmer for both of you.',
      'Early cues: stirring, opening the mouth, turning the head and rooting, sucking on hands or fingers.',
      'Later cues: fussing, more movement, and finally crying — try to calm your baby before offering the breast.',
      'WHO recommends starting breastfeeding within the first hour after birth and breastfeeding exclusively for six months.',
      'If feeding hurts or your baby is not gaining weight, ask your midwife or a breastfeeding counsellor for help early.',
    ],
  },
]

/** Order of the "For you" tab (Figma: featured nutrition, then movements, checklist, feeding). */
export const FOR_YOU_ORDER = ['nourishing', 'kicks', 'antenatal-checklist', 'feeding-cues']

/** Dashboard "Possible symptoms this trimester" order. */
export const DASHBOARD_SYMPTOMS = ['back', 'cramps', 'heartburn', 'swelling', 'nausea', 'fatigue', 'breast', 'constipation', 'sleep', 'braxton', 'stretch']

export function articleById(id: string) {
  return ARTICLES.find((a) => a.id === id)
}
