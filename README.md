# @jorgejhms/astro-seo-meta-tags

A drop-in [Astro](https://astro.build) component for SEO meta tags: **Open Graph**, **Twitter Cards**, **canonical URLs** and **JSON-LD structured data** (Product schema) — all from a single `<MetaTags />`.

- ✅ One component, all the head tags you usually need.
- ✅ Open Graph + Twitter Card support out of the box.
- ✅ Canonical URL resolved automatically from `Astro.site` (or an explicit override), with query params (UTM, …) stripped by default.
- ✅ Canonical omitted automatically when `noindex` is set (per Google's recommendation).
- ✅ Robots enriched by default (`max-snippet:-1`, `max-image-preview:large`, `max-video-preview:-1`), fully overridable.
- ✅ Twitter Card dedup: only the `twitter:*` tags you set are emitted, the rest fall back to Open Graph.
- ✅ Generic `Product` JSON-LD via `generateProductSchema()` — plus an `jsonLd` prop for arbitrary structured data.
- ✅ Safe JSON-LD embedding (escapes `</script>` breakouts).
- ✅ **SSR & Edge-safe by design**: no `fs`, no `child_process`, no build-time integration — renders identically in SSG, SSR (Node), and Edge runtimes.
- ✅ Published as native `.astro` + `.ts` (no build step, per [Astro's packaging guide](https://docs.astro.build/en/reference/publish-to-npm/)).

## Installation

```bash
npm install @jorgejhms/astro-seo-meta-tags
# or: pnpm add / yarn add / bun add
```

`astro` is a peer dependency (Astro 4, 5, 6, or 7).

## Quick start

```astro
---
import { MetaTags } from "@jorgejhms/astro-seo-meta-tags";
---

<MetaTags
  title="Kind of Blue — Miles Davis (180g Vinyl)"
  titleTemplate="%s | Example Records"
  description="1959 jazz masterpiece, 180g audiophile pressing. In stock, ships worldwide."
  featuredImage="https://example.com/img/kind-of-blue.jpg"
  ogImageWidth={1200}
  ogImageHeight={675}
  ogImageAlt="Kind of Blue album cover"
  twitter={{ card: "summary_large_image", site: "@examplerecords" }}
  ogProperties={{
    locale: "en_US",
    site_name: "Example Records",
  }}
/>
```

> Set [`site`](https://docs.astro.build/en/reference/config-reference/#site) in `astro.config.mjs` so canonical URLs are resolved to absolute URLs automatically.

## Product structured data (JSON-LD)

Pass a `productSchema` object and the component renders a sanitized
`<script type="application/ld+json">` Product block.

```astro
---
import { MetaTags, type ProductSchemaInput } from "@jorgejhms/astro-seo-meta-tags";

const product: ProductSchemaInput = {
  name: "Kind of Blue (180g Vinyl)",
  description: "Miles Davis — 1959 jazz masterpiece, 180g audiophile pressing.",
  image: "/img/kind-of-blue.jpg",   // relative is resolved against siteUrl
  url: "/products/kind-of-blue",
  sku: "COL-CL-1355",
  price: 89.0,
  priceCurrency: "USD",
  availability: "InStock",
  seller: { name: "Example Records", url: "https://example.com" },
};
---

<MetaTags
  title={product.name}
  description={product.description}
  featuredImage="https://example.com/img/kind-of-blue.jpg"
  productSchema={product}
/>
```

You can also build the schema object yourself with the exported helper:

```ts
import { generateProductSchema, sanitizeJsonLd } from "@jorgejhms/astro-seo-meta-tags/schema";

const json = generateProductSchema({ /* ProductSchemaInput */ });
const safe = sanitizeJsonLd(JSON.stringify(json)); // for set:html
```

## Arbitrary JSON-LD

Need a schema type other than `Product` (e.g. `Article`, `WebPage`, `Organization`)? Pass
any object — or an array of objects — via `jsonLd`. Each is sanitized and rendered in its
own `<script type="application/ld+json">`, alongside any `productSchema` you also provide.

```astro
---
import { MetaTags, type JsonLd } from "@jorgejhms/astro-seo-meta-tags";

const graph: JsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Example Records",
  url: "https://example.com",
};
---

<MetaTags
  title="About Example Records"
  description="..."
  jsonLd={graph}
/>
```

## SSR & Edge compatibility

The component and its helpers contain **no** `node:*`, `fs`, `child_process`, or build-time
hooks — only `Astro.url` / `Astro.site`, the `URL` constructor, and plain string ops. It
therefore renders identically in:

- **Static generation (SSG)** — the default.
- **SSR on Node** (e.g. `@astrojs/node`).
- **SSR on the edge** (Cloudflare Workers/Pages, Vercel Edge) where Node APIs are unavailable.

## Props

### `<MetaTags />`

| Prop           | Type                          | Default       | Description                                                          |
| -------------- | ----------------------------- | ------------- | -------------------------------------------------------------------- |
| `title`        | `string`                      | — *(required)*| Page `<title>`; also `og:title`.                                    |
| `titleTemplate`| `string`                      | —             | Title template with a `%s` placeholder, e.g. `"%s \| My Site"`.      |
| `description`  | `string`                      | — *(required)*| Meta description; also `og:description`.                            |
| `keywords`     | `string`                      | —             | Comma-separated meta keywords.                                       |
| `author`       | `string`                      | —             | `<meta name="author">`.                                              |
| `copyright`    | `string`                      | —             | `<meta name="copyright">`.                                           |
| `themeColor`   | `string`                      | —             | `<meta name="theme-color">` (e.g. `"#ffffff"`).                      |
| `featuredImage`| `string`                      | —             | `og:image` URL.                                                      |
| `ogImageWidth` | `number \| string`            | —             | `og:image:width` (recommended for Google Discover).                 |
| `ogImageHeight`| `number \| string`            | —             | `og:image:height`.                                                   |
| `ogImageAlt`   | `string`                      | —             | `og:image:alt`.                                                      |
| `type`         | `string`                      | `"website"`   | Open Graph `og:type`.                                                |
| `canonicalUrl` | `string`                      | current URL   | Canonical URL override.                                              |
| `siteUrl`      | `string`                      | `Astro.site`  | Base origin for canonical URL + schema URL resolution.              |
| `preserveQueryParams` | `boolean`              | `false`       | Keep query params on the canonical (default strips UTM, etc.).       |
| `twitter`      | `TwitterOverride`             | —             | Twitter Card config. Only set `twitter:*` tags are emitted.          |
| `twitterCard`  | `string`                      | —             | *(legacy alias for `twitter.card`)*.                                 |
| `twitterSite`  | `string`                      | —             | *(legacy alias for `twitter.site`)*.                                 |
| `ogProperties` | `Record<string, string>`      | —             | Extra `og:*` properties (e.g. `{ locale, site_name }`).             |
| `productSchema`| `ProductSchemaInput`          | —             | Builds and renders a Product JSON-LD block.                          |
| `jsonLd`       | `JsonLd`                      | —             | Arbitrary JSON-LD object(s), sanitized, rendered as `ld+json`.       |
| `robots`       | `string`                      | *(enriched)*  | Verbatim robots directive; overrides the computed default.           |
| `noindex`      | `boolean`                     | `false`       | Emit `noindex, nofollow` (also omits canonical). Ignored if `robots` set. |

### `ProductSchemaInput`

| Field            | Type                 | Default     | Description                                              |
| ---------------- | -------------------- | ----------- | -------------------------------------------------------- |
| `name`           | `string`             | — *(req.)*  | Product name.                                            |
| `description`    | `string`             | — *(req.)*  | Product description.                                     |
| `image`          | `string \| null`     | —           | Image URL (relative resolved against `siteUrl`).         |
| `url`            | `string`             | —           | Product page URL (relative resolved against `siteUrl`).  |
| `sku`            | `string`             | —           | Stock keeping unit.                                      |
| `price`          | `number`             | —           | Offer price. When omitted, no `offers` block is emitted. |
| `priceCurrency`  | `string`             | `"USD"`     | ISO 4217 currency code (`"USD"`, `"PEN"`, `"EUR"`, …).   |
| `availability`   | `ItemAvailability`   | `"InStock"` | Only used when `price` is present.                       |
| `siteUrl`        | `string`             | —           | Base origin for relative URLs (forwarded from component).|
| `seller`         | `{ name?; url? }`    | —           | Seller / Organization for the offer.                     |
| `priceValidUntil`| `string`             | ~+1 year    | ISO date `YYYY-MM-DD`.                                   |

## Local development

Astro packages don't need a build step, but you'll want a `demo/` project to
develop and test the component against a real Astro app (see the
[official guide](https://docs.astro.build/en/reference/publish-to-npm/)).

```bash
# 1. Install the package's own dev deps (astro, for type-checking)
npm install

# 2. (optional) create a demo app to develop against
npm create astro@latest demo -- --template minimal
#    then inside demo/: npm install ../  (links this package)

# 3. Type-check the package
npm run check
```

## Publishing to npm

> ⚠️ Make sure the `@jorgejhms` scope exists on your npm account, or change the
> package `name` in `package.json` to an unscoped name first.

```bash
npm login
npm publish --access public   # scoped packages default to restricted
```

Only the files listed in `"files"` (`index.ts`, `MetaTags.astro`, `schema.ts`)
are published. Preview the tarball contents before publishing:

```bash
npm pack --dry-run
```

## License

[Mozilla Public License Version 2.0](./LICENSE) (MPL-2.0).

MPL-2.0 is a weak copyleft license: you can use, modify and distribute this
component in projects of any license (including proprietary), but any
modifications you make to **these component files themselves** must be
redistributed under MPL-2.0 with source available.
