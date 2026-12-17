---
name: "Bechedaw.com Design System"
description: "Warm, trustworthy neighborhood bazaar design system for Bechedaw.com, a verified community buy-and-sell marketplace for pre-owned goods in Bangladesh."
---

## Overview

Bechedaw.com ("sell it" in Bengali) is a community buy-and-sell marketplace for pre-owned goods across Bangladesh—connecting everyday buyers and sellers in Dhaka, Chattogram, Sylhet, and Rajshahi. The interface feels like a **friendly neighborhood bazaar with the safety of a verified platform**: warm, local, trustworthy, and practical.

- **Design Style:** Warm Editorial Marketplace — crisp white cards resting on a warm cream canvas, anchored by deep bottle green navigation and terracotta primary calls to action.
- **Do's and Don'ts:**
  - **Do** use deep bottle green (`#0B5D4B`) for brand identity, navigation, and verified trust signals.
  - **Do** reserve terracotta (`#C2410C`) strictly for main call-to-action buttons (`Start Selling`, `Buy Now`, `Proceed to payment`).
  - **Do** format all prices in Bangladeshi Taka (`৳`) with `tabular-nums` and semi-bold weight.
  - **Don't** use purple gradients, glassmorphism (`backdrop-blur`), neon accents, stock-startup illustrations, or excessive animations.
  - **Don't** use generic Tailwind color classes or arbitrary hex values outside the defined tokens.

## Colors

The palette pairs a grounded deep bottle green (`#0B5D4B`) with a warm cream page background (`#FAF6EF`) and crisp white card surfaces (`#FFFFFF`). Terracotta (`#C2410C`) is used exclusively for primary conversion buttons so the user's eye always knows the main action.

- **Primary (`#0B5D4B`):** Brand mark, navigation surfaces, verified badges, and secondary outline buttons.
- **Accent (`#C2410C`):** Main call-to-action buttons only.
- **Background (`#FAF6EF`) & Surface (`#FFFFFF`):** Warm cream page ground with clean white cards separated by `#E7E0D3` borders.
- **Ink (`#1B1B18`) & Muted (`#6B675F`):** High-contrast warm charcoal for primary text and muted taupe for secondary metadata.
- **Semantic Status:** Success (`#15803D`), Warning (`#B45309`), and Danger (`#B91C1C`) for order, listing, and verification states, all meeting WCAG AA contrast.

```yaml
colors:
  primary: "#0B5D4B"
  on-primary: "#FFFFFF"
  primary-container: "#E9F3ED"
  on-primary-container: "#002018"
  accent: "#C2410C"
  on-accent: "#FFFFFF"
  accent-container: "#FFEDE8"
  on-accent-container: "#390C00"
  background: "#FAF6EF"
  on-background: "#1B1B18"
  surface: "#FFFFFF"
  on-surface: "#1B1B18"
  surface-variant: "#F4F0E9"
  on-surface-variant: "#6B675F"
  border: "#E7E0D3"
  outline: "#6B675F"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  danger: "#B91C1C"
  on-danger: "#FFFFFF"
  danger-container: "#FEE2E2"
  on-danger-container: "#7F1D1D"
  condition-new-bg: "#E9F3ED"
  condition-new-text: "#0B5D4B"
  condition-likenew-bg: "#E0F2FE"
  condition-likenew-text: "#0369A1"
  condition-used-bg: "#F4F0E9"
  condition-used-text: "#484742"
  condition-refurb-bg: "#FEF3C7"
  condition-refurb-text: "#92400E"
```

## Typography

**Bricolage Grotesque** brings warm, slightly condensed character to headings and hero statements, while **Plus Jakarta Sans** keeps listing titles, descriptions, filters, and form labels effortless to scan. Prices and numeric metrics always use `tabular-nums` so columns and cards align cleanly.

```yaml
typography:
  display-lg:
    fontFamily: "Bricolage Grotesque"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 54px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Bricolage Grotesque"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Bricolage Grotesque"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Bricolage Grotesque"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Bricolage Grotesque"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Bricolage Grotesque"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.25px
```

## Layout & Spacing

Desktop layouts use a 12-column grid with a `1200px` maximum content width, `24px` gutters, and generous section breathing room (`64px` vertical section padding). Mobile layouts (`390px`) collapse to fluid single-column or 2-column listing grids with `16px` page margins and minimum `44px` tap targets. All spacing adheres strictly to an `8px` scale with a `4px` half-step.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 24px
```

## Elevation & Depth

Surfaces rely on crisp `1px` `#E7E0D3` borders against the `#FAF6EF` warm cream background. Cards and floating controls use a single soft shadow level (`0 2px 8px rgba(27, 27, 24, 0.06)`) with subtle hover elevation (`0 6px 16px rgba(27, 27, 24, 0.08)`). No glassmorphism or backdrop blurs are used anywhere.

## Shapes

Cards, listing thumbnails, and form inputs use a consistent `12px` corner radius. Buttons use `8px` for a structured, approachable feel, and all condition, status, and trust badges use pill-shaped `9999px` radii.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is quick, practical, and restrained—confirming clicks and hover states without distracting from browsing. Only `transform`, `opacity`, and color properties animate, and `prefers-reduced-motion` is respected.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Friendly, practical, and reassuring—like a helpful neighbor who knows the local market.
- **Capitalisation:** Sentence case for headings, labels, and body copy; concise verb phrases for buttons (`Start Selling`, `View Details`, `Explore Listings`, `Buy Now`).
- **Domain Realism:** Use authentic Bangladeshi cities (`Dhaka`, `Chattogram`, `Sylhet`, `Rajshahi`, `Khulna`), local brands and popular second-hand items (phones, Walton refrigerators, Yamaha bikes, study desks, laptops), and realistic BDT (`৳`) pricing.
- **States:** Every data view includes clear loading skeletons, helpful empty states with a clear next action, and plain-language error messages with a retry option.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
