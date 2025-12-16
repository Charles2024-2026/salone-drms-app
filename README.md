This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Environment Variables

Create a `.env` file (or configure your host environment) with:

- **Database**
  - `DATABASE_URL`: Postgres connection string (required)
  - `DIRECT_URL`: Optional direct DB URL for migrations (Supabase-style)
- **Auth**
  - `NEXTAUTH_SECRET`: required for NextAuth JWT/session signing
  - `NEXTAUTH_URL`: e.g. `http://localhost:3000`
- **Email alerts (optional)**
  - `RESEND_API_KEY`: enables email delivery via Resend
  - `ALERT_EMAIL_FROM`: optional, e.g. `Salone DRMS <alerts@your-domain>`
- **SMS alerts (optional)**
  - `TWILIO_ACCOUNT_SID`
  - `TWILIO_AUTH_TOKEN`
  - `TWILIO_FROM_NUMBER`

## Features Implemented

- **Real-time mapping**
  - Live incident feed via `GET /api/incidents/active` (polled by the UI every ~15s)
  - Affected-area overlays (radius in km) rendered on the map
- **Weather integration**
  - Forecast-based weather alerts synced from Open‑Meteo via `POST /api/weather/sync` (trigger from Dashboard → Alerts)
  - Public and dashboard pages read active `WeatherAlert` rows from the DB
- **Alert system**
  - Dashboard pages: `/dashboard/alerts` and `/dashboard/alerts/new`
  - API: `POST /api/alerts` creates `Alert` + `Notification` rows and (optionally) sends SMS/email if configured

## Machine Learning

See `docs/ml.md` for the rationale on ML vs rule-based risk scoring in this project.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
