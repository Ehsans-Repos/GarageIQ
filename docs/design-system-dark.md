# GarageIQ Dark Mode — Design system

Source: `stitch_garageiq_ai_garage_discovery/garageiq_dark_mode/DESIGN.md` (Stitch export). This document keeps the same guidance in a standard Markdown layout: token data in an appendix, then the written spec.

## Appendix A — Design tokens (YAML)

The following block is the machine-readable token set from the original file (colors, typography, radii, spacing).

```yaml
name: GarageIQ Dark Mode
colors:
  surface: '#121316'
  surface-dim: '#121316'
  surface-bright: '#38393c'
  surface-container-lowest: '#0d0e11'
  surface-container-low: '#1a1c1e'
  surface-container: '#1e2022'
  surface-container-high: '#292a2d'
  surface-container-highest: '#343538'
  on-surface: '#e3e2e6'
  on-surface-variant: '#c4c6cf'
  inverse-surface: '#e3e2e6'
  inverse-on-surface: '#2f3033'
  outline: '#8e9199'
  outline-variant: '#43474e'
  surface-tint: '#adc8f5'
  primary: '#adc8f5'
  on-primary: '#133155'
  primary-container: '#1e3a5f'
  on-primary-container: '#8aa4cf'
  inverse-primary: '#455f87'
  secondary: '#9ecaff'
  on-secondary: '#003258'
  secondary-container: '#005c9b'
  on-secondary-container: '#b2d4ff'
  tertiary: '#edbf7f'
  on-tertiary: '#452b00'
  tertiary-container: '#503300'
  on-tertiary-container: '#c69b5f'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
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
  background: '#121316'
  on-background: '#e3e2e6'
  surface-variant: '#343538'
typography:
  headline-xl:
    fontFamily: Hanken Grotesk
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Hanken Grotesk
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Hanken Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  gutter: 16px
  margin-mobile: 16px
  margin-desktop: 48px
```

## Brand and style

This design system is built for a high-performance, technical environment where precision and reliability are paramount. The brand personality is authoritative yet modern, evoking the feeling of a high-end digital dashboard for automotive intelligence.

The aesthetic follows a **Corporate / Modern** style with a dark-mode-first approach. It prioritizes data legibility and functional hierarchy over decorative elements. By utilizing a deep navy foundation, the system creates a focused "cockpit" experience that reduces eye strain in low-light workshop environments while maintaining a premium, tech-forward appearance.

## Colors

The palette is anchored in a monochromatic navy spectrum to ensure visual continuity.

- **Primary Brand Navy (#1e3a5f):** Used for key branding elements, primary action backgrounds, and active states.
- **Accent Blue (#2e75b6):** Reserved for interactive elements, links, and highlighting critical data paths.
- **Neutrals:** The background uses a deep charcoal-navy (#0f172a) to provide depth, while surfaces like cards use a slightly elevated navy (#1e293b) to create clear containment.
- **Feedback:** Trust indicators utilize a vibrant green for "Passed" or "Safe" statuses, while warnings use a high-visibility amber to signal caution without the urgency of a red "Error" state.

## Typography

This design system employs a tiered typographic strategy to balance personality with utility.

- **Headlines:** Use **Hanken Grotesk** for a sharp, contemporary feel. It conveys precision and modern engineering.
- **Body:** Use **Inter** for all primary interface text. Its neutral characteristics and high legibility at small sizes make it ideal for data-heavy views.
- **Technical Labels:** Use **JetBrains Mono** for serial numbers, VINs, and sensor data. This monospaced choice reinforces the "IQ" aspect of the brand, suggesting technical accuracy.

Text contrast is strictly maintained with off-white (#f8fafc) for primary content and light grey (#cbd5e1) for secondary descriptions to ensure accessibility against the dark backgrounds.

## Layout and spacing

The layout is based on an **8px grid system**, ensuring consistent alignment across all components.

- **Grid:** Use a 12-column fluid grid for desktop and a 4-column grid for mobile.
- **Rhythm:** Standardize vertical spacing using the `md` (16px) unit for most component groupings.
- **Adaptability:** On mobile, margins should shrink to 16px to maximize screen real estate, whereas desktop environments should utilize 48px margins to allow the content to breathe and maintain a premium feel.

## Elevation and depth

In this design system, depth is achieved through **Tonal Layering** rather than heavy shadows.

1. **Level 0 (Base):** The deep navy (#0f172a) background.
2. **Level 1 (Surface):** Cards and main content containers (#1e293b).
3. **Level 2 (Interaction):** Hover states and active fields, achieved by a subtle lighten of the surface or a 1px border using the primary navy (#1e3a5f).

Avoid heavy ambient shadows. Instead, use a subtle 1px inner stroke on cards to give them a "machined" edge, reinforcing the automotive theme. For modals, use a backdrop blur (12px) to maintain context while focusing the user.

## Shapes

The shape language combines approachability with structural rigidity.

- **Cards:** Use a consistent 12px corner radius. This creates a distinct visual container that feels modern and organized.
- **Interactive Elements:** Chips and buttons utilize an 8px radius. This slightly tighter rounding provides a more "tooled" and functional appearance for smaller components.
- **Inputs:** Maintain the 8px radius for form fields to align with buttons, creating a unified interactive language.

## Components

- **Buttons:** Primary buttons use the Accent Blue (#2e75b6) with white text. Secondary buttons should be outlined in Primary Navy (#1e3a5f).
- **Chips:** Used for status tags and filters. Apply an 8px radius and a subtle background tint of the status color (e.g., a dark forest green background for trust indicators).
- **Cards:** Surface cards must use the #1e293b fill and 12px rounding. Padding should be a minimum of 24px (lg spacing) to ensure content clarity.
- **Input Fields:** Use a slightly darker shade than the surface card for the field background to create an "inset" feel. Borders should only appear on focus using the Accent Blue.
- **Status Indicators:** Small circular pips or chips. Green for "Connected/Healthy," Amber for "Service Required," and Primary Navy for "Idle."
- **Data Tables:** Use subtle horizontal dividers in #1e3a5f rather than full borders to keep the UI clean. Header rows should use the Label-SM typography style for a technical aesthetic.
