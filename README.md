# Discoveries

[ideas.conanyi.com](https://ideas.conanyi.com) is Conan Yi’s writing collection. The site builds static pages from Markdown or HTML, with local fonts, full-text search, topic filters and a device-local reading list.

## Publish an article

Create a file such as `articles/my-first-piece.md`. The filename becomes the address `/my-first-piece/`. Use lowercase letters, numbers and hyphens. Paste this template, then replace the details and body.

```md
---
title: "My first piece"
topic: "Technology"
date: 2026-12-27
summary: "A sentence or two for the collection page."
cover: computer
---

Write the opening paragraph here.

## A section heading

Continue with Markdown.
```

- Use a date in YYYY-MM-DD format. The newest dates appear first. All files in `articles/` publish immediately on push to `main`, including future dates.
- Pick `computer`, `moon`, `marble`, `sea`, `stairs`, `pine` or `mountains`. For a custom cover, add a 2∶1 WebP file to `assets/` and use its name without the extension. Omitting the cover uses the mountain illustration.
- The repository is public. Keep unfinished work in the ignored local `drafts/` folder. Move it into `articles/` when ready. A push to `main` runs [tests and deployment](https://github.com/conan-8/ideas.conanyi.com/actions).
- While `articles/` is empty, a set of AI-written examples appears under `/sample/` and the site requests no search indexing. Publishing the first article removes those pages, their search entries and the indexing restriction. Removing every article restores the examples.

## Local preview

Use Node 24 or newer and Python 3. Run `npm ci` once. Run `npm start` to build and serve at [localhost](http://127.0.0.1:4088). Rebuild with `npm run build` after edits and refresh the browser. Run `npm test` to check the switch from samples to published writing.

## Hosting and artwork

GitHub Pages serves the generated `dist/` directory through GitHub Actions. The custom domain is set in Pages settings. Cloudflare DNS points the `ideas` CNAME to `conan-8.github.io`. Changing the site here leaves the account homepage untouched.

The [illustrations](assets/) were created using the built-in image generation tool. [Art prompts](ARTWORK.md) document the source artwork. Newsreader and DM Sans are bundled from Fontsource with their licenses.

## Publish HTML

Save a trusted HTML file as `articles/my-essay.html`, with a second file `articles/my-essay.yml` containing its metadata. Use the same title, topic, date, summary and cover fields as above, without the Markdown separators. For example,

```yaml
title: "My essay"
topic: "Science"
date: 2026-01-01
summary: "One line about the piece."
cover: moon
layout: standalone
```

- **standalone** serves a complete HTML document exactly as written, including its CSS and JavaScript. Add a link back to `/` in the document. The collection provides search and bookmarking. This is the default HTML mode.
- **reader** wraps an HTML fragment in the journal layout. Omit the document shell and title. Use the article body, including figures, details or interactive elements. Scope custom styles to the piece.
- Place extra assets under `assets/my-essay/` and reference them as `/assets/my-essay/file.ext`. Verify that the piece has no private data, unintended external dependencies or untrusted scripts before committing. HTML runs on the same origin as the site.
