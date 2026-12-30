# chris-birch

The source of chris-birch.com, a personal blog titled "Rants". It is a
static Astro site with MDX, an RSS feed, a sitemap and image
optimization. Each visitor picks a color theme and a font. Their
browser keeps the choice.

The posts are Markdown in git, never rows in a CMS. Markdown outlives
any generator. Nothing runs at request time. There is no server
adapter. `npm run build` renders every page, the feed and the sitemap
ahead of time. A feature that needs a server has nowhere to run here.

## Install

```bash
git clone https://github.com/datapointchris/chris-birch.git
cd chris-birch
npm pkg get engines.node   # the Node release the site needs
npm ci                     # installs what package-lock.json pins, never rewriting it
```

On a machine with a system-wide libvips, `npm ci` fails while
installing sharp, the image optimizer. sharp finds that libvips and
tries to compile against it. `SHARP_IGNORE_GLOBAL_LIBVIPS=1 npm ci`
makes it take its prebuilt binary instead.

## Starting from scratch

```bash
npm run dev                             # serves the site at http://localhost:4321, reloading on save
$EDITOR src/content/blog/first-post.md  # a post, served at /blog/first-post/
npm run build                           # renders every page, /rss.xml and the sitemap into dist/
npm run preview                         # serves dist/ at http://localhost:4321, the files a deploy ships
```

A post opens with frontmatter. `src/content.config.ts` holds its
schema. These three fields are required:

```markdown
---
title: 'First post'
description: 'The meta description, the link preview and the RSS summary.'
pubDate: '2026-10-18'
---
```

`updatedDate` and `heroImage` are optional. `heroImage` is a path
relative to the post. The build optimizes it, shows it above the post,
and uses it as the link-preview image. A page without one carries no
link-preview image.

A post that fails the schema fails `npm run build`. The error names the
post and each field that failed. The deploy runs the same
`npm run build`. A post that builds here builds there.

## Posts — Markdown and MDX in git, read by nothing but the schema

A post is a `.md` or `.mdx` file in `src/content/blog/`. Its id is its
path under that directory without the extension. It is served at
`/blog/<id>/` and listed in `/rss.xml`. `src/layouts/BlogPost.astro`
renders it with a 3D-text title, and wraps the body in `class="prose"`.
The one `.prose` block in `src/styles/global.css` styles every rendered
element, with neumorphic shadows on code blocks and images. It caps a
line at `68ch` with 1.7 leading.

- **No spell check or Markdown lint reads a post.**
  `.markdownlintignore` skips `src/content/`, because doc-oriented rules
  such as a single top-level heading conflict with frontmatter.
  `.codespellrc` skips it too.
- **Code blocks use Shiki's `github-dark` under every theme.** It reads
  well across all of them, where `nord` clashes with the warm ones.
- **A `mermaid` fence becomes an inline SVG at build time.** Pele, a
  Mermaid renderer that needs no browser, draws it from the
  `mermaidFencesAsSvg` plugin in `astro.config.mjs`. The page ships no
  diagram script. The fence works the same in `.md` and `.mdx`:

  ````markdown
  ```mermaid
  flowchart LR
    post[A post in git] -->|npm run build| page[A static page]
  ```
  ````

  - **When Pele cannot parse a fence, `npm run build` fails.** The
    error names the post and the line.
  - **Its colors are `--pele-*` variables.** `global.css` maps them to
    the theme tokens, so a diagram follows the visitor's theme.
  - **Its labels stay sans-serif.** Pele sizes each box at build time,
    before any visitor picks a font.
  - **Pele reads Mermaid 12.1 syntax with a layout of its own.** A
    diagram looks a little different from GitHub's preview.
- **`site` in `astro.config.mjs` is the canonical origin.** Every page's
  canonical link and every feed entry is built from it.

## The picker — CSS holds every theme, and the script only flips an attribute

The gear in the site header opens
`src/components/PreferencesPicker.astro`. A choice sets `data-theme` or
`data-font` on `<html>` and stores the id in `localStorage`.
`src/scripts/preferences.ts` does both writes. It is vanilla TypeScript,
never a Vue or React island. Hydrating a framework for a few attribute
writes would cost the site Astro's zero-JavaScript default.

```css
[data-theme='blue'] { --base-hue: 260; }                  /* a color theme */
[data-theme='kanagawa'] { --clr-primary: #16161d; ... }   /* a named theme */
:root[data-font='fira-code'] { --ff-base: "Fira Code", monospace; }  /* built from fonts */
```

- **Color themes rotate `--base-hue` and nothing else.** The palette is
  derived from it in OKLCH. Turquoise is the `:root` default and has no
  rule.
- **Named themes override the whole palette with fixed colors.**
- **A swatch is a solid color written by hand in the `themes` list.** A
  preview derived from the CSS variables looks the same for every color
  theme. They share one lightness and chroma. A hue difference at that
  chroma is invisible at chip size.
- **There is no random theme.** The first-paint script applies a
  stored id only when it is in `themes` or `fonts`. A random choice
  would have to resolve to a concrete theme before being stored.

The `fonts` list owns each font. `BaseHead.astro` builds every
`[data-font]` rule and the `:root` `--ff-base` from it at build time.
The entry marked `default` is the font a visitor sees first, and every
page links its `stylesheet`. Another hosted font's `stylesheet` loads
when a visitor picks it, and on each page after that. A self-hosted
font has no `stylesheet`. Its `.woff2` sits in `public/fonts/`, and an
`@font-face` in `src/styles/global.css` declares the first name in its
`family`.

Adding a theme takes an entry in `themes` and a rule in `global.css`.
Adding a font takes an entry in `fonts`, with either its `stylesheet`
URL or an `@font-face` and its `.woff2`.
Astro's `fonts` config is not used, because it registers a fixed set at
build time. A returning visitor's browser holds the id they chose. Renaming a theme
or font sends them back to the default.

`src/components/BaseHead.astro` opens with an `is:inline` script. It
reads the stored theme and font and sets the attributes before the page
paints. It must stay `is:inline`. Astro bundles an ordinary `<script>`
as a deferred module, which runs after first paint and flashes the
default theme. An inline script cannot import. So the component's
frontmatter reads the `STORAGE_KEY_*` constants and the ids in `themes`
and `fonts` from `preferences.ts`, and `define:vars` writes them into
the script.

## The tokens — every color and shadow comes from `global.css`

`src/styles/global.css` defines colors, spacing, the type scale and
shadows as custom properties on `:root`. The theme rules, the
`@font-face` declarations and the base element styles sit beside
them. A component uses a token, never an inline color or shadow. The
OKLCH-derived tokens follow the active theme. A value copied into one
component stops following it. Where a token looks wrong, change the
token or choose another.

The shadows are neumorphic. `--floating-box` and `--bubble-box` shape
cards and containers. Each has a `-pressed` variant.

**A shadow transition needs both lists to agree on `inset`, position by
position.** Where they differ, the CSS Backgrounds and Borders spec
swaps the shadow at once instead of animating it. `--floating-box` and `--bubble-box` do not
align. So the post-row hover on the blog index fades in a `::before`
holding `--bubble-box` rather than transitioning `box-shadow`.

## Checks — the build is the one gate on the code

```bash
pre-commit install --hook-type pre-commit --hook-type commit-msg  # file checks, and a conventional-commit message
```

`.pre-commit-config.yaml` lists the hooks. They are generic file checks.
`validate.yml` runs them on every pull request, and `release.yml` calls
it on every push to `main`. None of them formats, lints or type-checks
the Astro, TypeScript or CSS.

`npm run build` is the one gate on the code. `validate.yml` runs it on
every pull request, in its Site build job. `release.yml` runs it on a
push to `main`. `astro build` does not
type-check. `astro check` would, but neither `@astrojs/check` nor
`typescript` is a dependency. The strict `tsconfig.json` is enforced by nothing but an
editor.

## Deployment — each push to `main` releases a signed Caddy image

A push to `main` runs `.github/workflows/release.yml`. Its first job
calls `validate.yml`. The release job `needs:` that job, so a push that
fails a hook releases nothing.

The release job calls the shared `static-site-release.yml` workflow in
`datapointchris/reusable-workflows`, pinned at `v1`. That workflow
does each of these in turn:

- runs `npm ci` and `npm run build` on the Node the runner image
  carries, since it sets up no Node of its own
- indexes `dist/` with Pagefind, into `dist/pagefind/`
- copies `dist/` into a Caddy image that runs as uid 10057, and pushes
  it to `ghcr.io/datapointchris/chris-birch/web`
- pushes the Kubernetes Deployment and Service that run the image to
  `ghcr.io/datapointchris/chris-birch/manifests:<version>`
- signs the manifests keylessly with the shared workflow's identity
- tags the commit `v<version>`

Then `release.yml`'s `sign` job signs the same manifests keylessly
again. That certificate names `release.yml` on `main`. A run on any
other branch cannot claim it, so it is the signature the serving
cluster verifies.

The version is `1.<n>.0`, where `n` counts the commits on `main`'s
first-parent line.

The image's Caddy serves `dist/` at the site's root. It answers
`/health` for the probes. A path without its trailing slash gets a 308
to the path with it. Each response carries the security headers and
the `content-security-policy` that `release.yml` passes.

Each page and asset is served with `Cache-Control: no-cache`. The
workflow keeps a file for a year only when its name ends in
`.<hex>.min.js` or `.<hex>.min.css`, and Astro writes neither.

Nothing in this repository applies the manifests. `dist/` is plain
static files. Any web server can serve it.
