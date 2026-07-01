# @jorgejhms/astro-seo-meta-tags

A drop-in [Astro](https://astro.build) component for SEO meta tags: **Open Graph**, **Twitter Cards**, **canonical URLs** and **JSON-LD structured data** — all from a single `<MetaTags />`.

- ✅ One component, all the `<head>` tags you usually need.
- ✅ Pass a single `metadata` object — ideal for data coming from a CMS, frontmatter or an API.
- ✅ Open Graph + Twitter Card support out of the box (Twitter falls back to OG, so you only set what differs).
- ✅ Canonical URL resolved automatically from `Astro.site` (or an explicit override), with query params (UTM, …) stripped by default.
- ✅ Canonical omitted automatically when `noindex` is set (per Google's recommendation).
- ✅ Robots enriched by default (`max-snippet:-1`, `max-image-preview:large`, `max-video-preview:-1`), fully overridable.
- ✅ Generic **JSON-LD** via the `jsonLd` prop for any schema.org type (Product, Article, Organization, …). Relative `image`/`logo`/`url` values are resolved to absolute URLs against your `site`.
- ✅ Safe JSON-LD embedding (escapes `</script>` breakouts).
- ✅ **SSR & Edge-safe by design**: no `fs`, no `child_process`, no build-time integration — renders identically in SSG, SSR (Node), and Edge runtimes.
- ✅ Published as native `.astro` + `.ts` (no build step, per [Astro's packaging guide](https://docs.astro.build/en/guides/integrations/#publishing-your-integration-to-npm)).

## Installation

```bash
npm install @jorgejhms/astro-seo-meta-tags
# or: pnpm add / yarn add / bun add
```

`astro` is a peer dependency (Astro 4, 5, 6, or 7).

## Quick start

All page metadata goes through a single `metadata` prop:

```astro
---
import { MetaTags } from "@jorgejhms/astro-seo-meta-tags";

const page = {
  title: "Kind of Blue — Miles Davis (180g Vinyl)",
  titleTemplate: "%s | Example Records",
  description: "1959 jazz masterpiece, 180g audiophile pressing. In stock, ships worldwide.",
  featuredImage: "https://example.com/img/kind-of-blue.jpg",
  ogImageWidth: 1200,
  ogImageHeight: 675,
  ogImageAlt: "Kind of Blue album cover",
  twitter: { card: "summary_large_image", site: "@examplerecords" },
  ogProperties: { locale: "en_US", site_name: "Example Records" },
};
---

<MetaTags metadata={page} />
```

> Set [`site`](https://docs.astro.build/en/reference/config-reference/#site) in `astro.config.mjs` so canonical URLs — and relative JSON-LD images — resolve to absolute URLs automatically.

## Structured data (JSON-LD)

Pass any schema.org object — or an array of them — via `jsonLd`. Each is rendered in its own sanitized `<script type="application/ld+json">`. Relative URLs in the standard URL-bearing fields (`image`, `logo`, `url`) are resolved against your `site`, in any shape: a URL string, a list of strings, or an `ImageObject`.

### E-commerce: Product

```astro
---
import { MetaTags, type JsonLd } from "@jorgejhms/astro-seo-meta-tags";

const name = "Kind of Blue (180g Vinyl)";
const description = "Miles Davis — 1959 jazz masterpiece, 180g audiophile pressing.";

const product: JsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  name,
  description,
  image: "/img/kind-of-blue.jpg", // → https://example.com/img/kind-of-blue.jpg
  sku: "COL-CL-1355",
  offers: {
    "@type": "Offer",
    url: "/products/kind-of-blue", // → https://example.com/products/kind-of-blue
    price: "89.00",
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
  },
};
---

<MetaTags
  metadata={{
    title: name,
    description,
    featuredImage: "https://example.com/img/kind-of-blue.jpg",
    jsonLd: product,
  }}
/>
```

> Need several blocks (e.g. a `Product` **and** a `BreadcrumbList`)? Pass an array: `jsonLd={[product, breadcrumbs]}`.

### Other types

`jsonLd` accepts any schema.org type — `Article`, `WebPage`, `Organization`, `FAQPage`, etc.:

```astro
---
import { MetaTags, type JsonLd } from "@jorgejhms/astro-seo-meta-tags";

const org: JsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Example Records",
  url: "https://example.com",
  logo: "/logo.png", // resolved against your site
};
---

<MetaTags metadata={{ title: "About", description: "…", jsonLd: org }} />
```

You can also resolve/sanitize manually with the exported helpers (e.g. when generating JSON-LD in an API endpoint):

```ts
import { resolveJsonLd, sanitizeJsonLd } from "@jorgejhms/astro-seo-meta-tags/schema";

const resolved = resolveJsonLd(jsonLdObject, "https://example.com");
const safe = sanitizeJsonLd(JSON.stringify(resolved)); // for set:html
```

## SSR & Edge compatibility

The component and its helpers contain **no** `node:*`, `fs`, `child_process`, or build-time hooks — only `Astro.url` / `Astro.site`, the `URL` constructor, and plain string ops. It therefore renders identically in:

- **Static generation (SSG)** — the default.
- **SSR on Node** (e.g. `@astrojs/node`).
- **SSR on the edge** (Cloudflare Workers/Pages, Vercel Edge) where Node APIs are unavailable.

## Props

### `<MetaTags metadata={...} />`

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | — *(req.)* | Page `<title>`; also `og:title`. |
| `titleTemplate` | `string` | — | Title template with a `%s` placeholder, e.g. `"%s \| My Site"`. |
| `description` | `string` | — *(req.)* | Meta description; also `og:description`. |
| `keywords` | `string` | — | Comma-separated meta keywords. |
| `author` | `string` | — | `<meta name="author">`. |
| `copyright` | `string` | — | `<meta name="copyright">`. |
| `themeColor` | `string` | — | `<meta name="theme-color">` (e.g. `"#ffffff"`). |
| `featuredImage` | `string` | — | `og:image` URL. |
| `ogImageWidth` | `number \| string` | — | `og:image:width` (recommended for Google Discover). |
| `ogImageHeight` | `number \| string` | — | `og:image:height`. |
| `ogImageAlt` | `string` | — | `og:image:alt`. |
| `type` | `string` | `"website"` | Open Graph `og:type`. |
| `canonicalUrl` | `string` | current URL | Canonical URL override. |
| `siteUrl` | `string` | `Astro.site` | Base origin for canonical + JSON-LD URL resolution. |
| `preserveQueryParams` | `boolean` | `false` | Keep query params on the canonical (default strips UTM, etc.). |
| `twitter` | `TwitterOverride` | — | Twitter Card config. Only set `twitter:*` tags are emitted. |
| `twitterCard` | `string` | — | *(legacy alias for `twitter.card`)*. |
| `twitterSite` | `string` | — | *(legacy alias for `twitter.site`)*. |
| `ogProperties` | `Record<string, string>` | — | Extra `og:*` properties (e.g. `{ locale, site_name }`). |
| `jsonLd` | `JsonLd` | — | Arbitrary JSON-LD object(s); relative `image`/`logo`/`url` resolved against `siteUrl`, sanitized, rendered as `ld+json`. |
| `robots` | `string` | *(enriched)* | Verbatim robots directive; overrides the computed default. |
| `noindex` | `boolean` | `false` | Emit `noindex, nofollow` (also omits canonical). Ignored if `robots` is set. |

## Local development

Astro packages don't need a build step, but you'll want a `demo/` project to develop and test the component against a real Astro app.

```bash
# 1. Install dev deps (astro, for type-checking)
pnpm install

# 2. (optional) create a demo app to develop against
pnpm create astro demo -- --template minimal
#    then inside demo/: pnpm add ../   (links this package)

# 3. Type-check the package
pnpm run check
```

## Publishing to npm

> ⚠️ Make sure the `@jorgejhms` scope exists on your npm account, or change the package `name` first.

Versioning + changelog are automated with [commit-and-tag-version](https://github.com/absolute-version/commit-and-tag-version), driven by conventional commits:

```bash
pnpm run release                    # generates CHANGELOG.md, bumps version, commits and tags
# In a 0.x package a BREAKING CHANGE normally bumps major — override per release if you want minor:
pnpm run release -- --release-as 0.2.0

npm publish --access public         # scoped packages default to restricted
```

Preview the published tarball first:

```bash
pnpm pack --dry-run
```

Only `index.ts` + `src/` are shipped (plus `package.json`, `README.md`, `LICENSE`).

## License

[Mozilla Public License Version 2.0](./LICENSE) (MPL-2.0).

MPL-2.0 is a weak copyleft license: you can use, modify and distribute this component in projects of any license (including proprietary), but any modifications you make to **these component files themselves** must be redistributed under MPL-2.0 with source available.
