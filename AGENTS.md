# Repository guidance

- This repository owns the AI Data source published at `https://dinopeng.com/aidata/`.
- Keep the site deployable below the `/aidata/` path; prefer relative local asset URLs.
- Preserve source attribution when changing statistics, rankings, or reports.
- Follow `DATA_UPDATE.md` for every content or data update, and `WEB_SPEC.md` for layout and interaction.
- Start updates with `npm run update:start` only after the report sources and the valuation ranking were actually checked; finish with `npm run update:finish`.
- Never overwrite a published `ai_industry_penetration_YYYY-MM-DD.html` snapshot.
- Run `npm test` after modifying HTML, data, scripts or local assets.
- Merging to `main` publishes the live site through this repository's GitHub Pages. Open a pull request and get the owner's explicit approval before merging; do not push to `main` directly.
- Do not add a `CNAME` file or change Pages, DNS or domain settings here; `dinopeng.com` belongs to `doublemoreart-dotcom.github.io`.
- `dinopeng-com` and `aidata-portal` no longer publish the live site. Do not update or sync them.
