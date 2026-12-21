# Hirayag Showcase

A clean, responsive React + TypeScript UI/UX showcase for Hirayag, built with Vite and designed for static deployment on Netlify.

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

The production output is written to `dist/`.

## Demo accounts

Use the one-click buttons on the entry page:

- **Parent / Guardian** — Maria Santos (`parent-maria`)
- **Caregiver / Nanny** — Natasha Romanoff (`provider-natasha`)
- **Tutor** — Peter Parker (`provider-peter`)
- **Administrator** — Alexis Mercado (`admin-alexis`)

The showcase also includes additional parents, caregivers, tutors, bookings, reviews, conversations, and favorites in the local seed data.

## Persistence

`src/data/mockDatabase.ts` contains the structured seed database. `src/data/StoreContext.tsx` persists interactive changes in browser `localStorage` under `hirayag-showcase-v1`.

## Structure

```text
src/
  components/      Shared app shell, demo badge, avatars, cards
  data/            Seed database, localStorage store, helpers
  pages/           Entry, parent, provider, and admin experiences
  styles/          Global responsive design system
  App.tsx          Client-side routes and access guards
  main.tsx         React/Vite entry point
public/assets/     Hirayag logo, images, and sample avatars
```

## Netlify

`netlify.toml` uses:

- Build command: `npm run build`
- Publish directory: `dist`
- Node version: `20`
- SPA redirect: `/* -> /index.html` with status `200`

The active project uses only React, React Router, Lucide icons, TypeScript, and Vite. Native/Expo and Firebase application source is not included.
