# chris-birch

The source of chris-birch.com, a personal blog titled "Rants". It is a
static Astro site. Posts are Markdown and MDX files in git, styled by a
design system of tokens with a theme and font each visitor picks.

## README.md holds how the site works

Each topic below has one home, a section of `README.md`. Read that
section before changing what it covers, and edit the fact there rather
than restating it here.

- **Posts**: where a post lives, its frontmatter schema, what lint and
  spell check skip, the code-block theme and diagrams. README § "Posts —
  Markdown and MDX in git, read by nothing but the schema".
- **The theme and font picker**: why it is vanilla TypeScript, how a
  theme is a CSS rule and a font's rule is built from the `fonts` list,
  the hand-written swatches, adding a theme or font, and the
  `is:inline` first-paint script in `BaseHead.astro`.
  README § "The picker — CSS holds every theme, and the script only
  flips an attribute".
- **The design tokens**: every color and shadow comes from `global.css`,
  and the `inset` rule for shadow transitions. README § "The tokens —
  every color and shadow comes from `global.css`".
- **Checks**: the build is the one gate on the code, and nothing
  type-checks it. README § "Checks — the build is the one gate on the
  code".
- **Deployment**: `release.yml` validates, a shared workflow builds
  `dist/` into a Caddy image and its manifests on ghcr, and its `sign`
  job signs the manifests.
  README § "Deployment — each push to `main` releases a signed Caddy
  image".

## What README leaves out

- **`site` in `astro.config.mjs` is also the address syndicated copies
  name.** Copies of a post on other sites carry a `canonical_url`
  pointing here. `BaseHead.astro` builds `<link rel="canonical">` from
  `site`, so changing it points every page away from the address those
  copies name.
- **Three values in `release.yml` are read outside this repo.** The
  cluster that serves the site reads each one:
  - It pulls `ghcr.io/datapointchris/chris-birch/manifests`, so a new
    `registry-path` leaves it on the last release.
  - It verifies the signature that the `sign` job writes, whose
    certificate names `.github/workflows/release.yml` on `main`. So a
    renamed file, or a signature made anywhere else, fails
    verification.
  - It admits the site's pods only at uid 10057, so it refuses each
    pod of a release with a new `run-as-user`.

  Each change stops deploys while every check stays green.
- **The source is indented with tabs**, as Astro's starter wrote it.
  The generated `.editorconfig` asks for two spaces in every file. No
  formatter settles it, so match the file being edited.

## The hosted font stylesheets have one door

The site fetches nothing from another host except the stylesheets of
its hosted fonts. Each URL is written once, as the `stylesheet` field of
its entry in `fonts` in `src/scripts/preferences.ts`.

- **A font the visitor picks** loads through `loadFontStylesheet` in
  `src/scripts/preferences.ts`. `applyFont` and
  `loadStoredFontStylesheet` both call it. It skips a URL the page
  already links.
- **The default font** is the one exception. `src/components/BaseHead.astro`
  links `defaultFont.stylesheet` in the static `<head>`, so the font is
  there before first paint.

No CSS `@import` loads a font, and no other file types a font host's
URL. So a preconnect, a switch to self-hosting or a failure path goes
in these two places.

The `content-security-policy` in `release.yml` names both Google Fonts
hosts. A font from any other host is blocked until that policy names
it too.

## The hook and CI config are generated

The pre-commit config, `validate.yml` and several tool configs carry a
marker comment saying they are generated from a shared template.
`git grep -l -E '^# [a-z]+-(managed|toolchain)'` lists them. A
regeneration overwrites a hand edit to any of them. A hook only this
repo needs goes in a `.pre-commit-config.yaml` section opened by a
`# > custom:after:all - <reason>` comment. Regeneration keeps that
section, and CI does not run it. `validate.yml` has such a section
too. It holds the Site build job that runs `npm run build` on a pull
request, and regeneration keeps it. `.codespellrc` and
`.markdownlintignore` carry no marker and belong to this repo.
