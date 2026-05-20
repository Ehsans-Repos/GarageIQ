# GarageIQ — Light mode design system

Source: `stitch_garageiq_ai_garage_discovery/garageiq/DESIGN.md` (Stitch export). This document keeps the same guidance in a standard Markdown layout: token data in an appendix, then the written spec.

## Appendix A — Design tokens (YAML)

The following block is the machine-readable token set from the original file (colors, typography, radii, spacing).

```yaml
name: GarageIQ
colors:
  surface: '#faf9fc'
  surface-dim: '#dad9dd'
  surface-bright: '#faf9fc'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f4f3f7'
  surface-container: '#eeedf1'
  surface-container-high: '#e9e7eb'
  surface-container-highest: '#e3e2e6'
  on-surface: '#1a1c1e'
  on-surface-variant: '#43474e'
  inverse-surface: '#2f3033'
  inverse-on-surface: '#f1f0f4'
  outline: '#74777f'
  outline-variant: '#c4c6cf'
  surface-tint: '#455f87'
  primary: '#022448'
  on-primary: '#ffffff'
  primary-container: '#1e3a5f'
  on-primary-container: '#8aa4cf'
  inverse-primary: '#adc8f5'
  secondary: '#0b61a1'
  on-secondary: '#ffffff'
  secondary-container: '#7cbaff'
  on-secondary-container: '#004a7d'
  tertiary: '#341f00'
  on-tertiary: '#ffffff'
  tertiary-container: '#503300'
  on-tertiary-container: '#c69b5f'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d5e3ff'
  primary-fixed-dim: '#adc8f5'
  on-primary-fixed: '#001c3b'
  on-primary-fixed-variant: '#2d486d'
  secondary-fixed: '#d1e4ff'
  secondary-fixed-dim: '#9ecaff'
  on-secondary-fixed: '#001d36'
  on-secondary-fixed-variant: '#00497c'
  tertiary-fixed: '#ffddb2'
  tertiary-fixed-dim: '#edbf7f'
  on-tertiary-fixed: '#291800'
  on-tertiary-fixed-variant: '#60410c'
  background: '#faf9fc'
  on-background: '#1a1c1e'
  surface-variant: '#e3e2e6'
typography:
  display-lg:
    fontFamily: Manrope
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 38px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Manrope
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  title-sm:
    fontFamily: Manrope
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-bold:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  container_margin: 16px
  gutter: 12px
  stack_sm: 8px
  stack_md: 16px
  stack_lg: 24px
  card_padding: 16px
```

## Brand and style

The design system for this product is built on the pillars of **Trustworthy Intelligence** and **Structured Efficiency**. Targeting a UAE-based audience of vehicle owners, the interface evokes the precision of automotive engineering combined with the clarity of modern AI.

The aesthetic follows a **Minimalist-Corporate** style: high-utility, card-based layouts that prioritize data legibility and effortless navigation. It avoids unnecessary flourishes, relying instead on mathematical spacing, a sophisticated cool-toned palette, and purposeful micro-interactions to convey a sense of premium reliability.

## Colors

This design system utilizes a foundation of high-contrast professional blues set against a soft architectural grey.

- **Primary (#1E3A5F):** Used for top-level navigation, primary headings, and grounding elements to establish authority.
- **Accent (#2E75B6):** Applied to interactive elements, primary buttons, and progress indicators to drive user action.
- **Semantic Badges:**
  - **BMW AC (Blue):** Specifically reserved for specialized service indicators.
  - **Premium (Purple):** Highlights luxury tiers and top-rated partner garages.
  - **Trusted (Green):** Indicates verified reviews and certified quality checks.
  - **Limited Data (Amber):** Signals warning or incomplete information states for transparency.

## Typography

The system employs **Manrope** for display and headlines to provide a modern, technical edge, while **Inter** is used for body copy and labels to ensure maximum legibility at small scales.

Hierarchy is established through weight and color rather than just size. Headlines should predominantly use the Primary Navy color, while body text utilizes a deep neutral for optimal contrast against the Light Grey background. Label styles are frequently used for metadata and technical specifications within garage cards.

## Layout and spacing

This design system follows a **Mobile-First (375px)** fluid grid approach. The layout relies on a 4-column system for mobile with 16px outer margins and 12px inner gutters.

Vertical spacing is governed by an 8pt rhythm to maintain a structured, mathematical feel. Information density is kept moderate; cards should have generous internal padding (16px) to ensure AI-driven data is digestible and non-claustrophobic.

## Elevation and depth

Depth is created through **Tonal Layering** and **Soft Ambient Shadows**. Instead of heavy dropshadows, this system uses:

1. **Base Layer:** Light Grey (#F5F5F5) background.
2. **Surface Layer:** White (#FFFFFF) cards with a subtle 1px border (#E0E0E0) and a very soft, diffused shadow (0px 4px 12px rgba(0,0,0,0.04)).
3. **Active Layer:** Elements being interacted with increase in shadow spread and blur to indicate "lift."

This approach maintains a clean, flat aesthetic while providing enough visual cues to differentiate interactive cards from the background.

## Shapes

The shape language balances approachability with technical precision.

- **Cards and Main Containers:** 12px rounding provides a modern, soft frame for information.
- **Interactive Elements (Buttons, Inputs, Chips):** 8px rounding creates a sharper, more focused appearance that distinguishes "action" from "content."

Consistent corner radii are critical for maintaining the "Structured" vibe of the brand.

## Components

### Buttons

- **Primary:** Background #2E75B6, Text #FFFFFF, 8px radius. High emphasis.
- **Secondary:** Border 1.5px #1E3A5F, Text #1E3A5F, transparent background.
- **Ghost:** Text #2E75B6, no background or border. Used for tertiary actions.

### Cards (the core component)

- **Structure:** 12px radius, White background, 16px internal padding.
- **Content:** Headline (Garage Name), Star Rating (Trusted Green), Distance, and Feature Chips.
- **Interaction:** Entire card surface is tappable, with a subtle state change on press.

### Chips and badges

- **Style:** 8px radius, small caps label-bold typography.
- **Variants:** Use the semantic tokens (BMW AC, Premium, Trusted, Limited Data) for background tints with darkened text for accessibility.

### Input fields

- **Style:** 8px radius, White background, 1px grey_200 border.
- **Active State:** Border transitions to Accent Blue with a subtle inner glow.

### Map pins and markers

Custom markers using the Primary Navy with white icons to indicate garage locations, with a distinct highlight state using the Accent Blue for the selected garage.
