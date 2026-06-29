// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// Copyright (c) 2026 Jorge Jhms.

/**
 * Generic, framework-agnostic helpers for building schema.org JSON-LD.
 *
 * This module has NO project-specific dependencies (no CMS types, no hardcoded
 * domains/currencies). Everything domain-specific is passed in by the consumer.
 */

/**
 * A single JSON-LD object, or a list of them.
 *
 * Each entry is rendered inside its own `<script type="application/ld+json">`
 * and sanitized via {@link sanitizeJsonLd} before being embedded.
 */
export type JsonLd = Record<string, unknown> | Record<string, unknown>[];

/** Common schema.org ItemAvailability values. The full `https://schema.org/X` URL is emitted. */
export type ItemAvailability =
  | "InStock"
  | "OutOfStock"
  | "PreOrder"
  | "BackOrder"
  | "Discontinued"
  | "LimitedAvailability";

export interface ProductSeller {
  /** Seller / Organization name. */
  name?: string;
  /** Seller / Organization absolute URL. */
  url?: string;
}

/**
 * Generic input for building a schema.org/Product JSON-LD object.
 *
 * Only `name` and `description` are required. When `price` is provided, an
 * `offers` block is emitted; omit it for products without a public price.
 */
export interface ProductSchemaInput {
  /** Product name (required). */
  name: string;
  /** Product description (required). */
  description: string;
  /** Product image. Relative URLs are resolved against `siteUrl`. */
  image?: string | null;
  /** Canonical product page URL. Relative URLs are resolved against `siteUrl`. */
  url?: string;
  /** Stock keeping unit. */
  sku?: string;
  /** Offer price. When omitted, no `offers` block is emitted. */
  price?: number;
  /** ISO 4217 currency code, e.g. "USD", "PEN", "EUR". @default "USD" */
  priceCurrency?: string;
  /** Item availability. @default "InStock" (only used when `price` is present). */
  availability?: ItemAvailability;
  /**
   * Base origin (e.g. "https://example.com") used to turn relative `image`
   * and `url` values into absolute URLs (schema.org requires absolute URLs).
   * The component forwards `Astro.site` here automatically.
   */
  siteUrl?: string;
  /** Seller / Organization for the offer. */
  seller?: ProductSeller;
  /** ISO date (YYYY-MM-DD) until which the price is valid. @default ~1 year ahead. */
  priceValidUntil?: string;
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

/**
 * Builds a schema.org/Product JSON-LD object from a plain, generic input.
 *
 * @example
 * ```ts
 * generateProductSchema({
 *   name: "Kind of Blue (180g Vinyl)",
 *   description: "Miles Davis — 1959 jazz masterpiece, 180g audiophile pressing.",
 *   image: "/products/kind-of-blue.jpg",
 *   url: "/products/kind-of-blue",
 *   sku: "COL-CL-1355",
 *   price: 89.0,
 *   priceCurrency: "USD",
 *   availability: "InStock",
 *   siteUrl: "https://example.com",
 *   seller: { name: "My Record Store", url: "https://example.com" },
 * });
 * ```
 */
export function generateProductSchema(
  input: ProductSchemaInput,
): Record<string, unknown> {
  const {
    name,
    description,
    image,
    url,
    sku,
    price,
    priceCurrency = "USD",
    availability = "InStock",
    siteUrl,
    seller,
    priceValidUntil,
  } = input;

  const resolve = (value?: string | null): string | undefined => {
    if (!value) return undefined;
    if (/^https?:\/\//i.test(value)) return value;
    if (!siteUrl) return value; // cannot resolve, emit as-is
    try {
      return new URL(value, siteUrl).href;
    } catch {
      return value;
    }
  };

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org/",
    "@type": "Product",
    name,
    description,
  };

  const resolvedImage = resolve(image);
  if (resolvedImage) schema.image = resolvedImage;
  if (sku) schema.sku = sku;

  if (typeof price === "number") {
    schema.offers = {
      "@type": "Offer",
      ...(url ? { url: resolve(url) } : {}),
      priceCurrency,
      price,
      priceValidUntil:
        priceValidUntil ??
        new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0],
      availability: `https://schema.org/${availability}`,
      ...(seller
        ? {
            seller: {
              "@type": "Organization",
              ...(seller.name ? { name: seller.name } : {}),
              ...(seller.url ? { url: seller.url } : {}),
            },
          }
        : {}),
    };
  }

  return schema;
}
