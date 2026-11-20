# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The author first: boxykit is the kit they reach for in their own side projects, so they don't design the same UI again each time. Other developers are welcome. It is public on npm (`boxykit`) with docs at boxykit.temka.fi, so their needs (clear docs, a stable API, a changelog that names breaking changes) count, but outside adoption is not a goal that drives decisions.

## Product Purpose

A small UI kit for building dashboards and tools (tiles, tables, boards), forms and calculators (invoices, salary and tax tools, settings), and whatever the next personal project needs. Plain CSS is the source of truth; the optional React layer (`boxykit/react`) only maps props to the same classes and attributes. Success: a new project gets a finished-looking interface out of the kit without inventing components or values.

## Positioning

CSS-first with no runtime dependencies: the same classes work in plain HTML or through React, and a test proves the two render the same thing. State lives on native and ARIA attributes, not state classes. Cascade layers let an app's own CSS win without `!important`. Native elements are preferred over scripted ones (`<dialog>` with `showModal()`). It includes components most kits lack: Tiles, LabelTile, LabelRows, Board, and NumberInput with units and a slider.

## Operating Context

- Ships as one package: `boxykit/css` (the whole kit, or tokens, reset and single components) and `boxykit/react`. There is also a single downloadable CSS file for projects without npm.
- The docs site (`apps/docs`, Next.js static export) is one page with every example, each shown as React source or as the HTML it renders, with Light/Dark and React/CSS switches.
- A push to `main` that bumps `VERSION` is a release, after CI (build, lint, typecheck, tests) passes. See `docs/publishing.md`.

## Capabilities and Constraints

- No dependencies but React, which is optional. The kit ships no icons; it styles any line-icon SVG given `boxy-icon`.
- Every class is prefixed `boxy-`. Every value comes from a `--boxy-*` token, and Stylelint enforces both.
- Light and dark themes come from the same tokens: the system's choice by default, `data-boxy-theme` to force one.
- Breakpoints: sm 40rem, md 48rem, lg 64rem.
- Tests: Vitest for component behavior, CSS⇔React parity, and axe over every docs example.

## Brand Commitments

- Name: boxykit (written "Boxykit" in the docs headline).
- Palette: black, white and yellow (`--boxy-accent` #ffe500); every other color is mixed from them or is a status tone. Fixed.
- Desktop-first: desktop is the main target, and mobile must work but doesn't lead decisions. Fixed.
- Minimal on purpose: few components and no runtime dependencies. A component is added only when a real project needs it. Fixed.

## Evidence on Hand

- The docs site's examples: `apps/docs/src/_pages/showcase/examples/`.
- Research comparing boxykit with popular kits: `docs/research/` (component inventory, CSS architecture, React components, tokens, known bugs).
- No users, testimonials, adoption numbers or case studies exist. Don't invent any.

## Product Principles

1. Useful to the author's next project before it is general: add components and options from real needs, not from parity with other kits.
2. CSS is the product. Anything React can render, plain HTML with the same classes must render too.
3. Stay small: every component, token and option has to earn its place. Removing beats adding.
4. Native first: native elements and attributes for structure and state before scripting or custom state classes.
5. Changes to a public API are announced: breaking changes are named in the changelog, because others may depend on it.
