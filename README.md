# portfolio

Personal site and MDX blog at [ilkerbalcilar.com](https://ilkerbalcilar.com).

## Architecture

```mermaid
flowchart LR
    content[content/*.mdx and *.json] -->|velite, Zod| next[Next.js 16 static export]
    next -->|static action, forced command| files[out/ on the droplet]
    visitor[Visitor] --> cf[Cloudflare cache] --> caddy[Shared Caddy] --> files
    browser[Visitor's browser] --> gt[GlitchTip]
```

All content is files in `content/`, validated by Zod in `velite.config.ts` at build time, so a broken entry or a missing image fails the build. The site is a Next.js static export served as plain files by the droplet's shared Caddy, which accepts only Cloudflare IPs and also sets the security headers, the CSP and the legacy redirects (in [webgooh-proxy](https://github.com/Jubstaaa/webgooh-proxy)). There is no server code.

- The design is terminal-flavoured: the self-hosted Hermit font everywhere, OKLCH tokens in `src/styles/tokens.css`, dark by default, CSS-only motion, and `prefers-reduced-motion` zeroes every duration token in one place.
- Content images live in `public/images/` in git and are referenced root-relative; anything outside `/images/` fails the build.
- Images are resized into WebP variants at build time by [next-image-export-optimizer](https://github.com/niels-io/next-image-export-optimizer), so `srcset` works without an image server.
- Search is [Pagefind](https://pagefind.app): `pagefind --site out` indexes the post and project pages after the build, and the ⌘K dialog and the terminal's `search` command query that static index in the browser. It needs `'wasm-unsafe-eval'` in the CSP and a build, so it is empty under `bun dev`.
- HTML is cached at the Cloudflare edge until each deploy purges it.
- Browser errors go to GlitchTip through `@sentry/nextjs` with the privacy options of [`@jubstaa/glitchtip`](https://www.npmjs.com/package/@jubstaa/glitchtip). The CSP in Caddy allows only `https://errors.webgooh.tech/api/`.

## Getting started

Requires Docker only.

```sh
docker compose up --watch
```

This installs the dependencies inside the container, builds the content and serves the site on http://localhost:3000 with hot reload; changing `package.json` or `bun.lock` restarts it. To rebuild the content on change, run `docker compose exec dev bun run velite:watch` in a second terminal. The build needs no network. The first run also installs the lefthook `pre-push` hook, which runs `bun run verify` in the container before every push; if the hook is missing, write it with `docker compose run --rm dev bunx lefthook install`.

### Environment

Locally in `.env.local` (see `.env.example`); in CI from repository variables. Both are inlined at build time.

| Variable                    | Purpose                                              |
| --------------------------- | ---------------------------------------------------- |
| `NEXT_PUBLIC_GLITCHTIP_DSN` | Browser error reports; unset, nothing is sent        |
| `NEXT_PUBLIC_GIT_SHA`       | The error-tracking release; CI passes the commit SHA |

## Usage

- `content/blog/<slug>.mdx`: frontmatter (title, description, date, category, tags, cover, draft, series) and an MDX body with `<Note>` and `<Warn>` shortcodes. Posts that share a `series` name get a parts list ordered by date; up to three posts with shared tags or the same category are listed as related; the reading time comes from velite's `s.metadata()`.
- `content/projects/<slug>.mdx`: frontmatter (title, summary, category, order, stack, repo, url, images, highlights) and an MDX body.
- `content/site.json`, `content/experiences/`, `content/education/` and `content/data/`: site settings and typed lists.

Before adding images, run `docker compose run --rm dev bun run optimize:images <source-dir> <output-dir>` (WebP q78, long edge at most 2000 px) and copy the output into `public/images/`, keeping the subpath.

## Development

```sh
docker compose run --rm dev bun run verify
```

`verify` runs format check, lint, typecheck, test, knip, jscpd, depcruise and build, in the order of the CI quality gate. Each step is also its own script, for example `docker compose run --rm dev bun run lint`. Lighthouse needs a browser and runs in CI on pull requests.

To check the production export, serve `out/` on port 3000 with clean URLs, like Caddy does (stop `docker compose up` first, it holds the port):

```sh
docker compose run --rm --service-ports dev bun run start
```

## Deployment

Pull requests run `ci.yml`: the quality gate, a static build smoke-tested with `e2e/site.smoke.ts`, Lighthouse CI on six pages and the visual tests. On `main`, `deploy.yml` runs the same checks on the merged tree and ships that build's `out/` with the `static` action of [deploy-actions](https://github.com/Jubstaaa/deploy-actions): an atomic switch on the host that restores the previous release when the site stops answering. The job then purges the Cloudflare cache.

To roll back, revert the commit on `main` through a pull request. For a faster switch, the host keeps the last five releases: from a checkout of `Jubstaaa/deploy-actions`, run `ssh <droplet> 'bash -s -- rollback /opt/proxy/sites portfolio' < static/release.sh`, then revert the cause, because the next deploy replaces it.

## License

[MIT](LICENSE)
