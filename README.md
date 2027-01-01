# rcvda-foi

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25853569.svg)](https://doi.org/10.5281/zenodo.25853569)

WordPress plugin: RCVDA's Freedom of Information dashboard for the Tees Valley authorities, via the `[rcvda_foi]` shortcode. **This release covers Redcar & Cleveland.**

It reads the live dataset from the open-data repo [`rcvda/tees-valley-foi`](https://github.com/rcvda/tees-valley-foi) over the jsDelivr CDN (`cdn.jsdelivr.net/gh/rcvda/tees-valley-foi@main/…`), with a copy bundled in `plugin/rcvda-foi/assets/data/` as a fallback.

## Shortcode
- `[rcvda_foi]` — live data, bundled fallback.
- `[rcvda_foi source="bundled"]` — bundled copy only.
- `[rcvda_foi title="…"]` — add a masthead heading.

## Panels
KPI tiles; request volumes (FOI + EIR) over time; response-time performance (% within 20 working days, with counts); outcomes over time; exemptions by FOIA section; request themes; searchable request index.

## Build & release
`build/build.sh` refreshes the bundled data from a sibling `tees-valley-foi` checkout or the CDN and repackages `dist/rcvda-foi.zip`. Release via the estate standard route (`_Standards_Org/tools/rcvda_release.sh`); the tag-triggered `.github/workflows/release.yml` builds the GitHub Release asset.

## Licence
Code MIT (`LICENSE`). Dashboard data is the council's, under the Open Government Licence v3.0; the compiled dataset is CC BY 4.0 in the data repo.
