# AGENTS.md

Notes for OpenCode sessions working in `@jorgejhms/astro-seo-meta-tags`
(an Astro SEO meta-tags component published to npm).

## Commands

- **Only verification command:** `pnpm run check` → `astro check` (type-checks `.ts` + `.astro`).
- There is **no build, test, lint, or format script**. Don't assume one exists or add one unless asked.
- Package manager is **pnpm** (see `pnpm-lock.yaml`).

## Source-is-publish (no build step)

This package is published as **raw `.astro` + `.ts`** per Astro's packaging guide — there is no compile step and no `dist/`. Edit source files directly; they ship as-is.

- Only the three files in `package.json` `"files"` are published: `index.ts`, `MetaTags.astro`, `schema.ts`.
- **Any new module must be added to BOTH `"files"` and `"exports"`** to be importable after publish. Preview with `pnpm pack --dry-run`.
- `index.ts` is a barrel re-export. `MetaTags.astro` is the component. `schema.ts` holds framework-agnostic JSON-LD helpers (`generateProductSchema`, `sanitizeJsonLd`, types) and is deliberately free of project-specific coupling — keep it that way.

## pnpm-workspace.yaml is NOT a monorepo

`pnpm-workspace.yaml` exists solely for the pnpm 11+ `allowBuilds` fix (esbuild/sharp), which `astro check` needs. This is a single package, not a workspace. Do not treat it as a monorepo.

## Local dev

A `demo/` folder may exist locally to develop against a real Astro app, but it is **excluded from type-checking** (`tsconfig.json`) and **not shipped**. Treat it as scratch space, not part of the package.

## Conventions

- TypeScript uses `astro/tsconfigs/strict` — keep types strict.
- Source files carry **MPL-2.0** headers; preserve them on new files.
- `sanitizeJsonLd()` escapes `<` to prevent `</script>` breakouts when embedding JSON-LD. Never bypass it or drop the escaping.
- Every `script`/metadata change should stay framework-agnostic and keep the Astro `site`/`Astro.url` resolution flow intact.
