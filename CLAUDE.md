# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is the documentation site for the [Mantle Framework](https://github.com/alleyinteractive/mantle-framework) — a Laravel-inspired framework for building applications with WordPress. The site is built with Docusaurus 3 and hosted at https://mantle.alley.com on Cloudflare Pages, deployed by GitHub Actions (`.github/workflows/deploy.yml`): pushes to `main` deploy to production and same-repo PRs get a preview deploy.

## Commands

```bash
npm install          # install dependencies (requires Node >= 22, see .nvmrc)
npm run dev          # start local dev server (alias for `docusaurus start`)
npm run build        # build static site into build/
npm run serve        # serve built site locally
npm run typecheck    # run `tsc` against docusaurus.config.ts / sidebars.ts / src/
npm run clear        # clear Docusaurus cache (.docusaurus/)
```

Versioning (managing released doc versions):

```bash
npm run docusaurus docs:version <version>   # snapshot current docs/ into versioned_docs/
```

Broken links fail the build (`onBrokenLinks: 'throw'` in `docusaurus.config.ts`). Always run `npm run build` to verify link integrity before committing doc changes that move or rename pages.

## Architecture

- **`docs/`** — the unreleased documentation (labeled "2.x" in the UI, served at `/docs/next/...` with an unreleased banner). The default version is `1.x` (`lastVersion` in `docusaurus.config.ts`), served at `/docs/...` from `versioned_docs/version-1.x/`.
- **`versioned_docs/version-<X>/`** — snapshots of older doc versions. `versions.json` lists them. Do not edit current docs and expect old versions to update; each version is an independent copy.
- **`versioned_sidebars/`** — sidebar configuration frozen at each version snapshot.
- **`sidebars.ts`** — sidebar config for the current docs. All top-level pages must be listed here or under a `generated-index` category to appear in navigation.
- **`docusaurus.config.ts`** — site config. Notable: `lastVersion: '1.x'`, Algolia search (`indexName: 'mantle'`), `gtag` analytics, Prism languages (`bash, json, php, diff`), and the `@signalwire/docusaurus-plugin-llms-txt` plugin + theme (see AI-agent docs below).
- **`src/theme.ts`** — custom Prism light/dark themes imported by `docusaurus.config.ts`.
- **`src/pages/index.tsx`** — custom homepage (not a doc page).
- **`src/components/`** — React components used in MDX pages (`HomepageFeatures`, `HomepageExamples`, `Features`, `TOCInlineWrapped`).
- **`wrangler.toml`** — Cloudflare Pages project config (name, build output dir, compatibility date). `wrangler pages deploy` (run by the Deploy workflow) and `wrangler pages dev` both read it.
- **`static/_redirects`** — Cloudflare Pages redirects (Netlify-compatible syntax, default status 302). When renaming/moving a doc page, add a 301 redirect here rather than leaving broken inbound links.
- **`static/_headers`** — response headers (e.g. the `Link` / `X-Llms-Txt` discovery headers on `/`).
- **`functions/_middleware.ts`** — Pages Function on `/` and `/docs/*` (scoped by `static/_routes.json`) that does `Accept`-header content negotiation: clients preferring `text/markdown`/`text/plain` over `text/html` get the `.md` source (or `/llms.txt` for `/`) instead of the rendered page. Test locally with `npm run build && npx wrangler pages dev`.
- **`static/`** — served at site root (images, favicon, etc.).

## AI-agent docs (llms.txt)

The site is built to be consumed by LLMs/agents, not just browsers:

- `@signalwire/docusaurus-plugin-llms-txt` generates `/llms.txt` (index) and `/llms-full.txt` (full corpus) at build time, plus per-page `.md` files. Configured in `docusaurus.config.ts` to include the default (`1.x`) docs only — older versions (`/docs/0.12.x/**`) and the unreleased docs (`/docs/next/**`) are excluded.
- `@signalwire/docusaurus-theme-llms-txt` adds the "Copy as Markdown" / "Open in ChatGPT/Claude" UI on doc pages.
- These generated files are excluded from `sitemap.xml` (see `sitemap.ignorePatterns`) and the edge function serves them via content negotiation.
- When adding plugins or changing the docs structure, keep these exclusion lists in sync so versioned/draft content doesn't leak into the LLM corpus.

## Adding or editing documentation

- Current docs live in `docs/`. Use `.md` for plain Markdown, `.mdx` when you need React/JSX (e.g., `<Tabs>`, custom components).
- When moving or renaming a doc page, update `sidebars.ts` AND add a 301 entry to `static/_redirects`.
- 1.x (`versioned_docs/version-1.x/`) and 2.x (`docs/`) are both maintained. Any fix or feature that applies to both versions must be made in both places in the same change; editing one copy does not update the other. Only 2.x-only changes (such as the database-backed queue) go in `docs/` alone, and only 1.x-only changes go in `versioned_docs/version-1.x/` alone. Touch `versioned_docs/version-0.12.x/` only for corrections that apply to that release.
- Redirect-only URL rewrites belong in `static/_redirects`, not in Docusaurus config.

## Documentation style (from .github/copilot-instructions.md)

Authoritative style guide lives at `.github/copilot-instructions.md`. Key rules:

- **PHP code samples**: tabs for indentation, WordPress coding standards, PHP 8.3+, always include the relevant `use` statements, no `<?php` tags.
- **Test code samples**: PSR-4 class naming but keep tab indentation.
- Use Docusaurus admonitions (`:::tip`, `:::note`, `:::warning`, `:::danger`) for callouts.
- Use `<Tabs>` / `<TabItem>` (imported from `@theme/Tabs` / `@theme/TabItem`) for multi-variant code examples — this requires `.mdx`.
- Voice: direct ("you"), active, Laravel-docs-style progression (what → why → basic → advanced).
- Frontmatter with `title`, `description`, and optional `sidebar_position` on pages that need ordering.
