// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// Copyright (c) 2026 Jorge Jhms.

export { default as MetaTags, default } from "./src/MetaTags.astro";
export type {
  Props as MetaTagsProps,
  Metadata,
  TwitterOverride,
} from "./src/MetaTags.astro";
export {
  generateProductSchema,
  sanitizeJsonLd,
  type JsonLd,
  type ProductSchemaInput,
  type ProductSeller,
  type ItemAvailability,
} from "./src/schema";
