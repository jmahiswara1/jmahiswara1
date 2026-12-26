# Profile Card Generator (`jmahiswara1`)

Self-contained Node.js ESM generator that produces 100% achromatic monochrome SVG **Tiles** with embedded subsetted OFL fonts (`Bricolage Grotesque`, `Inter`, `JetBrains Mono`) and compiles the root `README.md`.

## Local Usage

```bash
cd profile
npm install

# Offline build using cached profile/data/stats.json
npm run generate -- --offline

# Live build pulling fresh GitHub GraphQL stats (requires GH_TOKEN)
GH_TOKEN=$(gh auth token) npm run generate

# Run automated monochrome, layout, accessibility, and README checks
npm test
```

## Customizing Content

- Edit `profile/data/profile.json` to update bio, experience, education, featured projects, stack groups, daily tools, or social links.
- Add custom monochrome SVG glyphs in `profile/src/icons.mjs` (`24×24` optical grid using `currentColor`).
- Edit `profile/templates/README.md` (never edit root `README.md` directly).

## Enabling WakaTime (Optional)

1. In WakaTime, enable a public shareable JSON URL (or export your all-time stats JSON endpoint).
2. Set `wakatime.url` and `wakatime.shareJson` in `profile/data/profile.json` (or store the URL in the `WAKATIME_SHARE_JSON` GitHub Actions secret).
3. Run `npm run generate`: the **Top Languages** tile automatically expands to `full` width and the **WakaTime** half-tile appears beside **Contribution History**.

## Deploying to `github.com/jmahiswara1/jmahiswara1`

1. Push this repository to `https://github.com/jmahiswara1/jmahiswara1` (`main` branch).
2. *(Optional)* Add a fine-grained Personal Access Token as repository secret `PROFILE_TOKEN` (with `contents: write` + `read:user`) so private contribution counts are included in daily refreshes. Without it, `GITHUB_TOKEN` still refreshes public stats automatically.
