# Fluxion Docs

Fluxion Docs is the documentation site for the Fluxion design system.

It is built as a dedicated docs experience on top of `Next.js` + `Nextra`, with Figma as the source of truth for tokens, naming, and design decisions.

## Live site

GitHub Pages:

[https://odettereelease.github.io/Fluxion-docs/](https://odettereelease.github.io/Fluxion-docs/)

## What this repo contains

- Documentation foundations for Fluxion
- Token-based documentation sourced from Figma exports
- MDX pages ready to grow with new foundations and components
- A GitHub Pages deployment workflow

## Current documentation scope

Current live scope:

- Home
- Foundations
- Colors
- Spacing
- Typography
- Radius

Planned next:

- Components

## Tech stack

- `Next.js`
- `Nextra`
- `React`
- `TypeScript`
- `GitHub Pages`

## Local development

```bash
npm install
npm run dev
```

Local URLs:

- Home: `http://localhost:3000/`
- Foundations: `http://localhost:3000/foundations/`
- Colors: `http://localhost:3000/foundations/colors/`

## Source of truth

Fluxion Docs does not replace Figma.

Figma remains the authoritative source for:

- token names
- token values
- semantic structure
- light/dark mode resolution

This repo translates that system into a browsable documentation layer.

## Deployment

This repository is configured to publish automatically to GitHub Pages through GitHub Actions on every push to `main`.

Main publish URL:

[https://odettereelease.github.io/Fluxion-docs/](https://odettereelease.github.io/Fluxion-docs/)
