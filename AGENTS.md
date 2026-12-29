# Repository guidance

- This repository owns the AI Data source published at `https://dinopeng.com/aidata/`.
- Keep the site deployable below the `/aidata/` path; prefer relative local asset URLs.
- Preserve source attribution when changing statistics, rankings, or reports.
- Follow `DATA_UPDATE.md` for every content or data update, and `WEB_SPEC.md` for layout and interaction.
- Start updates with `npm run update:start` only after the report sources and the valuation ranking were actually checked; finish with `npm run update:finish`.
- Never overwrite a published `ai_industry_penetration_YYYY-MM-DD.html` snapshot.
- Run `npm test` after modifying HTML, data, scripts or local assets.
- Do not add a `CNAME` file here while `dinopeng.com` is served by the portal repository.
