# portfolio

Personal site + MDX blog. Next.js 16 · React 19 · TypeScript 7 · Tailwind CSS 4 · velite · Shiki. Self-hosted: Docker → GHCR → DigitalOcean droplet behind Caddy.

## Getting started

Requires Bun (version pinned in `package.json` → `packageManager`). The build needs no network.

```bash
bun install
bun dev              # http://localhost:3000 — builds content first
```

Content changes during dev:

```bash
bun run velite:watch # in a second terminal
```

### Environment

| Variable          | When    | Required | Purpose                                                                                                                                               |
| ----------------- | ------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LASTFM_API_KEY`  | runtime | no       | Last.fm API key for `/api/now-playing`. Unset, the widget always reports idle and startup logs a warning; set only one of the pair and startup fails. |
| `LASTFM_USERNAME` | runtime | no       | Last.fm user whose current track is shown.                                                                                                            |

| `GLITCHTIP_DSN` | runtime | no | GlitchTip DSN for server-side errors. Unset, the server reports nothing. |
| `NEXT_PUBLIC_GLITCHTIP_DSN` | build | no | Same DSN for browser errors, inlined at build time (Docker build arg). Unset, the browser reports nothing. |
| `NEXT_PUBLIC_GIT_SHA` | build | no | Commit SHA used as the error-tracking release; CI passes `github.sha`. |
| `GLITCHTIP_TEST_ROUTE` | runtime | no | Set to `1` to open `/error-test`, which throws a labelled test error. Anything else, or unset, answers 404. |

Locally they go in `.env.local` (see `.env.example`); on the droplet in `/opt/portfolio/.env`.

## Development

### Scripts

| Command                               | What it does                                                                                  |
| ------------------------------------- | --------------------------------------------------------------------------------------------- |
| `bun dev`                             | velite + `next dev`                                                                           |
| `bun run build`                       | velite + `next build`                                                                         |
| `bun start`                           | `next start` (local only — production runs `server.js`)                                       |
| `bun run generate`                    | velite + `next typegen`                                                                       |
| `bun run typecheck`                   | `generate` + `tsc --noEmit`                                                                   |
| `bun run test`                        | `bun test`                                                                                    |
| `bun run audit`                       | `bun audit --audit-level=high`                                                                |
| `bun run knip`                        | unused files, exports and dependencies                                                        |
| `bun run jscpd`                       | duplication in `src/` (fails above 1 %)                                                       |
| `bun run depcruise`                   | module graph: no cycles, orphans or dev deps in `src/`                                        |
| `bun run lint` / `lint:fix`           | ESLint                                                                                        |
| `bun run format` / `format:check`     | Prettier                                                                                      |
| `bun run velite` / `velite:watch`     | build / watch the content pipeline                                                            |
| `bun run optimize:images <src> <out>` | webp q78, ≤2000px long edge copies into `<out>` — run before adding images to `public/images` |
| `bun run test:smoke`                  | smoke test against `SMOKE_BASE_URL` (CI: the candidate image)                                 |

## Content authoring

- `content/blog/<slug>.mdx` — frontmatter (title, description, date, category, tags, cover, draft) + MDX body. Supports `<Note>` and `<Warn>` shortcodes.
- `content/projects/<slug>.mdx` — frontmatter (title, summary, category, order, stack, repo, url, images, highlights) + MDX body.
- `content/site.json` — name, role, location, title/description, canonical `url`, email, locale and `nav`.
- `content/experiences/*.json`, `content/education/*.json`, `content/data/{skills,stacks,socials}.json` — typed arrays.

All content is Zod-validated at build time by [`velite.config.ts`](./velite.config.ts). A broken schema fails the build with a precise error.

### Images

Content images live in `public/images/`, in git, and ship with the app.

1. `bun run optimize:images <source-dir> <output-dir>` — writes webp q78 copies, long edge capped at 2000px, to the output folder; the sources are left untouched.
2. Copy the output into `public/images/`, preserving the subpath.
3. Reference it root-relative: `/images/projects/foo/cover.webp`. Paths outside `/images/` fail the build.

The build reads each image's dimensions from `public/images` and fails if the file is missing.

## Design system

- Terminal-aesthetic (Warp / Ghostty flavor). Hermit (self-hosted woff2 via `next/font/local`, `src/fonts/hermit/`) everywhere; the OTFs feed the OG images. OKLCH tokens in [`src/styles/tokens.css`](./src/styles/tokens.css).
- Dark default, `.light` override. Toggle via `ThemeProvider`.
- Motion: CSS-only transitions. No JS animation libraries.
- `prefers-reduced-motion: reduce` zeros the duration tokens globally — single source of truth.

## Error tracking

Errors go to a self-hosted [GlitchTip](https://glitchtip.com) (Sentry compatible) through the official `@sentry/nextjs` SDK. Both DSNs are optional: with neither set nothing initialises and nothing is sent.

- **Server:** `src/instrumentation.ts` initialises the SDK from `GLITCHTIP_DSN` and exports `onRequestError`, which reports errors from Server Components, route handlers and the proxy.
- **Browser:** `src/instrumentation-client.ts` initialises it from `NEXT_PUBLIC_GLITCHTIP_DSN` (uncaught errors and unhandled rejections). `src/app/error.tsx` and `src/app/global-error.tsx` report render errors caught by the boundaries; an error that carries a `digest` was already reported by the server, so it is not sent twice.
- **Error pages:** `error.tsx`, `global-error.tsx` and `not-found.tsx` show the `digest` as the reference id and offer retry and home links. The digest is the same id the server log prints.
- **What is sent:** errors only. No tracing, replay, profiling, sessions or client reports. Cookies, headers, request bodies, query strings, user info, IP, local variables and breadcrumbs are dropped by the shared options of [`@jubstaa/glitchtip`](https://www.npmjs.com/package/@jubstaa/glitchtip), which `src/lib/glitchtip.ts` spreads into `Sentry.init`. `release` is the commit SHA, `environment` is `NODE_ENV`. Extension and aborted-request noise is ignored.
- **CSP:** `connect-src` allows `https://errors.webgooh.tech/api/` and nothing else. A DSN on another host needs the constant in `next.config.ts` changed.

Setup: create a GlitchTip project `portfolio` (platform Next.js) and copy its DSN into `GLITCHTIP_DSN` (Infisical project `portfolio`, rendered into `/opt/portfolio/.env`) and into the GitHub repository variable `NEXT_PUBLIC_GLITCHTIP_DSN`, which `ci.yml` passes to the image build as a build arg. The DSN is not a secret. The browser DSN reaches the bundle only through a rebuilt image, so push a commit after setting the variable.

Verify: set `GLITCHTIP_TEST_ROUTE=1` in the environment, restart, open `/error-test` and look for `GlitchTip test error` in the project; remove the flag afterwards.

Source maps are not uploaded yet: the build emits none for the browser, so server and browser stack traces show bundled code. A follow-up can enable them and upload with the `sourcemaps` action of `Jubstaaa/deploy-actions` (release name: the commit SHA).

## Deployment

`.github/workflows/ci.yml` runs on every PR, and deploy reuses its `image` job; `.github/workflows/deploy.yml` runs on `main` and on manual dispatch. Shared setup is the `.github/actions/setup-bun` composite action; the deploy itself uses [Jubstaaa/deploy-actions](https://github.com/Jubstaaa/deploy-actions) (`ssh` with a pinned host key, `compose` for the health-gated release through the host's forced command), shared with the other apps on the droplet.

1. **check** — Trivy (lockfile, Dockerfile, secrets), format, lint, typecheck, tests, dependency audit, knip, jscpd, dependency-cruiser and actionlint. New advisories between pushes come from GitHub's Dependabot alerts, which Renovate reads, not a scheduled run.
2. **image** — builds the Docker image (`output: 'standalone'`, Node 26 LTS runner), runs it with the production compose file (fetched from [webgooh-stacks](https://github.com/Jubstaaa/webgooh-stacks/tree/main/apps/portfolio), where it lives), runs `bun run test:smoke` against it, and on `main` pushes exactly that image as `ghcr.io/jubstaaa/portfolio:<commit-sha>`. The required `check` passes only when both jobs succeeded (`re-actors/alls-green`), and the deploy runs both again on `main`, because the merged tree is not the one any pull request tested.
3. **deploy** (`main` only, `Production` environment) — the deploy key can only run `deploy-app portfolio` on the droplet, which releases the tag: `docker compose up --wait` with `IMAGE_TAG=<sha>` on the compose file webgooh-stacks installed. If the container is not healthy within 120 s it rolls back to the previously running tag and fails the job. `/opt/portfolio/release.env` records the current and previous tags, and `:latest` moves to the released SHA, so it always means "what production runs".

On pull requests only, a `lighthouse` job also runs Lighthouse CI (`lighthouserc.json`; `bun run lighthouse` after a build) on the home, about, projects, blog, one blog post and contact pages, served by `next start`, and fails below 0.9 for performance, 0.95 for accessibility and best practices, and 1 for SEO. It uses the shared `lighthouse` workflow of deploy-actions: each page job builds the site and audits one page, side by side; the deploy skips it.

After a healthy deploy the job purges the Cloudflare cache (`CF_PURGE_TOKEN`, a token scoped to Cache Purge on this zone only). HTML is cached at the edge until that purge; requests for RSC payloads (`?_rsc`, `RSC` header), `/api/*` and `/_next/image` bypass the cache.

The container listens on `127.0.0.1:3002`; the shared Caddy in `/opt/proxy` terminates TLS and reverse-proxies `ilkerbalcilar.com` to it.

GitHub configuration: secrets `DO_HOST`, `DO_USER`, `DO_SSH_KEY`, `DO_KNOWN_HOSTS`, `CF_PURGE_TOKEN` (in the `Production` environment); repository variable `CF_ZONE_ID`.

### Rollback

- **Preferred:** `gh workflow run deploy.yml --ref main -f image_tag=<good-sha>` — redeploys an existing image with the same health gate and automatic rollback, then promotes it to `:latest`.
- **Break-glass, on the droplet:** `cd /opt/portfolio && IMAGE_TAG=<good-sha> docker compose up -d --wait`. The next push to `main` deploys over it, so revert or fix forward before pushing again.

Find good SHAs in `/opt/portfolio/release.env` (`PREVIOUS_TAG`), `git log --first-parent main`, or the GHCR package page.

### Droplet layout

- `/opt/portfolio/` — `docker-compose.yml` and `deploy.env` (installed by webgooh-stacks; change them there), `.env`, `release.env`, `cache/images/` (the persisted `/_next/image` cache, capped by `images.maximumDiskCacheSize`).
- `/opt/proxy/` — the shared Caddy for every site on the droplet. The `ilkerbalcilar.com` block only accepts Cloudflare IPs (`cfonly`) and holds requests for up to 30 s (`lb_try_duration`) while a deploy recreates the container, so visitors see a short wait instead of a 502.

### Dependency updates

Renovate opens weekly PRs (Monday nights, rules shared from `Jubstaaa/configs`). Patch and minor updates of npm packages merge themselves, through GitHub's auto-merge, once the required checks (`check`, `image`) pass. Majors, GitHub Actions and the Docker base image all wait for review, patch releases included. Renovate rebases a branch that fell behind `main` itself, which re-runs the checks.

### Monitoring

Nothing in this repo monitors the site — the environment already does: UptimeRobot (uptime and alerts), Beszel (host and container metrics), and the container healthcheck that every deploy waits on. The shared inventory of what runs on the droplet lives outside the repo (`~/.claude/specs/infra/`).

## License

MIT
