# Xcalibruh

Write, schedule and measure posts on X from one calendar.

- **Post:** single posts, threads, polls, quotes, pictures and video. Schedule them, queue them, upload them in bulk, fill them from an RSS feed or repeat the best ones.
- **Work together:** brands, team roles, client approvals and reports.
- **Get help:** an AI writer and an agent that plans and schedules, once you add an Anthropic key.
- **Build on it:** a REST API, webhooks and an MCP server.

## Run it on your computer

You need Node 22 and a [self-hosted Supabase](https://supabase.com/docs/guides/self-hosting/docker) (or a Supabase project).

1. Install the packages.

   ```bash
   npm install
   ```

2. Copy the settings file, then fill in the "Needed" part. Each line says what it's for.

   ```bash
   cp .env.example .env.local
   ```

3. Set up the database. Use your database's address.

   ```bash
   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 --single-transaction -f supabase/migrations/001_init.sql
   ```

4. Start the app and open http://localhost:3000.

   ```bash
   npm run dev
   ```

To connect an X account, use one of these:

- **Post for Me** (no X app needed): make a project at postforme.dev only for Xcalibruh, set its redirect URL to `APP_URL/integrations/social/x`, and put its key in `POSTFORME_API_KEY`.
- **Your own X app**: make one at developer.x.com with OAuth 2.0 on, set its callback to `APP_URL/integrations/social/x`, and add its two keys.

The app also runs the posting jobs. Set `RUN_JOBS=0` on a copy that should only serve pages.

## Hosting

One server with Docker and a Traefik that already gives other apps their HTTPS. Point `@`, `www` and `db` of the domain at it (A records), then, on the server:

```bash
curl -fsSL https://raw.githubusercontent.com/dev-perceptric/xcalibruh/main/ops/setup.sh -o xcalibruh-setup.sh
```

```bash
sudo bash xcalibruh-setup.sh
```

It asks for the Post for Me key and a mailbox (both can wait), makes every other secret itself, and starts the app with its own database in `/docker/xcalibruh`. Run it again any time to add what you skipped. Another domain: `sudo DOMAIN=example.com bash xcalibruh-setup.sh`.

- **Updates:** a push to `main` goes live by itself within about 10 minutes, once GitHub's checks pass. If the new version doesn't start, the one before comes back. New files in `supabase/migrations` run on their own. The log is `/docker/xcalibruh/deploy.log`.
- **Other keys** (AI, Stripe): add them to `/docker/xcalibruh/app.env`, then run setup again.
- **Sign in with Google:** make an OAuth client (Web application) in Google Cloud with the redirect URI `https://db.<your domain>/auth/v1/callback`, then `sudo bash /docker/xcalibruh/src/ops/google.sh`. It asks for the client ID and secret.
- **Without a mailbox** sign-ups are closed, except the one account setup makes for you.
- **Backups:** the database, every night and before each update, 7 days, in `/docker/xcalibruh/backups`. They're on the same server and don't include uploaded files, so copy them elsewhere before launch. Keep a copy of `/docker/xcalibruh/.env` in a password manager too: without its `TOKEN_KEY` the saved X sign-ins can't be read.

`ops/docker-compose.yml` already has the settings in the next section.

## Supabase Auth settings

- **Email through Claritia**, our own email service: once the app is live, `sudo bash /docker/xcalibruh/src/ops/emails.sh`. It makes the key, lists the DNS records and switches the app and sign-in over. `off` at the end goes back to the mailbox. About $0.10 per 1,000 emails (check).
- **Sign-in emails** without it: point the mail templates at `APP_URL/email-templates/<name>.html` (`confirmation`, `magic-link`, `recovery`, `invite`, `email-change`, `reauthentication`).
- **Limits on guessing:** turn on the password hook `pg-functions://postgres/public/hook_password_verification_attempt` and the two-factor hook `pg-functions://postgres/public/hook_mfa_verification_attempt`.
- **Redirects:** allow `APP_URL/**`.

## Checks

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

GitHub runs these on every push to `main`. The database tests start their own Postgres and are skipped where there is none.

## Where things are

| Folder | What's in it |
|---|---|
| `src/app` | Pages, API routes |
| `src/components` | The interface. `home` is the homepage |
| `src/vendor/hairline` | Our copy of the line figures |
| `content/blog` | The blog's posts and other tools' prices. `docs/blog.md` says how to write one, `docs/blog-plan.md` lists all 200 |
| `src/lib` | The rules: posting, billing, teams, AI |
| `src/lib/providers` | Everything that talks to X: `x.ts` directly, `postforme.ts` through Post for Me |
| `supabase/migrations` | The database |
| `ops` | Hosting: setup, updates, backups |
| `packages` | The JavaScript client, the command line tool and the MCP connector |
| `claude-plugin` | The plugin for Claude |

## What's next

1. Hosting, the domain and live keys.
2. Terms and privacy pages. Sign-up links to them.
