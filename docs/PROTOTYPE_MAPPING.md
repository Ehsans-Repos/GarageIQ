# GarageIQ — Stitch prototype mapping

Static HTML prototypes live under `stitch_garageiq_ai_garage_discovery/<folder>/code.html` (Tailwind CDN + Material Symbols). This table maps each folder to the **screen role**, **document title** (when present), **theme**, and **duplicate** relationships (same file bytes as another folder).

| Folder | Prototype file | `<title>` (if set) | Screen / role | Theme |
|--------|----------------|--------------------|---------------|-------|
| `garageiq_home` | `stitch_garageiq_ai_garage_discovery/garageiq_home/code.html` | *(none)* | **Home / hub** — app bar, natural-language search, saved vehicle card, horizontal service chips, “Popular in Dubai” | Light (`html.light`) |
| `garageiq_automotive_service_finder_1` | `.../garageiq_automotive_service_finder_1/code.html` | *(none)* | Same pixel output as **`garageiq_home`** | Light |
| `garageiq_automotive_service_finder_2` | `.../garageiq_automotive_service_finder_2/code.html` | *(none)* | Same pixel output as **`garageiq_home`** | Light |
| `untitled_prototype_1` | `.../untitled_prototype_1/code.html` | *(none)* | Same pixel output as **`garageiq_home`** | Light |
| `garageiq_home_dark_mode` | `.../garageiq_home_dark_mode/code.html` | `GarageIQ - Smart Automotive Intelligence` | **Home / hub (dark)** — same structure as light home with dark styling | Dark (`html` + dark tokens) |
| `untitled_prototype_2` | `.../untitled_prototype_2/code.html` | `GarageIQ - Smart Automotive Intelligence` | Same pixel output as **`garageiq_home_dark_mode`** | Dark |
| `garageiq_search_results` | `.../garageiq_search_results/code.html` | *(none)* | **Search results** — results header e.g. “34 garages in Al Quoz for BMW AC”, list layout | Light |
| `garageiq_updated_search_results` | `.../garageiq_updated_search_results/code.html` | *(none)* | **Search results (updated iteration)** — same sample query headline; layout differs from `garageiq_search_results` | Light |
| `garageiq_search_results_dark_mode` | `.../garageiq_search_results_dark_mode/code.html` | `GarageIQ - Search Results` | **Search results (dark)** | Dark |
| `garageiq_garage_detail` | `.../garageiq_garage_detail/code.html` | *(none)* | **Garage detail** — sample garage “Precision EuroCare” | Light |
| `garageiq_enhanced_garage_detail` | `.../garageiq_enhanced_garage_detail/code.html` | *(none)* | **Garage detail (enhanced)** — richer sections for same sample garage | Light |
| `garageiq_garage_detail_with_location_map` | `.../garageiq_garage_detail_with_location_map/code.html` | *(none)* | **Garage detail + map** — detail with location map emphasis | Light |
| `garageiq_garage_detail_dark_mode` | `.../garageiq_garage_detail_dark_mode/code.html` | *(none)* | **Garage detail (dark)** — “cockpit” style, trust snapshot, dark typography stack | Dark |
| `garageiq_saved_garages` | `.../garageiq_saved_garages/code.html` | `GarageIQ - Saved Garages` | **Saved garages** | Light |
| `garageiq_saved_garages_dark_mode` | `.../garageiq_saved_garages_dark_mode/code.html` | `GarageIQ - Saved Garages` | **Saved garages (dark)** | Dark |
| `garageiq_add_vehicle` | `.../garageiq_add_vehicle/code.html` | `GarageIQ - Add Vehicle` | **Add vehicle** — “What car do you drive?” | Light |
| `garageiq_add_vehicle_dark_mode_1` | `.../garageiq_add_vehicle_dark_mode_1/code.html` | `GarageIQ - Add Vehicle` | **Add vehicle (dark)** | Dark |
| `garageiq_welcome_location` | `.../garageiq_welcome_location/code.html` | `GarageIQ - Onboarding Step 1` | **Onboarding step 1** (welcome / location flow) | Dark (`html.dark`) |
| `garageiq_add_vehicle_dark_mode_2` | `.../garageiq_add_vehicle_dark_mode_2/code.html` | `GarageIQ - Onboarding Step 1` | Same pixel output as **`garageiq_welcome_location`** | Dark |
| `garageiq_add_vehicle_dark_mode_3` | `.../garageiq_add_vehicle_dark_mode_3/code.html` | `GarageIQ - Onboarding Step 1` | Same pixel output as **`garageiq_welcome_location`** | Dark |
| `untitled_prototype_3` | `.../untitled_prototype_3/code.html` | `GarageIQ - Onboarding Step 1` | Same pixel output as **`garageiq_welcome_location`** | Dark |
| `garageiq_service_preferences` | `.../garageiq_service_preferences/code.html` | `Onboarding - Service Preferences` | **Onboarding — service preferences** — “What can we help with?” | Dark (`html.dark`) |

## Design system sources (Markdown)

| Artifact | Original path | Converted reference doc |
|----------|----------------|-------------------------|
| Light tokens + UI spec | `stitch_garageiq_ai_garage_discovery/garageiq/DESIGN.md` | `docs/design-system-light.md` |
| Dark tokens + UI spec | `stitch_garageiq_ai_garage_discovery/garageiq_dark_mode/DESIGN.md` | `docs/design-system-dark.md` |

The originals remain in the Stitch export folders; the `docs/*.md` versions split YAML tokens into an explicit appendix and use normal Markdown headings (no YAML front matter).

## Duplicate file groups (SHA-256 identical `code.html`)

Keeping one canonical folder per group is enough for implementation reference; the others are redundant exports.

1. **Light home / service finder** — `garageiq_home` (canonical), `garageiq_automotive_service_finder_1`, `garageiq_automotive_service_finder_2`, `untitled_prototype_1`
2. **Dark home** — `garageiq_home_dark_mode` (canonical), `untitled_prototype_2`
3. **Onboarding step 1 (dark)** — `garageiq_welcome_location` (canonical), `garageiq_add_vehicle_dark_mode_2`, `garageiq_add_vehicle_dark_mode_3`, `untitled_prototype_3`

## Suggested user flow (for implementation)

1. Onboarding (dark screens in this export): `garageiq_welcome_location` → `garageiq_service_preferences` → add vehicle (`garageiq_add_vehicle` light, or `garageiq_add_vehicle_dark_mode_1` dark)
2. Main app: `garageiq_home` → search → `garageiq_search_results` or `garageiq_updated_search_results` → `garageiq_garage_detail` (variants) → `garageiq_saved_garages`

Dark equivalents: `garageiq_home_dark_mode`, `garageiq_search_results_dark_mode`, `garageiq_garage_detail_dark_mode`, `garageiq_saved_garages_dark_mode`.
