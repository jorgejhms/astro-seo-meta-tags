// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// Copyright (c) 2026 Jorge Jhms.

/**
 * Generic, framework-agnostic helpers for embedding schema.org JSON-LD.
 *
 * This module has NO project-specific dependencies (no CMS types, no hardcoded
 * domains/currencies, no specific @type). Everything domain-specific is passed
 * in by the consumer.
 */

/**
 * A single JSON-LD object, or a list of them.
 *
 * Each entry is rendered inside its own `<script type="application/ld+json">`
 * and sanitized via {@link sanitizeJsonLd} before being embedded.
 */
export type JsonLd = Record<string, unknown> | Record<string, unknown>[];

/**
 * schema.org properties that hold a URL. Relative values found under these keys
 * are resolved against `siteUrl` (see {@link resolveJsonLd}) so the emitted
 * structured data always carries absolute URLs, as search engines require.
 */
const URL_FIELDS = new Set(["image", "logo", "url"]);

function toAbsoluteUrl(value: string, siteUrl: string): string {
  // Leave absolute (http(s)://) and protocol-relative (//) URLs untouched.
  if (/^(https?:)?\/\//i.test(value)) return value;
  try {
    return new URL(value, siteUrl).href;
  } catch {
    return value;
  }
}

function resolveUrlValue(value: unknown, siteUrl: string): unknown {
  if (typeof value === "string") return toAbsoluteUrl(value, siteUrl);
  if (Array.isArray(value))
    return value.map((v) => resolveUrlValue(v, siteUrl));
  if (value && typeof value === "object") return resolveJsonLd(value, siteUrl);
  return value;
}

/**
 * Deep-walks a JSON-LD value (object or array) and resolves relative URLs in
 * the standard URL-bearing properties (`image`, `logo`, `url`) against
 * `siteUrl`.
 *
 * Handles every common shape: a plain URL string, a list of URL strings, an
 * `ImageObject` (`{ "@type": "ImageObject", "url": "..." }`), and any nesting
 * of the above (e.g. `offers.url`, `review.image`). Already-absolute URLs and
 * non-URL fields are left untouched. When `siteUrl` is omitted, the value is
 * returned unchanged.
 *
 * @example
 * ```ts
 * resolveJsonLd(
 *   { "@type": "Product", image: "/img/foo.jpg", offers: { url: "/p" } },
 *   "https://example.com",
 * );
 * // => { "@type": "Product",
 * //      image: "https://example.com/img/foo.jpg",
 * //      offers: { url: "https://example.com/p" } }
 * ```
 */
export function resolveJsonLd<T>(value: T, siteUrl?: string): T {
  if (!siteUrl) return value;
  if (Array.isArray(value)) {
    return value.map((item) => resolveJsonLd(item, siteUrl)) as unknown as T;
  }
  if (value && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      result[key] = URL_FIELDS.has(key)
        ? resolveUrlValue(val, siteUrl)
        : resolveJsonLd(val, siteUrl);
    }
    return result as unknown as T;
  }
  return value;
}

/**
 * Sanitizes a JSON string for safe embedding inside a
 * `<script type="application/ld+json">` tag.
 *
 * Escapes `<` as `\u003c` to neutralize `</script>` sequence-breakouts and
 * `<!--` HTML comment breakouts from untrusted / user-controlled string fields.
 */
export function sanitizeJsonLd(json: string): string {
  return json.replace(/</g, "\\u003c");
}
