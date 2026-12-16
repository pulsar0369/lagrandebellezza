# La Grande Bellezza Hair & Beauty: website and CMS

The public website and private admin area for **La Grande Bellezza Hair & Beauty**, a hair salon in Arese (Milan).

- **Public site** (Italian; the structure is ready for more languages): home, services and service detail, transformations gallery with a before/after slider, team, about, journal (blog), contact, and draft privacy and cookie pages.
- **Admin area** at `/admin`: services and categories, gallery (single and bulk upload), team, reviews, journal, Instagram highlights, promotions, contact enquiries, site settings, staff users and an activity log.
- **Bookings are handled only by [Fresha](https://www.fresha.com).** The site has no booking engine and no appointments table. Every "Prenota" button opens the salon's official Fresha link.

> **Status:** the code runs and is tested locally. It is **not deployed** and has **no real business data**. See [`docs/MISSING_INFORMATION.md`](docs/MISSING_INFORMATION.md) and [`docs/PRODUCTION_READINESS.md`](docs/PRODUCTION_READINESS.md).

---

## Technology

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Cache Components / Partial Prerendering), React 19, TypeScript (strict) |
| Styling and motion | Tailwind CSS 4, Motion, Lucide icons; Cormorant Garamond and Manrope via `next/font` |
| Data, auth, files | Supabase (Postgres with Row Level Security, Auth, Storage) |
| Validation | Zod (the same schemas run on the server for every form and action) |
| Email | Resend (notifications for new enquiries) |
| Analytics | GA4, loaded **only after** the visitor accepts statistics cookies |
| Tests | Vitest (unit and database security), Playwright and axe-core (end-to-end, accessibility, mobile) |
| Hosting | Vercel (`vercel.json`: Frankfurt region, daily retention cron) |

## Project layout

```
src/
  app/(website)/        public pages; (home) and (pages) layouts
  app/admin/            admin: (auth) login/reset, (panel) dashboard and editors, _actions (Server Actions)
  app/api/              /api/track (anonymous CTA counter), /api/cron/retention
  app/auth/confirm/     handles links in invitation and password-reset emails
  components/           UI, home sections, gallery, booking, consent, admin
  config/               brand copy defaults, navigation, legal flags
  lib/                  supabase clients, auth (session.ts), data access, validation, email, SEO
  proxy.ts              refreshes the admin session and redirects signed-out users to /admin/login
supabase/
  migrations/           the whole schema, RLS, functions, storage buckets
  seed.sql              local development data only (service names; no prices or people)
  templates/            Italian auth emails (invite and recovery)
scripts/create-owner.mjs  creates the first owner safely (no password is set or printed)
tests/                  unit/, db/ (RLS), e2e/ (Playwright)
```

## Security model (summary)

- **No public sign-up.** Staff join only by invitation from an owner. The first owner is created with `scripts/create-owner.mjs`.
- **Two roles:**
  - **Owner** can do everything.
  - **Editor** manages content and enquiries, but cannot manage users, view the activity log, or change business, contact, booking or legal details. The database enforces this with a trigger as well as in the UI.
- **Every check runs on the server:**
  - Server Actions call `assertStaff()` or `assertOwner()`.
  - Postgres RLS gives the final say: anonymous visitors can read only published content and can never read enquiries.
  - Tests in `tests/db/rls.test.ts` cover these rules.
- **Contact enquiries:**
  - They are inserted only by the server through `submit_enquiry()`, which only the server key can call.
  - Spam protection: a honeypot field, a minimum fill time and per-IP rate limiting (IPs are salted and hashed, never stored).
  - Marketing consent is a separate, optional checkbox. It is never implied by the privacy acknowledgement.
- **Uploaded photos:**
  - Each photo is validated, re-encoded to WebP and stripped of EXIF/GPS metadata.
  - Gallery photos **cannot be published** until staff confirm they have the client's consent. Reviews cannot be published until staff confirm they are genuine.
- **Keys:** the Supabase secret key and the Resend key are server-only (`server-only` imports). No secret uses the `NEXT_PUBLIC_` prefix.
- **Activity log:** it records who changed which content. It does not store customers' personal data.

---

## 1. Local development

**Requirements:** Node.js 22+, npm, and Docker (for the local Supabase stack).

```bash
npm install
```

```bash
npm run db:start
```

`db:start` runs `supabase start`, which starts Postgres, Auth, Storage and Mailpit, then prints the local URLs and keys. The local keys are fixed public demo values.

Create `.env.local` from the template and fill it in with the values `npm run db:start` printed:

```bash
cp .env.example .env.local
```

Set these:

- `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<PUBLISHABLE_KEY>`
- `SUPABASE_SECRET_KEY=<SECRET_KEY>`
- `RATE_LIMIT_SALT` and `CRON_SECRET`: any random strings for local use.

```bash
npm run db:reset
```

```bash
npm run dev
```

`db:reset` applies the migrations and `supabase/seed.sql`. The site then runs at http://localhost:3000.

Local emails (invitations, password resets) never leave your machine. You can read them in **Mailpit** at http://127.0.0.1:54324.

### Create the first owner (local)

```bash
npm run create-owner -- you@example.com "Nome Cognome"
```

The script prints a one-time link. Open it and choose a password; you are then signed in at `/admin`.

The script never sets or prints a password. Add `--send` to have Supabase email the invitation instead of printing the link.

### Useful scripts

| Command | What it does |
| --- | --- |
| `npm run check` | Type-check, lint, unit tests |
| `npm run test:db` | Row Level Security tests against the **local** database |
| `npm run test:e2e` | Playwright: public pages (desktop and mobile), accessibility (axe), contact form, admin journeys, roles, password reset. Run `npm run build` first; it starts `next start` if nothing is running on port 3000 |
| `npm run db:types` | Regenerate `src/types/database.ts` after changing the schema |

The database and e2e tests refuse to run against anything except the local Supabase stack. They create throw-away `@example.test` accounts with random passwords.

---

## 2. Supabase (production project)

1. Create a project at supabase.com. Choose an **EU region**, because the salon's customers' personal data is stored there.
2. Link the project and apply the migrations:

   ```bash
   npx supabase login
   ```

   ```bash
   npx supabase link --project-ref <project-ref>
   ```

   ```bash
   npx supabase db push
   ```

   The migrations create every table, the RLS policies, the functions and the five public-read storage buckets.

   Do **not** run `seed.sql` in production. It exists only for local development.
3. **Authentication → Sign In / Providers:** turn **off** "Allow new users to sign up". Keep email sign-in on.
4. **Authentication → URL Configuration:**
   - Site URL: `https://<your-domain>`
   - Redirect URLs: `https://<your-domain>/auth/confirm`
5. **Authentication → Emails → Templates:** paste the contents of `supabase/templates/invite.html` into "Invite user" and `supabase/templates/recovery.html` into "Reset password".

   These templates point to `/auth/confirm?token_hash=…&type=…`. That makes the links work in any browser and lets them be used only once.
6. **Authentication → Emails → SMTP:** set a custom SMTP server so invitations and resets are delivered reliably. Resend provides SMTP. Supabase's built-in sender is rate-limited and intended only for testing.
7. **Authentication → Password policy:** set a minimum length of 10 and require lowercase, uppercase and digits. The local `supabase/config.jsonc` uses the same policy.
8. From **Project Settings → API Keys**, copy:
   - the project URL;
   - the **publishable** key, into `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`;
   - the **secret** key, into `SUPABASE_SECRET_KEY` (server only).

### First owner (production)

Run the script from a trusted computer, with the **production** values in a separate, git-ignored env file:

```bash
node --env-file=.env.production.local scripts/create-owner.mjs titolare@<domain> "Nome Cognome" --send
```

That file needs `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SECRET_KEY` and `NEXT_PUBLIC_SITE_URL`.

Further staff are invited from **Admin → Utenti**.

## 3. Resend (email notifications)

1. Create a Resend account and **verify the salon's sending domain**. This means adding the DNS records Resend gives you; the domain owner must do this.
2. Set three variables:
   - `RESEND_API_KEY` (server only);
   - `RESEND_FROM_EMAIL`, e.g. `La Grande Bellezza <noreply@<domain>>`;
   - `SALON_NOTIFICATION_EMAIL`, the inbox that should receive new enquiries.
3. Without these, enquiries are **still saved** and visible in the admin; only the email notification is skipped.

The site never emails customers automatically. Only the salon receives a notification.

## 4. Fresha (bookings)

- Paste the salon's official Fresha booking link into **Admin → Impostazioni → Dati attività → Link di prenotazione Fresha**, or into `NEXT_PUBLIC_FRESHA_BOOKING_URL`.
- Optional: set a deep link for each service in each service's editor, or in the `NEXT_PUBLIC_FRESHA_*_URL` variables.
- When a button is clicked, the link is chosen in this order:
  1. the service's own link;
  2. the service's environment variable;
  3. the link in site settings;
  4. the global environment variable.
- Only `https://…fresha.com` links are accepted.
- **Until a link is configured**, buttons read "Richiedi un appuntamento" and open the contact form. The site never shows an invented booking link.
- Booking clicks are counted anonymously (button location only) and shown on the dashboard. The site has no way to know whether a booking was completed in Fresha.

## 5. Vercel (deployment)

1. Push this repository to GitHub.
2. In Vercel: **Add New → Project → Import** the repository. Next.js is detected automatically.
3. Add the variables from `.env.example` under **Settings → Environment Variables**, for both Production and Preview.
   - Use separate Supabase projects for Preview and Production if possible.
   - At a minimum, never point Preview deployments at production data with test accounts.
4. Deploy, then test the preview URL:
   - sign in;
   - send an enquiry from the contact form;
   - check that the booking buttons work.
5. Point the domain at Vercel (DNS changes are made by the domain owner). Then update `NEXT_PUBLIC_SITE_URL` and the Supabase URL configuration (step 2.4) to the final domain.
6. `robots.txt` blocks indexing on every environment except Vercel **Production**, so preview URLs stay out of Google.
7. **Cron:** `vercel.json` calls `/api/cron/retention` every day, authorised with `CRON_SECRET`. It deletes **closed** enquiries older than `ENQUIRY_RETENTION_DAYS`, and does nothing while that variable is empty.

> Vercel's Hobby plan is intended for personal, non-commercial use. A business website should normally use a Pro plan. Check Vercel's current terms.

## 6. Backups and maintenance

- **Database:**
  - Check which automatic backups your Supabase plan includes.
  - Also take periodic manual dumps:

    ```bash
    npx supabase db dump --linked -f backup.sql
    ```

    ```bash
    npx supabase db dump --linked --data-only -f data.sql
    ```

  - Store the dumps encrypted, outside the repository. They contain customers' personal data.
- **Storage (photos):** the photos are kept in Supabase Storage buckets. Keep the salon's original photos in its own archive as well.
- **Schema changes:**
  1. Add a new file in `supabase/migrations/`.
  2. Test it with `npm run db:reset` and `npm run test:db`.
  3. Apply it with `npx supabase db push`.
  4. Never edit a migration that has already been applied.
- **Dependencies:** run `npm outdated` monthly. After any update, run `npm run check && npm run build && npm run test:e2e`.
- **Admin → Panoramica:** shows a launch checklist (Fresha link, contacts, opening hours, legal data, email, etc.) that updates as information is added.

## 7. Content guidelines (for the salon team)

- Publish only **real** photos of the salon's own work, with the client's **written consent** for each photo. Keep the consent records in the salon.
- Publish only **genuine** reviews, copied faithfully, with the source (Google, Fresha, etc.).
- Prices are shown only when entered, and only as "a partire da" (from).
- The privacy and cookie pages are **drafts**. They need review by a privacy professional. After that, set `LEGAL_TEXTS_APPROVED = true` in `src/config/legal.ts`.
