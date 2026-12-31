# Changelog — rcvda-foi

## 2026-12-31 — v0.1.2 — Zenodo deposit metadata
- Complete `.zenodo.json` for the Zenodo software deposit (language, version, and a `related_identifiers` link to the `tees-valley-foi` dataset DOI `10.5281/zenodo.25852258`), and add `version`/`date-released` to `CITATION.cff`. No runtime change — metadata only, to mint the plugin's software DOI.

## 2026-12-30 — v0.1.1 — State-of-the-Sector control bar; standard year selector
- Replace the prev/next year stepper and scope pill with a State-of-the-Sector-style filter bar: area chips on the left (Redcar & Cleveland, selected) and a right-aligned dropdown year selector (any year, newest first, latest tagged). Ready to take further area chips when the cross-council layer lands.

## 2026-12-30 — v0.1.0 — First release: Redcar & Cleveland FOI dashboard
- [rcvda_foi] shortcode with KPI tiles and hand-built SVG charts: request volumes (FOI + EIR) over time with the calendar→financial-year era break marked; response-time performance (% answered within 20 working days, with numerator and denominator); outcomes over time (granted full/part, refused, information not held, other); exemptions applied by FOIA section for the selected year; request themes; and a searchable, filterable request index (no requester names).
- Reads live from rcvda/tees-valley-foi over jsDelivr with a bundled fallback; theme-aware (light/dark) tooltips and redraw; DESIGN.md styling (Redcar & Cleveland teal, Atkinson Hyperlegible Next).
