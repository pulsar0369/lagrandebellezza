# Missing business information and credentials

Nothing below has been invented. Until each item is provided, the site shows a neutral fallback (no price, no fake link, labelled placeholder images) or hides the section entirely.

Most items are entered by the owner in **Admin → Impostazioni** or in the relevant editor. Credentials go in Vercel's environment variables.

## A. Business facts (owner to confirm)

| # | Item | Where it goes | Effect while missing |
| --- | --- | --- | --- |
| 1 | **Official Fresha booking link** (global), and optional per-service links | Admin → Impostazioni → Dati attività, or a service's editor | Buttons read "Richiedi un appuntamento" and open the contact form |
| 2 | Full address (street, postcode, town, province), and map coordinates if wanted | Admin → Impostazioni → Dati attività | No address, map link or address in the structured data (JSON-LD) |
| 3 | Phone, WhatsApp, public email | same | Not shown |
| 4 | **Opening hours** | same (weekly editor) | "Orari in aggiornamento" message pointing to Fresha; no hours in the structured data |
| 5 | Instagram / Facebook / TikTok profile URLs; Google Maps and Google Reviews links | same | Links hidden |
| 6 | **Legal entity:** company name, VAT number (P.IVA), registered office, REA number | same | Footer shows no legal line. This is required for Italian business websites |
| 7 | Logo files (SVG or high-resolution PNG) | Admin → Impostazioni → Logo | A typographic wordmark is shown temporarily |
| 8 | Services: final list, descriptions, **prices ("a partire da")**, durations | Admin → Servizi | Five service names are seeded **locally only**; no prices are shown |
| 9 | Team: names, roles, **biographies written or approved by each person**, portraits (with their consent) | Admin → Team | Team section hidden |
| 10 | Salon story / about text approved by the owner | Admin → Impostazioni → Contenuti | Generic, clearly brand-level draft copy |
| 11 | Photography: salon interior, hero image, editorial portraits | Admin → Impostazioni / editors | Labelled placeholders ("… in arrivo") |
| 12 | Transformation photos **with written client consent** for each | Admin → Galleria | Gallery shows an empty-state message |
| 13 | **Genuine reviews**: text, source and date copied faithfully | Admin → Recensioni | Reviews section hidden. Ratings are never computed or invented |
| 14 | Instagram posts to feature (image and link, added manually) | Admin → Instagram | Section shows only a link to the profile (once its URL is set) |
| 15 | Enquiry **retention period** (e.g. 24 months after closure) | `ENQUIRY_RETENTION_DAYS` and `src/config/legal.ts` | Closed enquiries are kept until deleted manually |
| 16 | Production domain name | `NEXT_PUBLIC_SITE_URL`, Supabase URL config | Site cannot launch |

## B. Legal and compliance (needs a professional)

- The **privacy policy** and **cookie policy** at `/privacy` and `/cookies` are marked **drafts**. They must be reviewed and completed by a privacy professional, including:
  - data controller details;
  - processors (Supabase, Vercel, Resend, Google if GA4 is used);
  - international transfers;
  - retention periods.
- After approval, set `LEGAL_TEXTS_APPROVED = true` and `LEGAL_LAST_UPDATED` in `src/config/legal.ts`.
- A process for keeping clients' **written photo consent** forms in the salon.
- The salon should decide whether marketing emails will ever be sent. The contact form records the opt-in separately, but no newsletter feature is built.

## C. Accounts and credentials (owner creates; never paste them into chat or Git)

| Service | What is needed | Variable(s) |
| --- | --- | --- |
| Supabase | Production project (EU region): URL, publishable key, **secret key** | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` |
| Supabase Auth email | SMTP credentials (e.g. Resend SMTP) for invitations and password resets | Set in the Supabase dashboard |
| Resend | API key and a **verified sending domain** (DNS records) | `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `SALON_NOTIFICATION_EMAIL` |
| Google Analytics 4 | Measurement ID (optional) | `NEXT_PUBLIC_GA_MEASUREMENT_ID` |
| Random secrets | Generate with `openssl rand -base64 32` | `RATE_LIMIT_SALT`, `CRON_SECRET` |
| GitHub | A repository for this project (none exists yet) | n/a |
| Vercel | A project linked to that repository (none exists yet); the plan must be suitable for commercial use | n/a |
| Domain / DNS | Access to the registrar, to point the domain at Vercel and add the Resend DNS records | n/a |
| First owner | The owner's email address, used by `scripts/create-owner.mjs` | n/a |
