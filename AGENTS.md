# Repository guidance

- This repository owns the AI Data source published at `https://dinopeng.com/aidata/`.
- Start from GitHub `main` in the registered development checkout for `doublemoreart-dotcom/aidata`. Check the working tree and open pull requests before editing. Use a clean checkout for new work when existing local changes need to be preserved.
- Keep the site deployable below the `/aidata/` path; prefer relative local asset URLs.
- Preserve source attribution when changing statistics, rankings, or reports.
- Follow `DATA_UPDATE.md` for every content or data update, and `WEB_SPEC.md` for layout and interaction.
- Start updates with `npm run update:start` only after the report sources and the valuation ranking were actually checked; finish with `npm run update:finish`.
- Never overwrite a published `ai_industry_penetration_YYYY-MM-DD.html` snapshot.
- Run `npm test` after modifying HTML, data, scripts or local assets.
- Push a non-publishing branch and open a pull request against `main`. Merging publishes through this repository's GitHub Pages and requires the owner's explicit approval.
- Do not push directly to `main`. Changes reach `main` through an approved pull request.
- Do not add a `CNAME` file or change Pages, DNS or domain settings here; `dinopeng.com` belongs to `doublemoreart-dotcom.github.io`.
- `dinopeng-com` and `aidata-portal` no longer publish the live site. Do not update or sync them.
