# Natal Diary

**A little guidance. A lot of love.**

Natal Diary is a pregnancy companion for expectant mothers in Nigeria. It turns a mother's
estimated due date (EDD) into a personal care timeline: week-by-week baby development,
antenatal (ANC) visit reminders, red-flag symptom warnings, a kick counter and her baby's
immunisation schedule.

- **Live app:** https://natal-diary-app.vercel.app
- **Course:** SEN 322, Nile University of Nigeria
- **Design:** the team's Figma file (NATAL DIARY → *Final UI* page)

> Click **Try the demo** on the sign-in page to explore a pre-filled diary (Adaeze, week 24),
> or create your own account.

## The problem

Nigeria carries roughly a quarter of the world's maternal deaths, and most are preventable.
Mothers miss danger signs and antenatal visits because the guidance they get is scattered,
generic or built for other countries. Natal Diary puts that guidance in one place, tailored
to her week of pregnancy, and tells her when a symptom means *go to the hospital now*.

## Features

| Area | What it does |
| --- | --- |
| Onboarding | Sign up / sign in, about you (name, date of birth, phone, country, city), about your baby (EDD, first pregnancy, preferred hospital), recap that can add the WHO 8-contact ANC schedule |
| Dashboard | Days-to-go ring, baby's size, trimester, next ANC visit, water tracker, daily advice, trimester tips, upcoming appointments, possible symptoms |
| My Journey | Week-by-week development (weeks 4–40, with Nigerian size comparisons), timeline, logged symptoms and appointments per week, trimester checklist |
| Symptoms | Symptom library by category, "what helps / call your clinic if" guidance, log with severity, red-flag alerts with one-tap call to her hospital |
| Appointments | Upcoming / past visits, calendar, quick add, edit, mark complete or missed, browser reminder 24 hours before |
| Health info | Articles by category (Pregnancy, Nutrition, Labour & birth, Newborn care, Mental wellbeing) with a reader |
| Immunisations | Nigeria NPI schedule from the baby's birth date |
| Settings | Edit profile, pregnancy and hospital phone, reminders, text size, high contrast, reduced motion, change password, download my data, delete account |
| Safety | Emergency button that calls her saved hospital, or 112 if none is saved |

## Tech stack

| Layer | Technology |
| --- | --- |
| Language | TypeScript |
| UI | React 18 |
| Build | Vite |
| Styling | Tailwind CSS (colours and type taken from Figma's CSS export) |
| Routing | React Router 7 |
| Icons | Lucide |
| Data | `localStorage`, on the device |
| Security | Web Crypto API (PBKDF2 password hashing) |
| Hosting | Vercel |

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173.

To build for production:

```bash
npm run build
npm run preview
```

## Project structure

```
src/
  lib/          app logic, no UI
    store.tsx     state, persistence (localStorage) and device-local accounts
    pregnancy.ts  EDD maths, week-by-week data, weight-gain guidance
    content.ts    symptoms, red flags, tips, checklists, ANC and NPI schedules, articles
    safety.ts     red-flag assessment for logged symptoms
    hooks.ts      derived data, notifications, appointment reminders
    date.ts       calendar-day helpers (dates are stored as YYYY-MM-DD)
  pages/auth/   sign in, sign up and onboarding
  pages/app/    app shell and screens
  components/   shared UI and icons
  assets/       logo, illustrations and photos from the Figma file
```

## Design decisions

- **Local-first.** All data stays on the mother's phone. Nothing is sent to a server, so the app
  keeps working on a poor connection and her health data stays private.
- **One storage layer.** Only `src/lib/store.tsx` touches storage, so adding a backend later
  (for hospital sync) means replacing that file, not the screens.

## Known limitations

- Accounts live on the device. An account made on one phone does not exist on another, and there
  is no password reset. Use **Try the demo** to show the app on a new device.
- The app needs a connection for the first load. Installable offline mode (PWA) is planned.
- Reminders only fire while the app is open in a browser tab.
- Health content follows WHO ANC recommendations and Nigeria's NPI schedule. It is general guidance
  and should be reviewed by a clinician before real-world use.

## Roadmap

1. Installable PWA so the app opens with no network.
2. Shareable visit summary (PDF / QR code) for the midwife.
3. Partner hospital directory for Abuja.
4. Consent-based clinic dashboard that flags high-risk mothers.
