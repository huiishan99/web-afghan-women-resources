# Afghan Women Resource Guide · 阿富汗女性资源指南

A bilingual directory of official resources for Afghan women and girls and for people who want to support them.

- [English](https://huiishan99.github.io/web-afghan-women-resources/)
- [简体中文](https://huiishan99.github.io/web-afghan-women-resources/zh/)

## Maintain the directory

Read the [directory specification](SPEC.md) for editorial and privacy requirements. Update the bilingual entries in `data/`, then regenerate and check the static pages with Node.js.

```sh
node scripts/build.mjs
node scripts/build.mjs --check
```

Serve `docs/` using any static file server for a local preview. GitHub Pages serves `main:/docs`. Commit the catalog and its two generated pages together. The CSS and browser search code live in `docs/assets/`.

Review the official destination and its actual purpose before changing an entry's check date. Pay particular attention to enrollment dates, geography, contact routes, and redirects. Keep support requests and identifying information out of the repository.

The [cover](docs/assets/cover.jpg) is an ImageGen still life of an open notebook, a woven textile, and a dried sprig on clay-colored plaster.
