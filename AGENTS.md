# AGENTS.md

Notes for OpenCode sessions working in `@jorgejhms/astro-seo-meta-tags`
(an Astro SEO meta-tags component published to npm).

## Commands

- **Type-checking (verification):** `pnpm run check` → `astro check` (type-checks `.ts` + `.astro`).
- **Lint:** `pnpm run lint` → `eslint .`.
- **Formatting:** `pnpm run format` → `prettier . --write` (whole repo, respects `.prettierignore`); use `pnpm run format:check` to verify without writing.
- There is **no build or test script** — don't assume one exists or add one unless asked.
- Package manager is **pnpm** (see `pnpm-lock.yaml`).

## Package layout (Astro component template)

This package follows Astro's official component template layout (`npm create astro -- --template component`):

```
seo-meta-tags/
├── index.ts          # package entry point / barrel (re-exports from src/)
├── src/
│   ├── MetaTags.astro
│   └── schema.ts
├── package.json
├── tsconfig.json
└── pnpm-workspace.yaml
```

This package is published as **raw `.astro` + `.ts`** — there is no compile step and no `dist/`. Edit source files directly; they ship as-is.

- `index.ts` is the only entry point and lives at the root. It re-exports the component and helpers from `src/`. All public API goes through `index.ts` (plus the documented `/schema` subpath).
- Component source files live under `src/`. Only `src` + `index.ts` are listed in `package.json` `"files"` — that is what ships to npm. Preview with `pnpm pack --dry-run`.
- `src/MetaTags.astro` is the component. `src/schema.ts` holds framework-agnostic JSON-LD helpers (`resolveJsonLd`, `sanitizeJsonLd`, `JsonLd`) and is deliberately free of project-specific coupling — keep it that way.
- A new component/module goes in `src/`; if it must be importable by name, also re-export it from `index.ts`.

## pnpm-workspace.yaml is NOT a monorepo

`pnpm-workspace.yaml` exists solely for the pnpm 11+ `allowBuilds` fix (esbuild/sharp), which `astro check` needs. This is a single package with a flat `src/` layout, not a workspace. Do not treat it as a monorepo.

## Local dev

A `demo/` folder may exist locally to develop against a real Astro app, but it is **excluded from type-checking** (`tsconfig.json`) and **not shipped**. Treat it as scratch space, not part of the package.

## Releasing

Versioning + changelog are automated with [commit-and-tag-version](https://github.com/absolute-version/commit-and-tag-version) (`pnpm run release`), driven by **conventional commits**.

- `pnpm run release` generates/updates `CHANGELOG.md`, bumps `package.json` `version`, commits `chore(release): x.y.z` and tags `vx.y.z` from commits since the last tag.
- The release commit + tag are local; `npm publish --access public` is still run manually afterward.
- Conventional-commits tooling treats `BREAKING CHANGE` as a **major** bump. This package is `0.x`, where breaking changes should bump the **minor** — override per release with `pnpm run release -- --release-as 0.x.0`.

## Conventions

- **Commit messages are in English**, following conventional commits (`type(scope): subject`). This matches the existing history and feeds the auto-generated changelog (see Releasing).
- TypeScript uses `astro/tsconfigs/strict` — keep types strict.
- Source files carry **MPL-2.0** headers; preserve them on new files.
- `sanitizeJsonLd()` escapes `<` to prevent `</script>` breakouts when embedding JSON-LD. Never bypass it or drop the escaping.
- Every `script`/metadata change should stay framework-agnostic and keep the Astro `site`/`Astro.url` resolution flow intact.
