# portfolio

Personal site and MDX blog at [ilkerbalcilar.com](https://ilkerbalcilar.com).

## Architecture

```mermaid
flowchart LR
    content[content/*.mdx and *.json] -->|velite, Zod| next[Next.js 16 static export]
    next -->|Docker image, Kamal| nginx
    visitor[Visitor] --> cf[Cloudflare cache] --> tunnel["Cloudflare Tunnel (cloudflared on the host)"] --> proxy[kamal-proxy on 127.0.0.1:3100] --> nginx[nginx image, Kamal]
    browser[Visitor's browser] --> sentry[Sentry EU]
```

All content is files in `content/`, validated by Zod in `velite.config.ts` at build time, so a broken entry or a missing image fails the build. The site is a Next.js static export served by an unprivileged nginx image (`nginx.conf`: the security headers, the CSP, the legacy redirects, the OG image type, hashed `/_next/static/` cached for a year and everything else revalidated) behind kamal-proxy on 127.0.0.1:3100, which Cloudflare reaches through a Cloudflare Tunnel (cloudflared on the host). There is no server code.

- The design is terminal-flavoured: the self-hosted Hermit font everywhere, OKLCH tokens in `src/styles/tokens.css`, dark by default, CSS-only motion, and `prefers-reduced-motion` zeroes every duration token in one place.
- Content images live in `public/images/` in git and are referenced root-relative; anything outside `/images/` fails the build.
- Images are resized into WebP variants at build time by [next-image-export-optimizer](https://github.com/niels-io/next-image-export-optimizer), so `srcset` works without an image server.
- Search is [Pagefind](https://pagefind.app): `pagefind --site out` indexes the post and project pages after the build, and the ⌘K dialog and the terminal's `search` command query that static index in the browser. It needs `'wasm-unsafe-eval'` in the CSP and a build, so it is empty under `bun dev`.
- HTML is cached at the Cloudflare edge until each deploy purges it.
- Browser errors go to Sentry (EU region, project `portfolio`) through `@sentry/nextjs` with the shared privacy options of `@jubstaa/config/sentry` (`src/lib/sentry.ts`). The image build uploads the browser source maps to the release and removes them from the export, so they are not served. The CSP in `nginx.conf` allows only the Sentry EU ingest origin `https://*.ingest.de.sentry.io` for them.

## Getting started

Requires Docker only.

```sh
docker compose up --watch
```

This installs the dependencies inside the container, builds the content and serves the site on http://localhost:3000 with hot reload; changing `package.json` or `bun.lock` restarts it. To rebuild the content on change, run `docker compose exec dev bun run velite:watch` in a second terminal. The build needs no network. The first run also installs the lefthook hooks of [`@jubstaa/config`](https://github.com/Jubstaaa/configs), which run in the container: `generate`, then ESLint and Prettier on the staged files before each commit, and `verify`, `audit` and alint before each push. If they are missing, install them with `docker compose run --rm dev bunx lefthook install`.

### Environment

Locally in `.env.local` (see `.env.example`); in CI from the folder `/portfolio` of the Infisical project `public-env`. Both are inlined at build time.

| Variable                 | Purpose                                                                                                  |
| ------------------------ | -------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SENTRY_DSN` | Browser error reports; unset, nothing is sent                                                            |
| `NEXT_PUBLIC_RELEASE_ID` | The error-tracking release; the image build sets it from `RELEASE_ID`                                    |
| `SENTRY_AUTH_TOKEN`      | Uploads the source maps to that release during the build; a BuildKit secret in CI, unset uploads nothing |

## Usage

- `content/blog/<slug>.mdx`: frontmatter (title, description, date, category, tags, cover, draft, series) and an MDX body with `<Note>` and `<Warn>` shortcodes. Posts that share a `series` name get a parts list ordered by date; up to three posts with shared tags or the same category are listed as related; the reading time comes from velite's `s.metadata()`.
- `content/projects/<slug>.mdx`: frontmatter (title, summary, category, order, stack, repo, url, images, highlights) and an MDX body.
- `content/site.json`, `content/experiences/`, `content/education/` and `content/data/`: site settings and typed lists.

Before adding images, run `docker compose run --rm dev bun run optimize:images <source-dir> <output-dir>` (WebP q78, long edge at most 2000 px) and copy the output into `public/images/`, keeping the subpath.

## Development

```sh
docker compose run --rm dev bun run verify
```

`verify` runs format check, lint, typecheck, test, knip, jscpd, depcruise and build, in the order of the CI quality gate. Each step is also its own script, for example `docker compose run --rm dev bun run lint`. The Playwright browser smoke test needs browsers and runs in CI on pull requests that change the site. Lighthouse audits the live site every Monday with the shared score assertions and opens an issue when it fails (`lighthouse.yml`).

To check the production export, serve `out/` on port 3000 with clean URLs, like nginx does (stop `docker compose up` first, it holds the port):

```sh
docker compose run --rm --service-ports dev bun run start
```

## Deployment

Pull requests run `ci.yml`: the quality gate, a static build smoke-tested with `e2e/site.smoke.ts`, an image build with a Trivy scan, and, when the site changes, a Playwright smoke test of the six pages in Chromium, Firefox and WebKit at desktop and mobile sizes. On a push to `main`, the same `ci.yml` runs the gate and smoke test on the merged tree, then, once `check` passed, its `deploy` job runs the reusable `kamal-deploy` workflow of [deploy-actions](https://github.com/Jubstaaa/deploy-actions): it builds the image (`Dockerfile`, with the release ID and Sentry DSN baked into the export), scans, pushes and attests it as `ghcr.io/jubstaaa/portfolio:<commit sha>`, and deploys the verified image with [Kamal 2](https://kamal-deploy.org) (`config/deploy.yml`); a commit that changes nothing the image is built from deploys nothing. Kamal starts the new container next to the old one and moves kamal-proxy once `/up` answers. Cloudflare caches the HTML at the edge until the next release: after a healthy deploy the `kamal` action purges `ilkerbalcilar.com` only. Only after a deploy that released a new version, `e2e/edge.smoke.ts` checks the headers and redirects through Cloudflare, and the same Playwright smoke test opens the six pages on https://ilkerbalcilar.com.

To roll back, run `rollback.yml` with an older commit SHA on main as `version`; its image must carry a provenance attestation from that commit.

## License

[MIT](LICENSE)
