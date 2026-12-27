# Daybook

A planner you can write in, set on a living sea that changes with your day: to-dos, habits, mood, water, movement, sleep, focus, goals and vision photos, plus a bound paper planner with pens, stickers, templates, PDF import and export.

It installs on iPhone, iPad, Android, Mac and Windows, and works without internet.

- **iPhone or iPad:** open it in Safari, tap Share, then Add to Home Screen
- **Android, Windows or Mac (Chrome or Edge):** open Settings in Daybook, then Install Daybook on this device

## Where entries are kept

On the device first, in the browser's own storage (IndexedDB), so everything works without internet and without an account.

Signing in is optional (Settings, then Sync across your devices). It keeps one planner on every device, photos included. Entries go to a private Supabase table (`daybook_docs`) and photo folder (`daybook`) that only that account can open, through row-level security. The key in `sync.js` is the publishable one and is meant to be public. Changes made in two places are merged field by field, and pen strokes and stickers from both sides are kept.

Backups (Settings, then Download backup and Restore) include photos and work with or without an account.

## Files

No build step and no paid services. The one bit of server code is `api/agenda.js`, which fetches a Google calendar when you connect one (`worker.js` runs it on Cloudflare). The private address stays in a protected cookie, and events are never saved in the planner. Everything else is in `public/`:

- `scene.js` the sky and sea, `life.js` the daily views, `dash.js` the full-page dashboard, `gfx.js` the glass, dial, dot numbers and charts they share
- `book.js` the paper planner, `studio.js` its tools, templates and customizing
- `core.js` entries, `app.js` on-device storage and installing, `sync.js` the optional account

After changing anything in `public/`, run `node scripts/release.mjs` so installed copies pick it up.

Two repos hold the same files: `Daybook` (Vercel) and `Daybook-Cloudflare` (Cloudflare). `vercel.json` and `wrangler.toml` both serve `public/`.

Libraries: [PDF.js](https://mozilla.github.io/pdf.js/) (Apache 2.0) and [html2canvas-pro](https://github.com/yorickshan/html2canvas-pro) (MIT). Handwriting fonts come from Google Fonts.
