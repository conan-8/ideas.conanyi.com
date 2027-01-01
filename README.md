# Ideas

[ideas.conanyi.com](https://ideas.conanyi.com) is Conan Yi’s collection of interactive essays.

- [Two Percent](https://ideas.conanyi.com/two-percent/) · January 2, 2027
- [The Wrong Comparison](https://ideas.conanyi.com/the-wrong-comparison/) · December 31, 2026
- [The Invisible Race](https://ideas.conanyi.com/the-invisible-race/) · December 23, 2026
- [Fixing the Harness](https://ideas.conanyi.com/fixing-the-harness/) · November 25, 2026

The homepage lists essays by publication date, newest first. Each reader page includes a progress bar, a theme switch, and a link to the next essay. All illustrations, fonts, charts, and simulations are served locally.

## Editing the essays

Edit an HTML fragment in [articles](articles/) and its matching YAML file. The filename without the extension is the public URL slug. For example, `articles/fixing-the-harness.html` and `articles/fixing-the-harness.yml` publish to `/fixing-the-harness/`.

```yaml
title: "Fixing the Harness"
date: 2026-11-25
summary: "When my AI agent gets stuck, I change its environment. When I get stuck, I blame my willpower."
cover: harness
layout: reader
```

- Use a date in YYYY-MM-DD format. To set a cover, place a 2∶1 WebP in `assets/` and supply its name without the extension.
- Use `reader` for an HTML fragment without a title or document shell. Use `standalone` for a self-contained HTML page that handles its own typography and navigation. Review any scripts before publication. They run on the site’s origin.
- Markdown files with YAML front matter also work. Put the metadata between lines of three hyphens and follow it with the body.
- [figures.js](assets/figures.js) and [figures.css](assets/figures.css) connect the interactive elements using the figure IDs in each essay.

## Preview and publish

Use Node 24 or newer and Python 3. Run `npm ci` once, then `npm start` to serve a [local preview](http://127.0.0.1:4088). Run `npm run build` again after edits and refresh. Run `npm test` to check both publishing formats.

This repository is public. Keep unfinished work in the ignored local `drafts/` folder. Each push to `main` runs [tests and deployment](https://github.com/conan-8/ideas.conanyi.com/actions). All articles publish immediately, including any with future dates.

GitHub Pages serves `dist/` through GitHub Actions. Cloudflare points the `ideas` CNAME to `conan-8.github.io`. The repository’s Pages settings control the custom domain and HTTPS.

[Artwork notes](ARTWORK.md) document the four original illustrations. Newsreader and DM Sans are bundled via Fontsource with their licenses.
