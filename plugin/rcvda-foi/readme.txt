=== RCVDA FOI ===
Contributors: rcvda
Tags: foi, freedom of information, transparency, dashboard, tees valley
Requires at least: 6.0
Tested up to: 6.7
Stable tag: 0.1.0
License: MIT

Living dashboard of Freedom of Information activity across the Tees Valley authorities (this release: Redcar & Cleveland).

== Description ==
Adds the [rcvda_foi] shortcode: KPI tiles and hand-built SVG charts — request volumes (FOI and EIR), response-time performance against the 20-working-day limit, outcomes, exemptions by FOIA section, request themes — plus a searchable request index. Figures are read live from the open-data repo rcvda/tees-valley-foi over the jsDelivr CDN, with automatic fallback to a copy bundled in the plugin. Every percentage carries its underlying counts; source citations route through one registry.

== Shortcode ==
[rcvda_foi]                     Live data (CDN), bundled fallback.
[rcvda_foi source="bundled"]    Bundled copy only, no external request.
[rcvda_foi title="Redcar & Cleveland FOI"]   With a masthead heading.

== Changelog ==
= 0.1.0 =
* First release — Redcar & Cleveland FOI dashboard (volumes, performance, outcomes, exemptions, themes, request index).
