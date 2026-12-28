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

To connect an X account, make an app at developer.x.com with OAuth 2.0 on, set its callback to `http://localhost:3000/integrations/social/x`, and add its two keys to `.env.local`.

The app also runs the posting jobs. Set `RUN_JOBS=0` on a copy that should only serve pages.

## Supabase Auth settings

- **Sign-in emails:** point the mail templates at `APP_URL/email-templates/<name>.html` (`confirmation`, `magic-link`, `recovery`, `invite`, `email-change`, `reauthentication`).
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
| `src/lib` | The rules: posting, billing, teams, AI |
| `src/lib/providers/x.ts` | Everything that talks to X |
| `supabase/migrations` | The database |
| `packages` | The JavaScript client, the command line tool and the MCP connector |
| `claude-plugin` | The plugin for Claude |

## What's next

1. Post through Post for Me, so people can connect X without us having our own X app.
2. Hosting, the domain and live keys.
3. Terms and privacy pages. Sign-up links to them.
