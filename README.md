# koon10

Koon10 agency site: Next.js + Payload CMS + PostgreSQL. The app lives in `web/`.
Design and plans: `docs/superpowers/specs/` and `docs/superpowers/plans/`.

## Run it on a new machine

Needs git, Node 24, Docker.

```bash
git clone git@github.com:parintnk/koon10.git
cd koon10/web
npm ci
cp .env.example .env
```

In `web/.env`: set `PAYLOAD_SECRET` (`openssl rand -hex 32`) and add test admin values
`LOCAL_ADMIN_EMAIL=...` and `LOCAL_ADMIN_PASSWORD=...` (the e2e tests and the seed script log in with them).

```bash
docker compose -f docker-compose.dev.yml up -d
docker compose -f docker-compose.dev.yml exec db psql -U koon10 -c "create database koon10_test"
npm run dev
```

Open http://localhost:3000/admin, create the first user with the `LOCAL_ADMIN_*` values, then:

```bash
npm run seed:posts   # the two starter articles (th + en)
```

## Tests

```bash
npm test                 # unit
npm run test:int         # integration, uses koon10_test
npx playwright test      # e2e against the dev server on :3000
```

`playwright.config.ts` launches `/usr/bin/google-chrome`: change that path if Chrome lives elsewhere.

## Production stack (local check)

```bash
cp .env.prod.example .env.prod   # fill every value; never reuse the dev .env
docker compose --env-file .env.prod up -d --build   # https://localhost
scripts/backup.sh                                     # dump to web/backups/
```
