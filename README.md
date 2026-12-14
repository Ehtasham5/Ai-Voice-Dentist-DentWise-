# DentWise - AI Voice Dentist

DentWise is a full-stack dental care platform with appointment booking, an AI voice consultation experience, patient dashboards, email confirmations, and a protected admin panel.

## Features

- Clerk authentication and patient profiles
- Doctor discovery and appointment booking
- Live booked-slot filtering and past-date prevention
- Vapi-powered voice consultations with microphone consent
- Appointment confirmation emails through Resend
- Admin tools for doctors and appointments
- PostgreSQL database support through Prisma

## Tech Stack

- Next.js 15 and React 19
- TypeScript and Tailwind CSS 4
- Clerk
- Prisma 7 and PostgreSQL
- Vapi WebRTC
- Resend
- Vitest

## Setup

### 1. Install dependencies

```powershell
npm install
```

### 2. Create environment variables

```powershell
Copy-Item .env.example .env
```

Update `.env` with your own:

- PostgreSQL `DATABASE_URL`
- Clerk publishable and secret keys
- `ADMIN_EMAIL`
- Vapi public key and assistant ID
- Resend API key

Use `.env.example` as the reference. Never commit `.env`.

### 3. Prepare the database

```powershell
npx prisma generate --config prisma7.config.ts
npx prisma db push --config prisma7.config.ts
npm run db:seed
```

### 4. Start the app

```powershell
npm run dev
```

Open `http://localhost:3000`.

## Useful Commands

```powershell
npm test
npx tsc --noEmit
npm run build
npm run lint
npm run db:seed
```

## Privacy

Voice consultation transcripts are kept only in browser memory during an active session. They are not stored in PostgreSQL or logged by default.
