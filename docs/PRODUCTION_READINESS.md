# Production readiness report

_Date: 16 December 2026. Scope: the code in this repository, run against a **local** Supabase stack. Nothing has been deployed._

## Verdict

**The code is ready for a staging deployment. The website is not ready to launch publicly.**

The platform is built and tested end to end on a local stack. Public launch is blocked by business information, credentials and legal review that only the salon can provide (see [`MISSING_INFORMATION.md`](MISSING_INFORMATION.md)).

## What was verified (actually run, 16 Dec 2026)

| Check | Command | Result |
| --- | --- | --- |
| TypeScript (strict) | `npm run typecheck` | ✅ no errors |
| ESLint | `npm run lint` | ✅ no errors |
| Production build | `npm run build` | ✅ public pages prerendered (static / partial prerender); admin pages partial prerender; no prerender errors |
| Migrations and seed | `npm run db:reset` | ✅ apply cleanly on a fresh database |
| Unit tests | `npm run test` | ✅ 25 passed: validation, Fresha link rules, safe Markdown (no HTML/JS injection), spam heuristics, consent parsing, storage path safety |
| Database security (RLS) | `npm run test:db` | ✅ 12 passed (see the list below) |
| End-to-end | `npm run test:e2e` | ✅ 52 passed on desktop (1440×900) and mobile (Pixel 7 emulation) |

**What the database security tests cover:**

- Anonymous visitors cannot read enquiries, profiles, logs, rate limits or click counts.
- Anonymous visitors cannot write content, call `submit_enquiry`, or upload files.
- Visitors see only published rows.
- Editors cannot change business, booking or legal settings, and cannot promote themselves.
- The enquiry rate limit triggers on the 6th submission within an hour.
- The activity log contains no customer email addresses.

**What the end-to-end tests cover:**

- Every public page:
  - returns HTTP 200;
  - has no horizontal overflow;
  - has **no serious or critical axe (WCAG 2.1 AA) violations**;
  - throws no client errors.
- 404 handling.
- Booking buttons fall back to the contact page when no Fresha link is set.
- No analytics script or cookie loads before consent; refusing consent is remembered.
- Draft labels appear on the legal pages.
- `/admin` requires login and sends `noindex`.
- Contact form: validation, successful submission, and staff updating the enquiry status.
- Admin sign-in, wrong-password handling, sign-out, and the absence of a sign-up page.
- Content management:
  - creating and publishing a service, then seeing it on the site;
  - field errors for an invalid Fresha link;
  - the gallery refusing to publish without consent, then publishing with it;
  - bulk upload, which creates drafts only;
  - rejection of images under 400 px;
  - creating and editing a team member;
  - publishing a journal article.
- Editors are blocked from owner pages, and business settings are read-only for them.
- The full password-reset flow by email (through Mailpit), including that a used link cannot be reused.

**Problems found and fixed during verification:**

- A prerender clock error on admin pages.
- The header booking button squeezing the logo on mobile.
- Overlapping decorative text in the manifesto section.
- Insufficient colour contrast of small gold text (a new accessible `champagne-deep` tone was added).
- A missing space in the hero heading for screen readers.
- **Scroll-reveal content stayed invisible for visitors who prefer reduced motion.** A regression test now covers this.
- Storage paths containing `..` were accepted.
- The rate-limit salt fell back to a value stored in the repository.
- Password-reset links from Supabase's default email template were not accepted.

## Not verified / known limitations

- **No production infrastructure exists yet:**
  - no hosted Supabase project, GitHub repository or Vercel project for this site;
  - nothing has been deployed;
  - DNS has not been touched.
- **Email delivery** through Resend was not tested; no API key or domain was available. The code path that skips email when Resend is not configured is what ran: enquiries are still saved.
- **GA4** was not tested with a real Measurement ID. Tests confirm only that nothing loads without consent.
- **Performance:**
  - No Lighthouse or Core Web Vitals figures are claimed. They must be measured on the real deployment with the real photography.
  - Images are served through `next/image` (AVIF/WebP), and uploads are resized to at most 2560 px.
- **Visual review** used screenshots of key sections only. A designer should review every page once the real photography is in place.
- **Accessibility:** the automated axe checks catch only some issues. A manual keyboard and screen-reader pass is recommended before launch.
- **Legal:** privacy and cookie texts are drafts; no claim of GDPR or ePrivacy compliance is made.
- **Monitoring:** no error-tracking service is integrated. Vercel's runtime logs are the only source.
- **Streaming status codes:** unknown slugs inside dynamic routes (e.g. `/services/xyz`) return HTTP 200 with the not-found page and a `noindex` tag. This is documented Next.js behaviour with Partial Prerendering. Routes that do not exist at all return a real 404.
- **The Instagram section** shows only posts added manually in the admin. There is no automatic feed (no scraping and no API token).
- **Booking analytics:** only anonymous clicks on booking buttons are counted. Completed Fresha bookings are not visible to the website.

## Launch checklist (in order)

1. Owner provides the items in `MISSING_INFORMATION.md` §A and arranges the legal review (§B).
2. Create the GitHub repository and push. Create the Supabase production project (EU) and run `supabase db push`. Configure Auth as described in README §2.
3. Create the Vercel project. Add the environment variables. Deploy a **preview** and repeat the key journeys on it (sign in, enquiry, booking buttons, image upload).
4. Create the first owner with `scripts/create-owner.mjs --send`. The owner then enters the content in the admin and works through the **Panoramica** checklist until every item is green.
5. Set `LEGAL_TEXTS_APPROVED = true` once the texts are approved. Set `ENQUIRY_RETENTION_DAYS`.
6. Owner approves going live. Connect the domain (DNS) and update `NEXT_PUBLIC_SITE_URL` and the Supabase URLs.
7. After launch:
   - submit the sitemap in Google Search Console;
   - run Lighthouse on the live URL;
   - make a first manual database backup.
