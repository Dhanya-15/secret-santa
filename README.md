# Christmas Secret Santa (React + Supabase + Cloudflare Pages — all free tiers)

## Run locally
1. `npm install`
2. Copy `.env.example` to `.env` and fill in your Supabase URL + **anon** key.
3. `npm run dev`

## Supabase setup (free plan — no card needed)
- Authentication → URL Configuration: add `http://localhost:5173/reset-password` and your Cloudflare Pages URL + `/reset-password` to Redirect URLs (needed for "Forgot password").
- Authentication → Providers → Email: keep enabled. Turn "Confirm email" off while testing if you like.
- Free-plan built-in email is rate-limited (a few emails/hour) — fine for testing.

## Deploy (Cloudflare Pages Free)
Build command `npm run build`, output directory `dist`. Add the two `VITE_` variables. `public/_redirects` makes React Router work on refresh.

## Artwork
Landing backgrounds: `public/bg-desktop.jpg` (wide screens) and `public/bg-mobile.jpg` (phones, ≤860px). Swap the files to change them.
