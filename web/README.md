# Koon10 website

Next.js 16 + Payload 3 (Postgres). Thai is served at `/` and English at `/en`. The admin panel is at `/admin`.

Pages: home, `/services/{web-design,seo,aeo}`, `/pricing`, `/about`, `/contact`, `/work` (+ case studies), `/blog` (+ articles), `/privacy`. Page copy lives in `src/i18n/th.json` and `en.json` (same keys in both); articles and case studies live in the CMS.
`/contact` works without JavaScript: the form posts to the server and comes back to `/contact?sent=1`.

## Local development

```bash
docker compose -f docker-compose.dev.yml up -d   # Postgres on port 5433, database koon10
docker compose -f docker-compose.dev.yml exec db createdb -U koon10 koon10_test   # once, for npm run test:int
cp .env.example .env                              # then fill in the values
npm install
npm run dev                                       # http://localhost:3000
```

The dev database uses Payload's push mode: schema changes apply on their own when the dev server starts.
The first account you register at `/admin` becomes an admin. The e2e tests sign in with `LOCAL_ADMIN_EMAIL` / `LOCAL_ADMIN_PASSWORD` from `.env`.

## Tests

| Command | What it runs |
|---|---|
| `npm test` | unit tests (vitest) |
| `npm run test:int` | Payload integration tests against `DATABASE_URL_TEST` (must end in `_test`; dropped on every run) |
| `npm run e2e` | Playwright, mobile and desktop (uses the dev server and the dev database) |
| `npm run perf` | Lighthouse gate against the Docker stack (`PERF_URL`, default `https://localhost`) |

## Content

- `npm run seed:posts` upserts the launch articles in `scripts/seed-posts.json` as **drafts** (a live article keeps its published version). Add `-- --publish` to make the text live, locally or once the owner has approved the copy. Safe to run again.
  For the Docker stack: `NODE_TLS_REJECT_UNAUTHORIZED=0 npm run seed:posts -- https://localhost --publish`.

## Schema changes (migrations)

After changing a collection, create a migration and commit it. Production applies pending migrations when Payload first starts (the first request that reaches the CMS or API, not the homepage). After a deploy, open `/blog` or `/api/leads` once and check the app log for `Migrated:`.

```bash
npx payload migrate:create <name>
```

Read the generated file before committing it: renames come out as drop plus create, which loses data.
The first schema migration (`foundations`) has no way back: its `down` refuses, because it would drop every user and media record. To undo it, restore a backup.
The admin panel refuses to delete or demote the last admin: make another user an admin first.

## Production (Docker)

```bash
cp .env.prod.example .env.prod   # PAYLOAD_SECRET: 32+ random characters, or the app refuses to start
docker compose --env-file .env.prod up -d --build
```

`NEXT_PUBLIC_*` values (site URL, GA id) are baked in when the image is built: change them, then rebuild.
Caddy serves HTTPS for `SITE_HOST`. Keep `NOINDEX=1` until launch.

## Backup and restore

```bash
scripts/backup.sh [dir]                        # database dump + media tar; files older than 7 days are deleted
scripts/restore.sh <file.dump> [media.tar]     # overwrites the database (and media)
```
