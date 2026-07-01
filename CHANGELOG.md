# Changelog

All notable changes to this project will be documented in this file. See [commit-and-tag-version](https://github.com/absolute-version/commit-and-tag-version) for commit guidelines.

## [0.4.0](https://github.com/jorgejhms/astro-seo-meta-tags/compare/v0.3.0...v0.4.0) (2026-07-01)


### Features

* **metatags:** warn in dev when title/description are too long ([b62f697](https://github.com/jorgejhms/astro-seo-meta-tags/commit/b62f69742ba64b423fc8a53421027db3a51042f4))

## [0.3.0](https://github.com/jorgejhms/astro-seo-meta-tags/compare/v0.2.1...v0.3.0) (2026-07-01)


### Features

* **image:** support Astro image sources for og:image ([ffcbe1d](https://github.com/jorgejhms/astro-seo-meta-tags/commit/ffcbe1db2942e837762a494ffeb923b1936db7aa))

## [0.2.1](https://github.com/jorgejhms/astro-seo-meta-tags/compare/v0.2.0...v0.2.1) (2026-07-01)

## [0.2.0](https://github.com/jorgejhms/astro-seo-meta-tags/compare/v0.1.0...v0.2.0) (2026-07-01)


### ⚠ BREAKING CHANGES

* **jsonld:** `productSchema` is removed. Build the Product object yourself and pass it via `jsonLd` (see README e-commerce example). `generateProductSchema` and the Product types are no longer exported.
* **meta-tags:** MetaTags now receives `metadata={{ ... }}` instead of individual props (title, description, ...).

* **jsonld:** make structured data generic and resolve relative image URLs ([03dbcd5](https://github.com/jorgejhms/astro-seo-meta-tags/commit/03dbcd54687eaa7e6bddb2b3c1c93efab56f724e))
* **meta-tags:** accept Metadata object instead of individual props ([ccdeb5c](https://github.com/jorgejhms/astro-seo-meta-tags/commit/ccdeb5c5306827e687eb4c38172d8358e5e1f45f))


### Features

* **meta-tags:** improve SEO correctness and position as SSR/Edge-first ([87fc2f7](https://github.com/jorgejhms/astro-seo-meta-tags/commit/87fc2f77ef39e585766f014548ef8a451277ede2))

## [0.1.0](https://github.com/jorgejhms/astro-seo-meta-tags/compare/e88a23c7102dac829a5f6898c2c30111ea5f0b6a...v0.1.0) (2026-06-28)


### Features

* add SEO MetaTags component with generic schema helpers ([e88a23c](https://github.com/jorgejhms/astro-seo-meta-tags/commit/e88a23c7102dac829a5f6898c2c30111ea5f0b6a))
