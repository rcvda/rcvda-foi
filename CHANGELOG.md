# Changelog — rcvda-foi

## 2026-12-30 — v0.1.0 — First release: Redcar & Cleveland FOI dashboard
- [rcvda_foi] shortcode with KPI tiles and hand-built SVG charts: request volumes (FOI + EIR) over time with the calendar→financial-year era break marked; response-time performance (% answered within 20 working days, with numerator and denominator); outcomes over time (granted full/part, refused, information not held, other); exemptions applied by FOIA section for the selected year; request themes; and a searchable, filterable request index (no requester names).
- Reads live from rcvda/tees-valley-foi over jsDelivr with a bundled fallback; theme-aware (light/dark) tooltips and redraw; DESIGN.md styling (Redcar & Cleveland teal, Atkinson Hyperlegible Next).
