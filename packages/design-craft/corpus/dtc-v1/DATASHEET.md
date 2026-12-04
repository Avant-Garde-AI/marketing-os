# Datasheet: dtc-craft-labels v0.4.0

Design-craft labels for DTC storefront pages (Marketing OS spec 35).

## Composition

- Records: 1128 (0 human-confirmed)
- Brands: 192
- Labelers: model:gemini-3.1-pro-preview
- Captured: 2026-11-19 to 2026-12-04. Storefront creative is seasonal (sale periods skew offer and hero axes).

| Category | Brands |
|---|--:|
| accessories | 25 |
| apparel | 25 |
| beauty | 25 |
| food-bev | 25 |
| home | 25 |
| outdoor | 24 |
| pets | 18 |
| wellness | 25 |

| Capture month (wave) | Brands |
|---|--:|
| 2026-11 | 79 |
| 2026-12 | 113 |

| Page type | Records |
|---|--:|
| collection | 374 |
| home | 384 |
| product | 370 |

## Vocabulary at export

- Recognized axes: 43 · axes with admitted values: 28
- Admitted values: 502 · pending: 3892
- Semantic merge: 858 judged merges across 30 of 43 recognized axes.
- No judged value merges (not run, or none accepted): bundle-merchandising, category-navigation-style, cross-sell-placement, faq-presentation, feature-merchandising, floating-action-element, floating-assistance, in-page-navigation, interactive-merchandising, mobile-header-layout, product-card-interaction, product-comparison, purchase-option-layout
- Axis merge: filter-presentation ← filter-sort-layout; offer-framing ← cta-price-display; social-proof-density ← social-proof-integration; hero-composition ← header-composition, category-header-composition; merchandising-entry ← category-entry-point, guided-shopping-entry; brand-story-placement ← brand-story-presentation; sticky-buy-behavior ← sticky-cta-behavior, secondary-buy-action, sticky-element-behavior; sub-category-navigation ← subcategory-navigation, category-navigation, secondary-nav-treatment, sub-navigation-treatment, secondary-navigation; product-comparison ← product-comparison-format, comparison-matrix; promotional-overlay ← promotional-drawer-treatment, app-promotion, persistent-promotional-bar; grid-control ← grid-view-control; in-page-navigation ← long-form-content-navigation; product-card-interaction ← product-card-image-behavior, product-card-hover, quick-add-behavior; cart-cross-sell ← cart-cross-sell-pattern, in-cart-merchandising; comparative-marketing ← competitive-positioning; bundle-merchandising ← bundle-presentation; cross-sell-placement ← add-on-merchandising, secondary-cross-sell-placement, complementary-merchandising, add-on-selection, inline-cross-sell; purchase-option-layout ← subscription-selection, subscription-ui, purchase-type-selection, subscription-framing, subscription-presentation; page-template-type ← page-template-structure; hero-carousel-controls ← hero-playback-controls; floating-action-element ← sticky-navigation-element; entry-experience ← initial-viewport-state, entry-interruption, entry-interstitial; collection-layout ← page-level-merchandising, category-merchandising-layout; page-merchandising-structure ← homepage-merchandising-structure; social-proof-layout ← homepage-social-proof; feature-merchandising ← feature-merchandising-layout, ingredient-merchandising, feature-presentation, product-benefit-presentation, product-feature-presentation, product-story-layout, image-annotation-style, product-feature-callouts; page-state ← error-state; bundle-upsell ← bundle-building; card-level-purchasing ← collection-purchasing-behavior; upsell-pattern ← bundle-upsell-presentation; floating-assistance ← floating-help-behavior, ai-feature-placement; floating-utility ← floating-action-button, floating-utility-elements, floating-widget-placement, assistance-overlay, floating-interaction-widget, customer-service-overlay
- Taxonomy (`taxonomy.json`): 28 axes grouped into 116 families (decisions) by `gemini-3.1-pro-preview+families@1`. Each family partitions its axis's admitted values; reviewer overrides apply on top.
- Benchmarks (`benchmarks.json`): per category (≥5 brands, else the cross-category benchmark) and per viewport, the brands using each value and each family.
- **Season: holiday-2026.** Every capture falls in a sale period, so promotional axes (hero message, offer framing, overlays) describe the season. Consumers should not treat those conventions as standing ones.

## What is NOT included

- **No screenshots or page content.** Each row references its capture by sha256 only.
  Recapture from `url` + `capturedAt` if pixels are needed; storefront imagery belongs to its owners.
- No performance or conversion data. Selection was on visual distinctiveness and reputation, not observed outcomes.

## Known limitations

- Model-labeled rows (`confirmed: false`) carry teacher-model bias. Train and evaluate on confirmed rows where it matters.
- Labels describe a page at `capturedAt`. Storefronts change.

## Corrections

- `label-corrections.json` lists 195 wave-2 mobile records whose `nav-architecture` answer was a desktop
  link layout (links split around a centred logo) on what the capture shows is a collapsed header
  (hamburger and utility icons). The value moved to `rejectedFacets`; the record's other answers stand.
  Reviewed 2026-12-04 by spot-checking captures.
