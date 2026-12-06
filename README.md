# Shelf

A private, single-user reading library. React, TypeScript, Vite and Supabase; no custom server.

## Setup

1. Create a Supabase project at https://supabase.com/dashboard. In SQL Editor, paste and run `supabase/001_schema.sql` once, then run `supabase/002_authenticated_grants.sql`. It creates four RLS-protected tables, policies and indexes. Each row belongs to a user; composite foreign keys also prevent cross-user links. Keep the schema if you later add a separate reads table: this version tracks one reading per book.
2. In Authentication  Users, add your user manually with an email and password. Confirm the email if prompted. Under Authentication  Providers  Email, turn off public sign-ups (dashboard labels can change). There is no sign-up screen in Shelf. Confirm that email/password login is enabled.
3. Copy `.env.example` to `.env`. From Project Settings  API (or Connect), set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the project URL and **publishable or legacy anon key**. These are public client credentials, protected by RLS; never use or commit a secret/service_role key. `.env` is ignored by git. Optionally configure `VITE_GOOGLE_BOOKS_API_KEY` for Google Books fallback; enable the Books API and restrict the key appropriately in Google Cloud. This key is visible in the browser too.
4. Run `npm install` then `npm run dev`. Open the displayed local URL and sign in. Starter genres are added if the account has none and can be changed in Settings.
5. Run `npm test` and `npm run build` to check the app. `npm run preview` serves the production build. PWA installation requires HTTPS or localhost; the service worker caches the app shell, not your private database. Online access is needed for auth and data. Supabase stores the session on the device, so use a device you trust and sign out on shared devices.

## Deploy on GitHub Pages

Create a GitHub repository and push this directory to its `master` branch. In repository Settings  Secrets and variables  Actions  Variables, add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` and optionally `VITE_GOOGLE_BOOKS_API_KEY`. In Settings  Pages select **GitHub Actions** as the source. The supplied workflow installs, builds and deploys on pushes to `master`. It sets the Vite base to `/<repository-name>/`; the app uses in-memory navigation, so deep-link server rewrites are unnecessary. For a user/organisation site named `<owner>.github.io`, change `VITE_BASE_PATH` in the workflow to `/` instead. Visit the Pages URL after the workflow completes. Build-time variables are visible in the published JavaScript and must never contain a service key.

## Verify RLS

The migration enables RLS for books, genres, book_genres and progress_logs. All operations require `auth.uid() = user_id`; the linking tables also enforce matching ownership with foreign keys. In a terminal, replace placeholders and run an unauthenticated REST request with the **anon/publishable** key:

```sh
curl "https://YOUR_PROJECT.supabase.co/rest/v1/books?select=*" -H "apikey: YOUR_ANON_KEY" -H "Authorization: Bearer YOUR_ANON_KEY"
```

It should return `[]` or a permission-denied error, even after you have added a book; either result means the unauthenticated request cannot read the rows. Repeat for `genres`, `book_genres`, and `progress_logs`. Also test with a second test account: it should see none of your rows and cannot insert a row with your user ID. Do not use a service/secret key for these tests: it bypasses RLS. SQL Editor runs with elevated privileges, so selecting there is not an RLS test.

## Monthly review

Books count in the month of their finish date if precision is day or month. Year-only finishes cannot be reliably assigned to a month, so are excluded from monthly counts and fallback pages. For each book, progress entries are ordered by logged date, creation time and ID. Each entry contributes the positive difference from the previous entry (starting at zero); decreases contribute zero but become the baseline for the next entry. Deltas belong to the logged month, including progress on unfinished books. A book finished in the month with no progress logs at all contributes its page count as a fallback. Logs created later can therefore change an earlier review. Ratings average only rated finishes; genres can overlap and the highest-rated book uses the first book when tied.

Open Library search provides work-level metadata, including a median page count that may not match your edition: check and edit it. Google Books is attempted when Open Library errors or returns no results. Manual entry always works. Covers are remote URLs, and metadata is saved with each book.

Supabase free projects may be paused after approximately one week of inactivity. Resume a paused project from the Supabase dashboard; see https://supabase.com/docs/guides/platform/going-into-prod#pausing-of-projects. No keepalive is required.




