# portfolio

Personal site and MDX blog at [ilkerbalcilar.com](https://ilkerbalcilar.com).

## Architecture

```mermaid
flowchart LR
    content[content/*.mdx and *.json] -->|velite, Zod| next[Next.js 16 standalone]
    next --> image[Docker image on GHCR]
    image -->|compose, forced command| container[Container on the droplet]
    visitor[Visitor] --> cf[Cloudflare cache] --> caddy[Shared Caddy] --> container
    container --> lastfm[Last.fm now playing]
    container --> gt[GlitchTip]
```

All content is files in `content/`, validated by Zod in `velite.config.ts` at build time, so a broken entry or a missing image fails the build. The site runs as a Next.js standalone container behind the droplet's shared Caddy, which accepts only Cloudflare IPs and holds requests for up to 30 seconds while a deploy recreates the container.

- The design is terminal-flavoured: the self-hosted Hermit font everywhere, OKLCH tokens in `src/styles/tokens.css`, dark by default, CSS-only motion, and `prefers-reduced-motion` zeroes every duration token in one place.
- Content images live in `public/images/` in git and are referenced root-relative; anything outside `/images/` fails the build.
- HTML is cached at the Cloudflare edge until each deploy purges it; RSC payloads, `/api/*` and `/_next/image` bypass the cache.
- Errors go to GlitchTip through `@sentry/nextjs` with the privacy options of [`@jubstaa/glitchtip`](https://www.npmjs.com/package/@jubstaa/glitchtip). The CSP allows only `https://errors.webgooh.tech/api/`, so a DSN on another host needs the constant in `next.config.ts` changed.

## Getting started

```bash
bun install
bun dev
```

`bun dev` builds the content first; run `bun run velite:watch` in a second terminal to rebuild it on change. The build needs no network.

### Environment

Locally in `.env.local` (see `.env.example`); on the droplet in `/opt/portfolio/.env`, rendered from Infisical.

| Variable                    | When    | Purpose                                                                                                         |
| --------------------------- | ------- | --------------------------------------------------------------------------------------------------------------- |
| `LASTFM_API_KEY`            | runtime | Last.fm key for `/api/now-playing`; unset, the widget reports idle. Setting only one of the pair fails startup. |
| `LASTFM_USERNAME`           | runtime | Last.fm user whose current track is shown                                                                       |
| `GLITCHTIP_DSN`             | runtime | Server-side error reports; unset, nothing is sent                                                               |
| `NEXT_PUBLIC_GLITCHTIP_DSN` | build   | Browser error reports, inlined by the Docker build from the repository variable                                 |
| `NEXT_PUBLIC_GIT_SHA`       | build   | The error-tracking release; CI passes the commit SHA                                                            |

## Usage

- `content/blog/<slug>.mdx`: frontmatter (title, description, date, category, tags, cover, draft) and an MDX body with `<Note>` and `<Warn>` shortcodes.
- `content/projects/<slug>.mdx`: frontmatter (title, summary, category, order, stack, repo, url, images, highlights) and an MDX body.
- `content/site.json`, `content/experiences/`, `content/education/` and `content/data/`: site settings and typed lists.

Before adding images, run `bun run optimize:images <source-dir> <output-dir>` (WebP q78, long edge at most 2000 px) and copy the output into `public/images/`, keeping the subpath.

## Development

```bash
bun run format:check && bun run lint && bun run typecheck && bun run test
bun run knip && bun run jscpd && bun run depcruise
bun run build && bun run lighthouse
```

## Deployment

Pull requests run `ci.yml`: the quality gate, an image build smoke-tested with the production compose file from [webgooh-stacks](https://github.com/Jubstaaa/webgooh-stacks/tree/main/apps/portfolio), and Lighthouse CI on six pages. On `main`, `deploy.yml` runs the checks again on the merged tree, pushes `ghcr.io/jubstaaa/portfolio:<sha>` and releases it through the `compose` action of [deploy-actions](https://github.com/Jubstaaa/deploy-actions): the host waits for a healthy container, rolls back to the previous tag otherwise, moves `:latest` and the job then purges the Cloudflare cache.

To roll back, run `gh workflow run deploy.yml --ref main -f image_tag=<good-sha>`; `/opt/portfolio/release.env` records the previous tag. As a break-glass on the droplet, `cd /opt/portfolio && IMAGE_TAG=<good-sha> docker compose up -d --wait`, then revert or fix forward before the next push.

## License

[MIT](LICENSE)
