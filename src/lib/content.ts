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

export interface SymptomInfo {
  id: string
  name: string
  level: 'Common' | 'Mild' | 'Watch' | 'Urgent'
  trimesters: Trimester[]
  text: string
  /** What usually helps. */
  care: string
  /** When to stop self-care and call the clinic. */
  callIf: string
  /** Red-flag symptoms always deserve a same-day call. */
  redFlag?: boolean
}

export const SYMPTOMS: SymptomInfo[] = [
  { id: 'nausea', name: 'Nausea', level: 'Mild', trimesters: [1, 2], text: 'Often strongest in the morning; ginger tea and dry crackers are old friends.', care: 'Eat small meals every 2–3 hours, sip cold water, try ginger, avoid strong smells and oily food.', callIf: 'You cannot keep any food or fluids down for 24 hours, or you feel dizzy and pass very little urine.' },
  { id: 'vomiting', name: 'Severe vomiting', level: 'Watch', trimesters: [1, 2], text: 'Vomiting many times a day is more than ordinary morning sickness.', care: 'Sip fluids little and often; oral rehydration salts can help.', callIf: 'You vomit more than 3–4 times a day or cannot keep water down — this can cause dehydration.' },
  { id: 'fatigue', name: 'Fatigue', level: 'Common', trimesters: [1, 3], text: 'A heavy, bone-deep tiredness as your body builds the placenta.', care: 'Rest when you can, go to bed earlier, and eat iron-rich foods.', callIf: 'Tiredness comes with breathlessness, a racing heart or very pale skin (signs of anaemia).' },
  { id: 'breast', name: 'Breast tenderness', level: 'Common', trimesters: [1], text: 'Sensitivity comes and goes as hormones continue their gentle dance.', care: 'A soft, supportive bra (including at night) helps.', callIf: 'One area becomes red, hot and painful with fever.' },
  { id: 'back', name: 'Back pain', level: 'Common', trimesters: [2, 3], text: 'A dull, persistent ache across the lower back as your centre of gravity shifts.', care: 'Flat shoes, bend at the knees, warm compress, and sleep on your side with a pillow between your knees.', callIf: 'Pain comes in regular waves, or comes with fever, bleeding or pain when passing urine.' },
  { id: 'cramps', name: 'Leg cramps', level: 'Common', trimesters: [2, 3], text: 'Sudden tight cramps, often at night — gentle stretching helps ease them.', care: 'Stretch calves before bed, stay hydrated, walk daily.', callIf: 'One leg is swollen, red, warm and painful — this can be a blood clot.' },
  { id: 'heartburn', name: 'Heartburn', level: 'Mild', trimesters: [2, 3], text: 'A burning feeling after meals; smaller, slower meals bring real relief.', care: 'Eat smaller meals, avoid pepper-heavy and oily food late at night, stay upright after eating.', callIf: 'Pain is severe, high under the ribs, or comes with headache or vision changes.' },
  { id: 'swelling', name: 'Swollen feet & ankles', level: 'Mild', trimesters: [2, 3], text: 'Mild puffiness by evening is normal; elevate your feet when you can.', care: 'Put your feet up, avoid standing for long periods, drink water.', callIf: 'Your face or hands swell suddenly, or swelling comes with a headache — check your blood pressure.' },
  { id: 'constipation', name: 'Constipation', level: 'Common', trimesters: [1, 2, 3], text: 'Hormones slow digestion, and iron tablets can add to it.', care: 'More water, fruit, vegetables, beans and whole grains; gentle daily walks.', callIf: 'You have bleeding from the back passage or severe tummy pain.' },
  { id: 'headache-mild', name: 'Mild headache', level: 'Mild', trimesters: [1, 2], text: 'Hormones, hunger and dehydration can all bring on a headache.', care: 'Rest, drink water, eat regularly. Paracetamol is generally considered safe — ask your clinic.', callIf: 'The headache is severe, will not go away, or comes with blurred vision or swelling.' },
  { id: 'braxton', name: 'Practice contractions', level: 'Mild', trimesters: [3], text: 'Irregular tightening of the belly (Braxton Hicks) that fades with rest.', care: 'Change position, drink water, rest.', callIf: 'Tightenings become regular, stronger and closer together — especially before 37 weeks.' },
  { id: 'sleep', name: 'Trouble sleeping', level: 'Common', trimesters: [3], text: 'A growing bump, a busy mind and night-time trips to the toilet.', care: 'Sleep on your side, use pillows for support, keep a calm bedtime routine.', callIf: 'You feel low, hopeless or anxious most days.' },
  // Red flags — always same-day care.
  { id: 'bleeding', name: 'Vaginal bleeding', level: 'Urgent', trimesters: [1, 2, 3], redFlag: true, text: 'Any bleeding in pregnancy should be checked.', care: 'Lie down, use a pad (not a tampon) and note how much you are losing.', callIf: 'Always — call your clinic or go to hospital now.' },
  { id: 'severe-headache', name: 'Severe headache or blurred vision', level: 'Urgent', trimesters: [2, 3], redFlag: true, text: 'Can be a sign of pre-eclampsia (high blood pressure in pregnancy).', care: 'Do not wait for it to pass.', callIf: 'Always — go to hospital now. Pre-eclampsia is a leading cause of maternal deaths in Nigeria and is treatable when caught early.' },
  { id: 'reduced-movement', name: 'Reduced baby movement', level: 'Urgent', trimesters: [3], redFlag: true, text: 'A change in your baby’s usual pattern of movements.', care: 'Lie on your left side and focus on movements for up to 2 hours.', callIf: 'Fewer than 10 movements in 2 hours, or movements feel weaker than usual — go to hospital today.' },
  { id: 'fever', name: 'Fever or chills', level: 'Urgent', trimesters: [1, 2, 3], redFlag: true, text: 'Fever in pregnancy may be malaria or an infection.', care: 'Drink fluids. Do not self-treat malaria without a test.', callIf: 'Temperature is 38 °C or higher — get tested and treated the same day.' },
  { id: 'waters', name: 'Fluid leaking from the vagina', level: 'Urgent', trimesters: [2, 3], redFlag: true, text: 'A gush or steady trickle of clear fluid may mean your waters have broken.', care: 'Use a pad and note the colour of the fluid.', callIf: 'Always — go to hospital, especially before 37 weeks or if the fluid is green or brown.' },
  { id: 'belly-pain', name: 'Severe belly pain', level: 'Urgent', trimesters: [1, 2, 3], redFlag: true, text: 'Strong or constant pain in the abdomen is never something to wait out.', care: 'Stop and rest while you arrange to be seen.', callIf: 'Always — go to hospital now.' },
  { id: 'fits', name: 'Fits or fainting', level: 'Urgent', trimesters: [1, 2, 3], redFlag: true, text: 'Convulsions or loss of consciousness are an emergency.', care: 'Someone with you should call for help immediately.', callIf: 'Always — call 112 or go to the nearest hospital now.' },
  { id: 'breathless', name: 'Difficulty breathing', level: 'Urgent', trimesters: [1, 2, 3], redFlag: true, text: 'Sudden breathlessness or chest pain needs urgent care.', care: 'Sit upright and stay calm.', callIf: 'Always — get urgent medical help.' },
]

export const RED_FLAG_IDS = SYMPTOMS.filter((s) => s.redFlag).map((s) => s.id)

export function symptomById(id: string) {
  return SYMPTOMS.find((s) => s.id === id)
}

/* ------------------------------------------------------------------ */
/* Tips, checklists and daily activities                               */
/* ------------------------------------------------------------------ */

export const TRIMESTER_INFO: Record<Trimester, { weeks: string; title: string; text: string }> = {
  1: { weeks: 'Weeks 1–13', title: 'The quiet beginning', text: 'Nausea, hope and a secret only you know.' },
  2: { weeks: 'Weeks 14–27', title: 'The golden middle', text: 'More energy, first flutters, that telltale glow.' },
  3: { weeks: 'Weeks 28–40', title: 'The home stretch', text: 'Nesting, counting down, almost in your arms.' },
}

export const TIPS: Record<Trimester, { title: string; text: string }[]> = {
  1: [
    { title: 'Take folic acid daily', text: 'It protects your baby’s brain and spine as they form.' },
    { title: 'Book your first visit early', text: 'Your booking visit checks blood pressure, blood group and more.' },
    { title: 'Small, frequent meals', text: 'An empty stomach often makes nausea worse.' },
  ],
  2: [
    { title: 'Sleep on your side', text: 'Left-side sleeping boosts blood flow to your little one.' },
    { title: 'Eat iron-rich foods', text: 'Beans, ugu, liver and lean meat help keep your energy steady.' },
    { title: 'Stay gently active', text: 'A daily walk keeps aches at bay and lifts your mood.' },
  ],
  3: [
    { title: 'Know your baby’s movements', text: 'Learn their pattern — and act the same day if it changes.' },
    { title: 'Pack your hospital bag', text: 'Wrappers, baby clothes, pads, your antenatal card and ID.' },
    { title: 'Sleep under a treated net', text: 'Malaria is more dangerous in pregnancy — protect yourself nightly.' },
  ],
}

export interface ChecklistItem { id: string; title: string; text: string }

export const CHECKLISTS: Record<Trimester, ChecklistItem[]> = {
  1: [
    { id: 't1-booking', title: 'Book your first antenatal visit', text: 'Aim to be seen before 12 weeks.' },
    { id: 't1-folic', title: 'Start folic acid and iron', text: 'As prescribed by your clinic — every day.' },
    { id: 't1-tests', title: 'Do your booking blood tests', text: 'HIV, hepatitis B, blood group, genotype and haemoglobin.' },
    { id: 't1-net', title: 'Get an insecticide-treated net', text: 'Many antenatal clinics give them free.' },
  ],
  2: [
    { id: 't2-scan', title: 'Book your 20-week anatomy scan', text: 'Ask your clinic where they recommend.' },
    { id: 't2-pillow', title: 'Try a pregnancy pillow', text: 'Side-sleeping gets comfier with a little support.' },
    { id: 't2-iron', title: 'Add iron-rich meals', text: 'Beans, ugu, liver and lean meat three times this week.' },
    { id: 't2-td', title: 'Ask about your Td vaccine', text: 'Tetanus-diphtheria protects you and your newborn.' },
  ],
  3: [
    { id: 't3-bag', title: 'Pack your hospital bag', text: 'Include your antenatal card and baby’s first clothes.' },
    { id: 't3-plan', title: 'Make a birth and transport plan', text: 'Who drives? Which hospital? Keep money aside for emergencies.' },
    { id: 't3-kicks', title: 'Learn your baby’s movement pattern', text: 'Use the kick counter daily from 28 weeks.' },
    { id: 't3-blood', title: 'Line up a blood donor', text: 'Many hospitals ask families to identify a donor in advance.' },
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

export type ArticleTag = 'Nutrition' | 'Exercise' | 'Sleep' | 'Mental health' | 'Warning signs' | 'Newborn'

export interface Article {
  id: string
  title: string
  tag: ArticleTag
  minutes: number
  summary: string
  trimesters: Trimester[]
  body: string[]
  /** Palette for the generated cover. */
  cover: [string, string]
}

export const ARTICLES: Article[] = [
  {
    id: 'nourishing', title: 'Nourishing you. Nurturing your little one.', tag: 'Nutrition', minutes: 6, trimesters: [1, 2, 3],
    cover: ['#F3D9C6', '#E8B4A0'],
    summary: 'Food is a language of care. Gentle, satisfying meals that look after both of you — no fuss, no guilt.',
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
    cover: ['#E6EED7', '#B9CF95'],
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
    cover: ['#FBE3D3', '#F2B999'],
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
    cover: ['#F5E1E9', '#E7AFC4'],
    summary: 'What “eating for two” really means — and what it doesn’t.',
    body: [
      'You do not need to eat double. In the first trimester you need no extra food at all. In the second, about one extra small meal a day; in the third, a little more.',
      'What changes is quality: your body needs more iron, protein, calcium and folate, not more sugar or oil.',
      'If you are worried about your weight gain — too much or too little — your Natal Diary dashboard shows a guide based on your pre-pregnancy weight. Talk to your clinic about it at your next visit.',
    ],
  },
  {
    id: 'walking', title: 'Gentle movement for every trimester', tag: 'Exercise', minutes: 4, trimesters: [1, 2, 3],
    cover: ['#DDEBF0', '#9EC5D3'],
    summary: 'Walking, stretching and breathing that keep aches away.',
    body: [
      'WHO recommends at least 150 minutes of moderate activity per week in pregnancy — that is just over 20 minutes a day. A brisk walk counts.',
      'Good choices: walking, gentle stretching, swimming, prenatal yoga and household tasks done at a comfortable pace.',
      'Avoid: contact sports, heavy lifting, activities with a risk of falling, and lying flat on your back for long periods after the first trimester.',
      'Stop and call your clinic if you feel dizzy, have chest pain, bleeding, fluid leaking or painful contractions while exercising.',
    ],
  },
  {
    id: 'sleep', title: 'Sleeping well with a growing bump', tag: 'Sleep', minutes: 4, trimesters: [2, 3],
    cover: ['#E3E0F3', '#B3ACDD'],
    summary: 'Side-sleeping, pillows and calm evenings for better rest.',
    body: [
      'From about 28 weeks, going to sleep on your side (either side) is safer than on your back, which can reduce blood flow to your baby.',
      'A pillow between your knees and another behind your back makes side-sleeping much more comfortable.',
      'Keep a simple routine: a warm bath, light dinner a few hours before bed, and screens off half an hour before sleep.',
      'Always sleep under an insecticide-treated mosquito net.',
    ],
  },
  {
    id: 'feelings', title: 'Your feelings matter too', tag: 'Mental health', minutes: 5, trimesters: [1, 2, 3],
    cover: ['#FCE7D6', '#F4C29A'],
    summary: 'Worry, joy and everything in between — and when to ask for help.',
    body: [
      'It is normal to feel excited one day and anxious the next. Pregnancy changes your hormones, your body and your plans.',
      'Share how you feel with someone you trust — your partner, a friend, a family member or your midwife.',
      'If you feel sad, hopeless, unable to enjoy anything, or anxious most days for more than two weeks, tell your clinic. Depression in and after pregnancy is common and treatable.',
      'If you ever have thoughts of harming yourself or your baby, seek help immediately — call 112 or go to the nearest hospital.',
    ],
  },
  {
    id: 'danger-signs', title: 'Danger signs every mother should know', tag: 'Warning signs', minutes: 4, trimesters: [1, 2, 3],
    cover: ['#FBDADA', '#EE9C9C'],
    summary: 'Seven signs that mean: go to hospital today, not tomorrow.',
    body: [
      'Go to hospital immediately if you have: vaginal bleeding; a severe headache with blurred vision; fits or fainting; fever of 38 °C or above; severe belly pain; fluid leaking from the vagina; or difficulty breathing.',
      'From 28 weeks, also go if your baby is moving less than usual.',
      'Keep your antenatal card, some money and a phone with credit ready, and know how you will get to hospital at any hour.',
      'You can save your hospital’s number in Natal Diary settings so the emergency button calls them directly.',
    ],
  },
  {
    id: 'kicks', title: 'Counting your baby’s movements', tag: 'Warning signs', minutes: 3, trimesters: [3],
    cover: ['#F5E1E9', '#D6226C'],
    summary: 'Why a change in movement matters, and how to use the kick counter.',
    body: [
      'Every baby has their own pattern. From 28 weeks, get to know it — when they are usually active and how strong the movements feel.',
      'To count: lie on your left side at a time baby is usually active and count every kick, roll or flutter. Most babies make 10 movements within 2 hours, often much sooner.',
      'If movements are fewer, weaker or different from usual, do not wait until the next day. Call your clinic or go to hospital.',
      'Do not rely on a home heartbeat monitor — only a clinic check can tell you your baby is well.',
    ],
  },
  {
    id: 'newborn-vaccines', title: 'Your newborn’s first vaccines', tag: 'Newborn', minutes: 4, trimesters: [3],
    cover: ['#DDEFE6', '#94CDB0'],
    summary: 'What happens at birth, 6, 10 and 14 weeks — and why each visit counts.',
    body: [
      'Nigeria’s routine immunisation programme gives your baby free vaccines at government health facilities.',
      'At birth: BCG, polio (OPV 0) and hepatitis B. At 6, 10 and 14 weeks: pentavalent, pneumococcal (PCV), polio and rotavirus vaccines. At 9 months: measles, yellow fever and meningitis A.',
      'Bring your baby’s immunisation card to every visit. Natal Diary’s immunisation tracker reminds you of each due date once your baby is born.',
      'Mild fever or fussiness after vaccines is common. A high fever, fits or unusual crying for hours means you should return to the clinic.',
    ],
  },
]

export function articleById(id: string) {
  return ARTICLES.find((a) => a.id === id)
}
