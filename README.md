# Natal Diary

A low-data maternal and newborn care companion for expectant and new mothers in Nigeria.
It turns a mother's estimated due date (EDD) into a personal care timeline: week-by-week
baby development, antenatal visit reminders, trimester guidance, red-flag symptom warnings,
a kick counter and the newborn immunisation tracker.

React 18 + Vite + Tailwind CSS, built from the team's Figma frames.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:5173. Create an account, or click **Explore with a demo diary** on the
sign-in page for a pre-filled diary at 16 weeks.

## What works

| Area | Features |
| --- | --- |
| Onboarding | Sign up / sign in (PBKDF2-hashed, device-local), about you (blood group, genotype, BMI inputs), EDD **or** last-period date, clinic + phone, recap that can pre-fill the WHO 8-contact ANC schedule |
| Dashboard | Live week / days-to-go ring, baby size, weight gain vs. IOM guide by BMI, next visit, daily activities (per day), trimester tips, upcoming appointments |
| My Journey | Week-by-week development (weeks 4–40, Nigerian size comparisons), browse any week, calendar strip, trimester checklist, trimester cards |
| Symptoms | Symptom library filtered by trimester, WHO danger signs, "what helps / call your clinic if" guidance, symptom + mood + severity log, red-flag alerts with one-tap call, kick counter |
| Appointments | Month calendar with dots and due date, upcoming/past, create/edit/confirm/complete/miss/delete, browser reminder 24 h before |
| Health info | 10 articles with category filters, reader, save for later |
| Baby & Immunisations | Nigeria NPI schedule from birth date (or previewed from EDD), mark doses given, overdue/due-soon states |
| Settings | Edit profile and pregnancy, reminder toggles, text size, high contrast, reduce motion, export JSON, delete diary |
| Shell | Global search (symptoms, articles, appointments, logs), notification centre, emergency button that calls the saved clinic or 112 |

## Structure

- `src/lib/` — app logic, no UI
  - `store.tsx` — state, persistence (localStorage) and device-local auth
  - `pregnancy.ts` — EDD/LMP maths, week-by-week data, weight-gain guidance
  - `content.ts` — symptoms, red flags, tips, checklists, ANC and NPI schedules, articles
  - `safety.ts` — red-flag assessment for logged symptoms
  - `hooks.ts` — derived data, notifications, appointment reminders
  - `date.ts` — calendar-day helpers (everything is stored as `YYYY-MM-DD`)
- `src/pages/auth/` — onboarding flow
- `src/pages/app/` — app shell and screens
- `src/components/` — shared UI, icons, illustrations

## Notes

- **Local-first by design.** Data never leaves the device, so it works offline and costs no data
  after the first load. The only file that touches storage is `src/lib/store.tsx`, so moving to a
  backend (e.g. Supabase) means swapping that layer, not the screens.
- Device-local accounts are not server-grade security: anyone with the device can clear storage,
  and there is no password reset.
- Health content is general guidance aligned with WHO ANC recommendations and Nigeria's NPI
  schedule. It should be reviewed by a clinician before real-world use.
