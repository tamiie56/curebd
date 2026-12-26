# CureBD

All-in-one healthcare ecosystem frontend for the Bangladesh context. This is a frontend demo: there is no
backend, and all data is stored in the browser's `localStorage`.

## Features

- **Public site:** home, doctors, departments, branches, surgery packages, specialised centres, careers, news
- **Patient services:** appointment booking with printable token, lab tests, blood bank, online pharmacy and checkout
- **Role dashboards:** admin, reception, accounts, doctor, nurse, emergency staff, lab, radiology, pharmacy,
  delivery, housekeeping, dietary, driver, security and patient
- **Extras:** live queue display (`/display/queue`), light/dark theme, English/Bangla on public, pharmacy and
  patient pages

## Tech stack

React 18, TypeScript, Vite, Tailwind CSS, React Router, Framer Motion, Lucide icons.

## Getting started

```bash
npm install
npm run dev      # start the dev server
npm run build    # type check and production build
npm run format   # format the code with Prettier
```

## Demo login

Open `/auth` and sign in with `patient@curebd.com` / `demo123`. Use the **Demo roles** button to switch to any
other dashboard. **Reset demo data** in the same menu restores the sample data.

## Project structure

```
src/
  components/   shared components
  context/      app state (CureContext)
  data/         sample data
  features/     branches, surgery, centres, careers, news, admin extras
  layouts/      public and dashboard layouts
  pages/        public, pharmacy, display and role dashboard pages
```

## Note

Passwords are stored as plain text in the browser and roles can be switched freely. This is for demonstration
only and must not be used with real user data.
