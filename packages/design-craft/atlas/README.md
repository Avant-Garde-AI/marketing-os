# The Conversion Design MCP atlas

A map of how 192 DTC storefronts design the path to purchase, organized by the ontology the Conversion Design MCP reasons with. Every page here is generated from the open dataset in [`../corpus/dtc-v1`](../corpus/dtc-v1), so it says exactly what the server knows.

| | |
|---|--:|
| Storefronts | 192 |
| Categories | 8 |
| Labelled pages (page × viewport) | 1128 |
| Axes (design questions) | 28 |
| Decisions (families of treatments) | 116 |
| Treatments (named answers, each used by ≥3 brands) | 502 |
| Captured | 2026-11-19 to 2026-12-04 |

## How it's organized

Every axis answers one question a shopper's purchase depends on, and sits at one stage of the purchase path:

```mermaid
flowchart LR
  S0["<b>Attention</b><br/>7 axes"]
  S1["<b>Orientation</b><br/>5 axes"]
  S2["<b>Evaluation</b><br/>5 axes"]
  S3["<b>Confidence</b><br/>3 axes"]
  S4["<b>Commitment</b><br/>5 axes"]
  S5["<b>Basket</b><br/>3 axes"]
  S0 --> S1 --> S2 --> S3 --> S4 --> S5
  click S0 "./stages/attention.md"
  click S1 "./stages/orientation.md"
  click S2 "./stages/evaluation.md"
  click S3 "./stages/confidence.md"
  click S4 "./stages/commitment.md"
  click S5 "./stages/basket.md"
```

- **Stage** → [`stages/`](stages/): where in the path the work happens, and the question it answers.
- **Axis** → [`axes/`](axes/): one design question (how product detail is disclosed, where trust signals sit).
- **Decision** → a family of treatments that answer the axis the same way.
- **Treatment** → a named, specific answer, admitted only once 3 different brands use it.
- **Storefront** → [`brands/`](brands/README.md): every labelled page, and which treatment it uses on each axis.
- **Category** → [`categories/`](categories/): what is conventional in apparel, beauty, home and the rest, by device.

## What the data says

### Settled: conventions almost every brand shares

- **[Collection grid density](axes/collection-grid-density.md)**: Strict Multi-Column: 40 of 41 brands on desktop home pages.
- **[Trust signal placement](axes/trust-signal-placement.md)**: Immediately Below CTA: 61 of 64 brands on desktop product pages.
- **[Product detail disclosure](axes/product-detail-disclosure.md)**: Vertical Accordions: 120 of 128 brands on mobile product pages.
- **[Nav architecture](axes/nav-architecture.md)**: Hidden Hamburger Menu: 104 of 113 brands on mobile.
- **[Merchandising entry](axes/merchandising-entry.md)**: Direct Product Grid: 47 of 52 brands on desktop collection pages.
- **[Sub category navigation](axes/sub-category-navigation.md)**: Horizontal Text or Pills: 14 of 16 brands on mobile collection pages.
- **[Buy box structure](axes/buy-box-structure.md)**: Right Column Stack: 101 of 117 brands on desktop.

### Category-specific: where an average would mislead

- **[Filter presentation](axes/filter-presentation.md)** (desktop): Accessories: Horizontal Bar (7 of 10) · Beauty: Horizontal Bar (8 of 13) · Outdoor: Left Sidebar (8 of 11) · Pets: Left Sidebar (4 of 6).
- **[Ground tone](axes/ground-tone.md)** (desktop): Accessories: Base with Blocked Sections (15 of 23) · Apparel: Solid White Ground (20 of 23) · Beauty: Base with Blocked Sections (14 of 23) · Home: Solid White Ground (16 of 24) · Outdoor: Base with Blocked Sections (17 of 22) · Pets: Base with Blocked Sections (14 of 17) · Wellness: Base with Blocked Sections (16 of 22).
- **[Ground tone](axes/ground-tone.md)** (mobile): Accessories: Solid White Ground (18 of 25) · Apparel: Solid White Ground (23 of 24) · Beauty: Solid White Ground (16 of 25) · Home: Solid White Ground (18 of 25) · Outdoor: Solid White Ground (19 of 24) · Pets: Base with Blocked Sections (12 of 18).
- **[Merchandising entry](axes/merchandising-entry.md)** (desktop): Beauty: Direct Product Carousel (9 of 12) · Food & beverage: Direct Product Grid (7 of 11) · Outdoor: Direct Product Grid (11 of 17) · Pets: Direct Product Grid (10 of 12).
- **[Merchandising entry](axes/merchandising-entry.md)** (mobile): Accessories: Direct Product Grid (12 of 17) · Beauty: Direct Product Carousel (9 of 10) · Home: Direct Product Carousel (9 of 11) · Outdoor: Direct Product Grid (9 of 15) · Pets: Direct Product Grid (7 of 9).
- **[PDP gallery behavior](axes/pdp-gallery-behavior.md)** (desktop): Apparel: Vertical Scroll or Grid (9 of 13) · Beauty: Left Thumbnails (11 of 12) · Food & beverage: Bottom Thumbnails (8 of 11).
- **[PDP gallery behavior](axes/pdp-gallery-behavior.md)** (mobile): Accessories: Horizontal Swipe Carousel (12 of 16) · Apparel: Horizontal Swipe Carousel (12 of 15) · Home: Horizontal Swipe Carousel (12 of 18) · Pets: Bottom Thumbnails (10 of 15).
- **[Photography register](axes/photography-register.md)** (desktop): Accessories: Contextual Photography Shift (16 of 25) · Apparel: Mixed Gallery Presentation (9 of 15) · Beauty: Pure Studio Isolation (10 of 16) · Outdoor: Contextual Photography Shift (20 of 23) · Pets: Contextual Photography Shift (14 of 18) · Wellness: Pure Studio Isolation (16 of 24).
- **[Photography register](axes/photography-register.md)** (mobile): Accessories: Contextual Photography Shift (14 of 22) · Apparel: Pure Studio Isolation (11 of 18) · Beauty: Pure Studio Isolation (11 of 16) · Home: Contextual Photography Shift (12 of 19) · Outdoor: Contextual Photography Shift (15 of 21) · Pets: Contextual Photography Shift (11 of 15) · Wellness: Pure Studio Isolation (17 of 22).
- **[Product card anatomy](axes/product-card-anatomy.md)** (desktop): Accessories: Information with Variants (10 of 16) · Apparel: Information with Variants (8 of 12) · Food & beverage: Action-Oriented with CTA (7 of 11).

## How to read the numbers

- Counts are **brands**, not pages. "40 of 41" means 41 brands had a page where the question applied, and 40 answered it this way.
- A count says what shoppers in a category are **used to**. It is not a measurement of what converts. Treat every move as a hypothesis to test.
- **Identity** axes (type, colour ground, photography, motion, brand story) are reported, never suggested. That's where a brand should differ.
- **Season: holiday-2026.** Promotional axes (hero message, offers, overlays) describe the season, so they are reported and never suggested.
- Every label is **model-made** (`confirmed: false`) until a person confirms it. If one looks wrong, open an issue on the treatment's axis page.
- No screenshots or page copy are published. Storefront imagery belongs to its owners: follow the links to see the pages.

## Use it from an agent

The Conversion Design MCP serves this atlas to any MCP client: benchmarks for your category, an audit of a screenshot that names the next moves, and what's distinctive about your brand. Connect the hosted server at `https://design.mcp.avant-garde.ai/api/mcp` (sign in with Google), or run it yourself with `npx -y @avant-garde/conversion-design-mcp`.
