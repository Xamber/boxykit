# CSS architecture of CSS-first kits

Written on 2026-11-13 against boxykit 0.4.0 (commit `24ef57e`). It compares how boxykit's CSS is built with
the CSS of seven other kits, and says what is worth taking. React APIs, the token set and the list of missing
components are covered in other documents; they appear here only where the CSS touches them. Accessibility bugs
and visual taste are in [next-things-to-improve.md](next-things-to-improve.md) and
[style-suggestions.md](style-suggestions.md); where a finding here backs one of those, it points there
instead of repeating it.

What was read: a shallow clone of each repository's default branch, source files only. Nothing was installed,
built or run.

| Kit | Version | Commit | Source read |
|-----|---------|--------|-------------|
| Pico CSS | 2.1.1 | `a07563d` | `scss/` |
| daisyUI | 5.8.0 | `9d2a712` | `packages/daisyui/src/`, `functions/` |
| Bulma | 1.0.4 | `c5cd04b` | `sass/` |
| Primer CSS | 22.3.3 | `d0cdad7` | `src/` (its README says it is in keep-the-lights-on mode) |
| Primer React | 38.45.0 | `29cb99f` | `packages/react/src/**/*.module.css`, `packages/postcss-preset-primer` |
| Web Awesome | 3.14.0 | `1828b39` | `packages/webawesome/src/styles/`, `src/components/*/*.styles.ts` |
| Basecoat | 1.1.0 | `6769c83` | `src/css/`, `src/js/` |
| Oat | tag `v1.1.0` | `9e93380` | `src/css/`, `src/js/` |

Open Props UI was on the list of options; the clone failed and it was not read.

Not verified: nothing was rendered in a browser, so every claim is about what the source says, not how it
looks or behaves. Browser versions quoted for CSS features are from memory, not checked against a
compatibility table. The "files using it" counts in section 4 come from `grep` over the source folders
above and count files, not correct usage. The statement in section 1 about boxykit's layer order follows from
how cascade layers work and from the built files; it was not reproduced in a browser.

## The short version

1. **Declare the layer order in every file, not only in `index.css`.** A component file imported alone
   carries no order, so importing `boxykit/css/reset` after a component puts the reset on top. Web Awesome
   solves it with a one-line `layers.css` imported by every entry file. (Section 1.)
2. **Lock the page under a modal in CSS.** `html:has(dialog:modal) { overflow: hidden }` plus a scrollbar
   gutter is all Basecoat and daisyUI do; it closes half of item 3 in next-things with four lines and no
   JavaScript. (Section 7.)
3. **One wrapper for anything that sits inside a field.** boxykit has two unrelated wrappers
   (`boxy-input-with-icon`, `boxy-number-input-with-unit`); daisyUI, Basecoat, Pico and Oat each have one
   group whose wrapper draws the box. It would delete the per-size padding arithmetic in `input.css`.
   (Section 6.)
4. **Show a field's error from CSS.** `.boxy-field:has([aria-invalid="true"]) .boxy-field-error` is the
   whole mechanism in Oat; daisyUI adds `:user-invalid` for forms validated by the browser. (Section 6.)
5. **Keep the focus outline, make it transparent.** Every `outline: none` next to a `box-shadow` ring
   loses the ring in forced colors. Primer's `outline: solid 1px transparent` keeps it. (Section 5.)
6. **Sizes and looks as component-scoped custom properties.** boxykit already does it in Alert, Switch and
   NumberInput; Select and Input still restate rules per size. (Section 2.)
7. **Exit transitions with `@starting-style` and `allow-discrete`.** Oat's dialog is 30 lines and animates
   in and out, backdrop included, with no keyframes and no closing class. (Section 4.)
8. **Hover behind `@media (hover: hover)`, motion behind `prefers-reduced-motion: no-preference`.**
   daisyUI writes both at the rule, so nothing has to be undone later. (Sections 3 and 5.)

Where boxykit is already ahead: state through native and ARIA attributes is more consistent than in any kit
here except Pico; it has no `!important` outside the reset (Bulma has 145, Primer React 34, Pico 23); it is
the only one besides daisyUI that styles the customizable select; and the whole kit is 41.6 kB minified
against Pico's 83 kB and Bulma's 678 kB.

## 1. Files and layers

| Kit | Cascade layers | Keeps specificity low with | One component alone | Build |
|-----|----------------|----------------------------|---------------------|-------|
| Pico | none | element selectors, `:where()` around states | Sass `$modules` map | Sass, 100+ CSS variants |
| daisyUI | `daisyui.l1.l2.l3`, nested | layers as priority tiers, one class | Tailwind plugin `include`/`exclude` | Bun script, Tailwind `@apply` |
| Bulma | none | one class plus `is-*` | Sass `@use` per file | Sass |
| Primer React | none (one experimental file) | CSS Modules, `:where([data-…])` | per-component module | PostCSS preset with mixins |
| Web Awesome | eight flat layers | `:where()`, shadow DOM | per-component JS module | Lit `css` templates |
| Basecoat | Tailwind's `components` | one class, child selectors | `@import` per file | Tailwind 4 |
| Oat | `theme, base, components, animations, utilities` | `:where()`, element selectors | no; files are concatenated | `cat` and esbuild |
| boxykit | `boxy.reset, boxy.tokens, boxy.components` | one class, `:where()` for hover | `boxykit/css/<name>` | lightningcss |

**Layers as priority tiers.** daisyUI nests three layers and uses the depth as the priority of a rule. A
nested layer loses to its parent's own rules, so the deepest is the weakest:

```css
/* daisyui/packages/daisyui/src/components/button.css */
.btn         { @layer daisyui.l1.l2.l3 { --btn-bg: var(--btn-color, var(--color-base-200)); … } }
.btn-primary { @layer daisyui.l1.l2    { --btn-color: var(--color-primary); … } }
.btn         { @layer daisyui.l1       { &:hover { --btn-bg: color-mix(…); } } }
.btn:is(.btn-disabled, :disabled, [disabled], [aria-disabled="true"]) { @layer daisyui { … } }
```

Base, then variants and sizes, then interaction states, then disabled, whatever the selectors weigh and
whatever order the files load in. `revert-layer` then means "what the tier below said"
(`collapse.css`: `overflow: revert-layer`).

**Layer order in every file.** Web Awesome's `src/styles/layers.css` does nothing but order its eight
layers (`@layer wa-native, wa-base, wa-utilities, …;`), and `webawesome.css` and `utilities.css` both start
with `@import url('layers.css')`, so either can be loaded alone or in any order.

**Other splits.** Basecoat writes each component twice: `src/css/components/button.css` is six lines of
layout, and eight style packs (`src/css/styles/vega.css`, … about 1,400 lines each) add the look. Pico wraps
every file in `@if map.get($modules, "components/modal")` and builds classless, fluid and "conditional"
(everything under a `.pico` parent) variants from one source: 239 files in its `css/` folder.

**For boxykit.** Today: `index.css` declares `@layer boxy.reset, boxy.tokens, boxy.components;` and each
component file wraps itself in `@layer boxy.components { … }`. That is the cleanest setup of the eight, and
an app's unlayered CSS always wins without a build step, which Pico and Bulma cannot offer.

One hole. The built `dist/css/components/button.css` starts with `@layer boxy.components{`, and
`dist/css/reset.css` with `@layer boxy.reset{`; neither carries the order statement. A browser orders layers
by first appearance, so with the README's "only what you use" path, an app that imports `boxykit/css/button`
and then `boxykit/css/reset` gets `boxy.reset` on top, and the reset's `* { padding: 0; border: 0 solid }`
beats every component. Fix: put the same `@layer boxy.reset, boxy.tokens, boxy.components;` line first in
every source file (a stylelint rule or a three-line test can keep it there). It costs about 50 bytes a file
and makes the import order irrelevant.

Worth considering, not urgent: daisyUI's tiers, as `boxy.components.base` / `.variant` / `.state`. Today
the order inside a file does that job (`.boxy-choice:hover` then `.boxy-choice:has(:disabled)`, same
specificity), and it works because each component is one small file. It starts to matter when a rule in one
file has to beat a rule in another, which is what the four `.boxy-input-with-icon > .boxy-input-small`
selectors in `input.css` are for.

Not worth it: Basecoat's structure/look split (boxykit has one look on purpose), Pico's build variants, any
Sass or Tailwind step.

## 2. Naming, sizes and variants

| Kit | Block and parts | Variant | Size | Mechanism |
|-----|-----------------|---------|------|-----------|
| Pico | elements; `article > header` | `.secondary`, `.contrast`, `.outline` | none | variant sets `--pico-background-color` |
| daisyUI | `.btn`, `.modal-box` | `.btn-primary`, `.btn-outline` | `.btn-xs` … `.btn-xl` | variant sets `--btn-color`, size sets `--size` |
| Bulma | `.button`, `.modal-card` | `.is-primary`, `.is-outlined` | `.is-small` | variant sets `--bulma-button-h/s/l` |
| Primer React | hashed module classes | `[data-variant='primary']` | `[data-size='small']` | restated rules inside `:where()` |
| Web Awesome | `wa-button`, `::part(label)` | `variant="brand"`, `.wa-brand` | `size="s"`, `.wa-size-s` | variant remaps nine `--wa-color-*` roles |
| Basecoat | `.btn`, `.dialog > * > header` | `[data-variant='outline']` | `[data-size='sm']` | restated utilities |
| Oat | elements; `dialog > header` | `[data-variant="danger"]`, `.outline` | `.small`, `.large` | variant sets `--_hov` |
| boxykit | `boxy-button`, `boxy-modal-head` | `boxy-button-accent` | `boxy-button-tiny` | restated rules; variables in three files |

**Variants that only set variables.** Color and size are independent axes in daisyUI because neither
restates a rule:

```css
/* daisyui/packages/daisyui/src/components/button.css */
.btn-primary { --btn-color: var(--color-primary); --btn-fg: var(--color-primary-content); }
.btn-outline { --btn-bg: #0000; --btn-border: var(--btn-color, var(--color-base-content)); … }
.btn-sm      { --fontsize: 0.75rem; --btn-p: 0.75rem; --size: calc(var(--size-field, 0.25rem) * 8); }
```

`.btn-primary.btn-outline.btn-sm` works with no rule written for the combination. Bulma does the same with
HSL channels (`sass/elements/button.scss`: `.is-primary` sets `--bulma-button-h`, hover only changes
`--bulma-button-background-l-delta`). Pico applies it to bare elements (`scss/content/_button.scss`).

**One remap for every component.** Web Awesome's variant class does not belong to a component: `.wa-danger`
remaps nine color roles (`--wa-color-fill-loud`, `--wa-color-on-loud`, …) and anything inside picks them up
(`src/styles/utilities/variants.css`).

**Private properties.** Oat (`--_hov`, `--_x`) and Web Awesome (`--_button-start-start-radius`) prefix
internal variables with an underscore; everything without it is public.

**Parts without classes.** Pico, Oat and Basecoat style parts by position (`dialog > article > header`,
`.dialog > * > header`). Short markup, but the CSS breaks when a wrapper is added.

**For boxykit.** Today: every class is prefixed, parts and variants included, and stylelint enforces
`^boxy(-[a-z0-9]+)+$`. That is stricter than any kit here and right for a kit that lives next to an app's own
CSS: daisyUI's `.btn`, `.input`, `.label` and Basecoat's `.field`, `.input` collide with anything.
The scoped-variable pattern is already in `alert.css` (`--boxy-alert-tone`, set by four tone classes),
`choice.css` (`--boxy-switch-yes/no` flipped by `:checked`) and `number-input.css`
(`--boxy-number-input-height`).

Worth adopting where rules are restated:

- `select.css`: `.boxy-select-small` and `-tiny` each restate `height`, `padding`, both `background-position`
  values, `font-size` and `line-height`. With `--boxy-select-pad` (and the height) as variables, each size is
  two or three declarations, and `dropdown.css`, which copies the triangle, can read the same ones.
- `button.css`: three looks restate `background`, `color` and a hover rule each. A `--boxy-button-bg` /
  `--boxy-button-fg` / `--boxy-button-hover` trio would let Tag and Tile (`-accent`, `-dark` in both) share
  the idea, and gives apps a per-component hook (section 9).
- Say which `--boxy-<block>-*` properties are public. Today `--boxy-switch-inner` and `--boxy-board-height`
  look the same; one is plumbing and one is documented API. Either a comment convention or relaxing
  `custom-property-pattern` to allow `--_name` for internals.

Not worth it: data attributes for variants (Basecoat, Primer, Oat). They read well in HTML, but boxykit keeps
attributes for state, and that line is worth more than the nicer markup. Web Awesome's global variant
remap is elegant but needs a nine-role color system boxykit does not have.

## 3. State

| Kit | Disabled | Invalid | Checked / selected | Open | Loading |
|-----|----------|---------|--------------------|------|---------|
| Pico | `[disabled]`, `fieldset[disabled]` | `[aria-invalid]` | `:checked`, `[aria-current]` | `[open]` | `[aria-busy="true"]` |
| daisyUI | `:disabled`, `[aria-disabled]`, `.btn-disabled` | `.validator:user-invalid`, `[aria-invalid]` | `:checked`, `[aria-checked]`, `.btn-active` | `[open]`, `:popover-open`, `.modal-open` | `.loading` element |
| Bulma | `[disabled]` | `.is-danger` | `.is-active` | `.is-active` | `.is-loading` |
| Primer React | `:disabled`, `[aria-disabled]` | `[data-validation]` | `[aria-selected]`, `[data-checked]` | `[aria-expanded]` | `[data-loading]` |
| Web Awesome | `:state(disabled)`, `:disabled` | `.wa-invalid` | `:state(checked)`, `:checked` | `[open]` | `loading` attribute |
| Basecoat | `:disabled`, `[aria-disabled]` | `[aria-invalid]`, `[data-invalid]` | `[aria-selected]`, `[aria-pressed]` | `[open]`, `[aria-hidden]` on popovers | none |
| Oat | `:disabled` | `[aria-invalid=true]`, `:user-invalid` | `:checked`, `[aria-selected]` | `[open]`, `:popover-open` | `[aria-busy]` |
| boxykit | `:disabled` | `[aria-invalid="true"]` | `:checked`, `[aria-checked]`, `[aria-selected]`, `[aria-current]` | `[open]`, `[aria-expanded]`, `[data-state]` | `[aria-busy="true"]` |

Things done well elsewhere:

- **A disabled fieldset disables the look too.** Pico spells it out (`:where(fieldset[disabled]) :is(input,
  …)`, `scss/forms/_basics.scss`). boxykit gets it free: `:disabled` matches controls in a disabled fieldset.
- **`aria-current` on anything.** Pico treats `[aria-current]:not([aria-current="false"])` as the pressed
  state of buttons and links; daisyUI does the same for `.btn`. boxykit matches exact values
  (`[aria-current="page"]` in `nav.css`, `[aria-current="true"]` in `list.css`), so `aria-current="step"`
  or `"location"` gets no style.
- **Hover only where there is a pointer that hovers.** daisyUI (`button.css`), Web Awesome (`native.css`)
  and Basecoat wrap hover rules in `@media (hover: hover)`, so a tap on a phone does not leave the hover look
  stuck on the element.
- **`:has()` to lift state to a wrapper.** daisyUI `.input:has(> input[disabled])`, Oat
  `[data-field]:has([aria-invalid="true"])`, Basecoat `html:has(.dialog:modal)`.
- **`:user-invalid`.** daisyUI's `.validator` and Oat's fields turn red only after the user has touched the
  field, with no script (`validator.css`, `form.css`).

**For boxykit.** Today: one rule, state is a native or ARIA attribute, no `is-*`; `[data-state]` twice
(`table.css`, `dropdown.css`) where no ARIA attribute fits. This is cleaner than daisyUI (three ways to say
"open"), Bulma (classes only) and Primer (`data-*` mirrors of state the element already has). `:has()` is
used the way the others use it (`choice.css`, `tile.css`, `number-input.css`). Nothing to change in
principle.

Small things worth taking:

- `[aria-current]:not([aria-current="false"])` in `nav.css` and `list.css`, in place of the exact values.
- `@media (hover: hover)` around the hover rules. They already sit in `:where()` in `button.css`, `list.css`
  and `nav.css`; `choice.css`, `toggle-group.css`, `table.css`, `dropdown.css` and `modal.css` have bare
  `:hover`, which is also inconsistent with the kit's own stated rule.
- `:user-invalid` as a second selector beside `[aria-invalid="true"]` on Input, Select, Textarea and
  NumberInput. It only does something when the app uses `required`, `pattern` or `type="email"`, and it makes
  the CSS-only mode validate visibly with no script. `:invalid` alone is not worth it: it is red on load.

Not worth it: `.boxy-button-active`-style classes for forcing a state (daisyUI, Bulma). The docs can show a
pressed button by setting the attribute.

## 4. Modern CSS in use

Files using each feature. For Web Awesome the count includes `*.styles.ts`.

| Feature | Pico | daisyUI | Bulma | Primer React | Web Awesome | Basecoat | Oat | boxykit |
|---------|------|---------|-------|--------------|-------------|----------|-----|---------|
| `@layer` | 0 | 62 | 0 | 1 | 36 | 48 | 24 | 29 |
| `:has()` | 4 | 33 | 1 | 13 | 15 | 22 | 2 | 5 |
| `color-mix()` | 0 | 31 | 0 | 0 | 19 | 9 | 4 | 6 |
| `oklch()` | 0 | 56 | 0 | 0 | 7 | 1 | 0 | 0 |
| relative color (`from`) | 0 | 1 | 0 | 0 | 4 | 0 | 6 | 0 |
| `light-dark()` | 0 | 0 | 0 | 0 | 1 | 0 | 5 | 0 |
| `@starting-style` | 0 | 5 | 0 | 0 | 0 | 3 | 3 | 0 |
| `allow-discrete` | 0 | 7 | 0 | 0 | 0 | 0 (Tailwind's `transition-discrete`) | 2 | 0 |
| `::details-content` | 0 | 2 | 0 | 0 | 1 | 9 | 0 | 0 |
| `interpolate-size` | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| `popover` | 0 | 3 | 0 | 4 | 5 | 19 | 3 | 0 |
| anchor positioning | 0 | 2 | 0 | 1 | 0 | 0 | 0 | 0 |
| `appearance: base-select` | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 1 |
| `field-sizing` | 0 | 1 | 0 | 1 | 0 | 2 | 0 | 0 |
| `@container` | 0 | 0 | 1 | 7 | 1 | 3 | 0 | 0 |
| logical properties | 8 | 24 | 19 | 25 | 43 | 1 (plus Tailwind `ms-`/`me-`) | 8 | 0 |

Rare everywhere: `@property`, `@scope`, `animation-timeline`, `accent-color` and `text-wrap` appear in one to
three files in a kit or two. No kit uses view transitions, `prefers-contrast` or `text-box`. Pico and Bulma
use almost nothing from after 2022; daisyUI and Oat use the newest features without fallback and let old
browsers show the unanimated result. Web Awesome is the cautious one and says why in a comment
(`styles/utilities/prose.css`: "`@scope` is Newly Available in Baseline 2025. As such, it should be reserved
for non-essential, progressive enhancement features").

**Entry and exit without keyframes.** The same pattern in Oat, daisyUI and Basecoat:

```css
/* oat/src/css/dialog.css */
dialog {
  opacity: 0;
  transform: translateY(0.5rem) scale(0.96);
  transition: opacity 200ms ease, transform 300ms cubic-bezier(0.32, 0.72, 0, 1),
    overlay 300ms ease allow-discrete, display 300ms ease allow-discrete;

  &:is([open], :popover-open) { opacity: 1; transform: translateY(0) scale(1); }

  @starting-style {
    &:is([open], :popover-open) { opacity: 0; transform: translateY(0.5rem) scale(0.96); }
  }
}
```

The backdrop gets the same three blocks. Closing animates too, because `display` and `overlay` are
transitioned discretely. Browsers without it (roughly: before Chrome 117, Safari 17.5, Firefox 129) open and
close at once.

**Opening `<details>` to its real height.** daisyUI (`components/collapse.css`) sets `height: 0` on
`::details-content`, `height: auto` when `[open]`, and transitions between them with
`interpolate-size: allow-keywords`, all inside `prefers-reduced-motion: no-preference`. `interpolate-size`
is Chromium-only as far as I know; elsewhere the panel just opens.

**A textarea that grows.** Primer React (`Textarea/TextArea.module.css`: `field-sizing: content`) and
Basecoat (`.input-group > textarea`).

**For boxykit.** Today: `@layer`, `:has()`, `color-mix()`, `subgrid` (`field.css`; no other CSS-first kit
here uses it), `appearance: base-select` behind `@supports` (`select.css`; only daisyUI does this too),
`text-wrap: balance`, native `<dialog>` with `showModal()`, `translate` as its own property. The stated
floor is Chrome 111, Firefox 121, Safari 16.4 (`scripts/build-css.js`).

Worth adopting, all as progressive enhancement that needs no change to the floor:

- `@starting-style` + `allow-discrete` in `modal.css` in place of the `boxy-modal-in` keyframes, with the
  backdrop included. It adds the exit animation the modal does not have, and removes a `@keyframes`. The same
  for `toast.css` once toasts can leave (next-things 18).
- `field-sizing: content` on `.boxy-textarea`, with `min-height` and a `max-height` already in place.
  One declaration; ignored where unsupported.
- If an accordion is ever added: `<details name>` for "one open at a time" (Oat's docs do exactly this) and
  `::details-content` for the animation. No script at all.

Already proposed elsewhere, with evidence here that it is the mainstream choice: `light-dark()` for the
palette (next-things 17; Oat's whole theme is written this way), popover plus anchor positioning for the
Dropdown (next-things 11; section 7), logical properties (next-things 19; every kit except boxykit uses them,
and Pico, daisyUI and Basecoat still need `[dir="rtl"]` / `:dir(rtl)` patches for transforms and background
positions, so "mostly mechanical" is right but not "entirely").

Not worth it: `oklch()` palettes (a token question, and boxykit has three colors), `@property` (both uses
found are workarounds for scroll-lock tricks), `@scope` (the `boxy-` prefix already scopes),
container queries until a component needs to respond to its own width (Board and Fields respond to the page,
which is right for them), `accent-color` (boxykit draws its own markers).

## 5. Accessibility done in CSS

| Kit | Focus ring | `forced-colors` | Reduced motion | Touch | Print |
|-----|------------|-----------------|----------------|-------|-------|
| Pico | `box-shadow` on `:focus`, `outline` on summary | none | global `!important` block | none | none |
| daisyUI | `outline: 2px solid; outline-offset: 2px` | 26 files | `no-preference` around transitions, 33 files | iOS zoom fix | checkbox, radio, divider |
| Bulma | `box-shadow` | none | none | none | none |
| Primer React | `outline: 2px solid; offset -2px` mixin | 13 files | 10 files | `::before` hit area, `pointer: coarse` heights | none |
| Web Awesome | `outline` tokens, offset 1px | 11 files | 9 files | none | details, code |
| Basecoat | 3px `ring` (a `box-shadow`) + border color | none | none | none | none |
| Oat | one global `:focus-visible { outline: 2px solid; outline-offset: 2px }` | none | 1 file | none | none |
| boxykit | `outline: none` + `box-shadow` ring | none | Spinner only | `--boxy-touch-target` token | `print-color-adjust` in one rule |

**Outline or shadow.** The kits that test in forced colors (daisyUI, Primer, Web Awesome) all draw focus
with `outline`. Web Awesome makes it three tokens and one shorthand
(`themes/default.css`: `--wa-focus-ring: var(--wa-focus-ring-style) var(--wa-focus-ring-width)
var(--wa-color-focus)`, `--wa-focus-ring-offset`), and animates only its color on fields so the ring does not
jump (`native.css`: `outline: … transparent` at rest, `outline-color` on `:focus-visible`).

Primer keeps shadows in a few places and patches them in one rule (`primer/css`, `src/base/base.scss`):

```css
@media (forced-colors: active) {
  *:focus, *:focus-visible { outline: solid 1px transparent; }
}
```

A transparent outline is invisible normally and is repainted in a system color in forced colors.

Primer also has a two-tone mixin for focus on colored surfaces
(`postcss-preset-primer/src/mixins/focusOutlineOnEmphasis.css`): the outline plus
`box-shadow: inset 0 0 0 3px var(--fgColor-onEmphasis)`.

**Forced colors per component.** daisyUI's fixes are one or two lines beside the rule they repair:

```css
/* modal.css, tooltip.css: a panel drawn by shadow and background gets an edge */
@media (forced-colors: active) { outline: 1px solid; outline-offset: -1px; }
/* checkbox.css: the clip-path tick becomes a character; the same block again for print */
@media (forced-colors: active) { &:before { --tw-content: "✔︎"; clip-path: none; … } }
/* button.css, disabled */
@media (forced-colors: active) { color: GrayText; border-color: GrayText; }
```

**Reduced motion at the rule.** daisyUI declares transitions only inside
`@media (prefers-reduced-motion: no-preference)` (`modal.css`, `dropdown.css`, `collapse.css`, `toast.css`).
Pico does the opposite: one global block with seven `!important` declarations
(`scss/utilities/_reduce-motion.scss`), exempting `[aria-busy="true"]` so the spinner keeps turning.

**Touch.** Primer grows the hit area, not the control (`primer/css`, `src/support/mixins/misc.scss`,
`minTouchTarget`: an absolutely positioned pseudo-element, centered, `min-height: 44px`), and raises row
heights under `@media (pointer: coarse)` (`TreeView.module.css`: `--min-item-height: 2.75rem`). daisyUI
raises an input's font size to 1rem on iOS on focus so Safari does not zoom the page (`input.css`).

**For boxykit.** Today: `:focus-visible` on buttons and links, `:focus` on text fields (right: a field
should show focus on click too), the row takes the ring for a Choice (`.boxy-choice:has(:focus-visible)`),
which none of the other kits do and is a good idea for a 12px marker. But every ring is
`outline: none; box-shadow: var(--boxy-ring)`, there is no `forced-colors` rule, and one
`prefers-reduced-motion` query. Next-things 1, 8, 9 and 15 already cover contrast, motion, forced colors
and touch; the concrete patterns to use for them:

- For the ring (next-things 1 and 9 together): replace each `outline: none` with
  `outline: 2px solid transparent` (Primer's trick), or move the ring to `outline` + `outline-offset` and
  keep `box-shadow` free for the kit's inset lines. The second is what daisyUI, Web Awesome, Primer React and
  Oat do, and it fixes the "`inset` cannot prefix a two-shadow ring" problem noted in next-things 1, because
  `outline-offset: -3px` is the inset ring.
- For outlines drawn with `--boxy-outline` shadows (Tile, Tag, Box, LabelTile, light Alert): daisyUI's
  `outline: 1px solid; outline-offset: -1px` under `forced-colors: active`. For Tile and friends it can be
  one grouped rule; `.boxy-empty` already draws its dashed edge this way.
- For motion: daisyUI's `no-preference` wrapper is cleaner than the attribute-selector kill switch suggested
  in next-things 8, and needs no `!important`. boxykit has 16 `transition` declarations and four
  animations; the cheap version is to make the three duration tokens `0s` under `reduce` in `tokens.css`
  (all of them but the Spinner's turn read the tokens), and leave the Spinner's own rule as it is.
- For touch: Primer's pseudo-element is the answer to "a small Button can stay small visually" in
  next-things 15.
- Print: Checkbox, Radio and Switch are drawn with backgrounds, which do not print by default. daisyUI's
  fallback (a character in place of the background, under `@media print`) is the pattern if that matters.

## 6. Forms

| Kit | Text field | Checkbox / radio / switch | Group (prefix, suffix) | Hint and error | Field layout |
|-----|-----------|---------------------------|------------------------|----------------|--------------|
| Pico | bare `input`, state via `--pico-border-color` | `appearance: none`, SVG in `background-image`; switch is `[role="switch"]` with `::before` thumb | `[role="group"]`, `[role="search"]` | `input + small`, colored by `[aria-invalid]` | `label > input` margin |
| daisyUI | `.input` on the input or on a wrapping `<label>` | `::before` shaped by `clip-path` | the `.input` label itself; `.join` for attached controls | `.validator` + `.validator-hint` | `.fieldset`, `.fieldset-legend`, `.label` |
| Bulma | `.input`, `.is-danger` | native, unstyled | `.field.has-addons`, `.control.has-icons-left` | `.help.is-danger` | `.field`, `.field.is-horizontal` |
| Primer React | wrapper is the box, `:focus-within` | `appearance: none`, mask image | leading/trailing visual slots | `FormControl` caption and validation | flex column |
| Web Awesome | bare `input`, `outline` transparent at rest | `appearance: none`, `:checked` | `--_button-*-radius` variables for groups | `.wa-invalid` remaps tokens | `label` + `:has()` |
| Basecoat | `.input[type='text']` … | `:checked:after` with `mask-image` | `.input-group` with `[data-align]` | `.field > p`, `[role='alert']` | `.field[data-orientation]`, container query |
| Oat | bare `input` | `appearance: none`; switch `[role=switch]::before` | `fieldset.group` | `[data-field] .error` | `[data-field]` |
| boxykit | `.boxy-input` | `appearance: none`, drawn with shadows and gradients | two ad-hoc wrappers | none | `.boxy-field`, `.boxy-fields-*` with subgrid |

**The wrapper is the box.** daisyUI lets `.input` sit on a `<label>` that contains the real input plus
anything else. The label has the border and the focus ring; the inner input is bare:

```css
/* daisyui/packages/daisyui/src/components/input.css */
.input {
  @apply relative inline-flex items-center gap-2 px-3 …;
  border: var(--border) solid var(--input-color, #0000);
  input { @apply h-full w-full appearance-none bg-transparent; border: none; }
  &:focus, &:focus-within { --input-color: var(--color-base-content); outline: 2px solid var(--input-color); }
}
.input:has(> input[disabled]) { … }
```

An icon, a unit, a `kbd` hint or a button is then a flex child with no positioning or padding arithmetic.
Basecoat's `.input-group` is the same idea with `[data-align='inline-start' | 'inline-end' | 'block-end']`
on the extras and `order-first` / `order-last` (`components/input-group.css`). Pico and Oat attach whole
controls instead (`[role="group"]`, `fieldset.group`): squared inner corners, shared border, and in Pico a
group-level focus ring through `:has()` (`scss/components/_group.scss`).

**Errors shown by CSS.** Three variants of one idea:

```css
/* oat/src/css/form.css */
[data-field] .error { display: none; }
[data-field]:is([aria-invalid="true"], :has([aria-invalid="true"])) .error { display: block; color: var(--danger); }

/* pico/scss/forms/_basics.scss: the <small> after a control is its hint, and takes its state's color */
:where(input, select, textarea, fieldset)[aria-invalid="true"] + small { color: var(--pico-del-color); }

/* daisyui/packages/daisyui/src/components/validator.css */
.validator:user-invalid, .validator:has(:user-invalid), .validator[aria-invalid]:not([aria-invalid="false"]) {
  --input-color: var(--color-error);
  & ~ .validator-hint { @apply text-error visible; }
}
```

daisyUI's hint is `visibility: hidden` at rest, so the form does not jump when the message appears.

**State as a variable.** Pico and daisyUI change one property per state (`--pico-border-color`,
`--input-color`); border, ring and icon all read it. Web Awesome's `.wa-invalid` on any ancestor remaps
the border color, the focus color and the hint's text color for everything inside (`native.css`).

**For boxykit.** Today: `input.css`, `select.css`, `textarea.css`, `number-input.css`, `choice.css`,
`field.css`. Strong points: the three control heights are tokens shared with buttons; the Switch is one
element drawn with five gradients and two variables, which is more inventive than anything above and needs no
pseudo-element; `:indeterminate` is styled; `.boxy-fields-aside` aligns labels with `subgrid`, which Bulma's
`.is-horizontal` and Basecoat's `[data-orientation]` only approximate with fixed flex ratios.

Worth adopting:

- **One group wrapper.** `.boxy-input-with-icon` positions the icon absolutely and recomputes the input's
  `padding-left` for three sizes (six selectors, three with `:has()`); `.boxy-number-input-with-unit`
  already does it the daisyUI way (wrapper draws the box, `:focus-within`, `:has([aria-invalid="true"])`,
  `:has(:disabled)`, the field inside is bare). Make the second pattern the general one, say
  `boxy-input-group`: the wrapper takes the border, height and ring; an icon, a unit or a tiny button are
  flex items before or after the bare input. Input-with-icon and NumberInput's unit become uses of it, and a
  clear button, a password toggle or a "kg" suffix on a plain Input come for free. This is the single
  largest simplification available in the form CSS.
- **Hint and error in `field.css`** (next-things 12 asks for the React side). CSS:
  `.boxy-field-hint`, and `.boxy-field-error` hidden until `.boxy-field:has([aria-invalid="true"])`. Take
  daisyUI's `visibility` over Oat's `display` if the layout should not jump; boxykit's fixed line heights
  make the reserved line exactly `--boxy-line-height-small`. Hiding is only visual: the React layer should
  still render the text only when there is an error, or wire `aria-describedby`, so it is not read early.
- **The invalid ring.** A focused invalid field keeps its danger border (the `[aria-invalid]` rule comes
  after `:focus`) but gets the accent ring around it. Pico and Oat tint the ring too (`form.css`:
  `&:is([aria-invalid=true], :user-invalid) { &:focus { box-shadow: … var(--danger) … } }`). One variable
  read by both border and ring, set by the state, does it without a rule per combination.

Not worth it: styling bare elements (Pico, Oat, Web Awesome's `native.css` at 1,442 lines). It is the reason
those kits cannot sit beside other CSS. Bulma's `.control` + `.field` + `.has-icons-left` nesting. File,
color, date and range restyling beyond the slider boxykit already has.

## 7. Overlays and feedback with little or no JavaScript

| Kit | Modal | Dropdown / menu | Tooltip | Accordion | Tabs | Toast | JS shipped |
|-----|-------|-----------------|---------|-----------|------|-------|-----------|
| Pico | `<dialog>`, classes on `<html>` for animation and lock | `details.dropdown` | `[data-tooltip]` pseudo-elements | `<details>` | none | none | none (docs show a snippet) |
| daisyUI | `<dialog>`, `[popover]`, `:target` or checkbox | focus-within, `<details>` or `[popover]` + anchor | `[data-tip]::before` | `<details>` or radio inputs | radio inputs | positioning only | none |
| Bulma | `.modal.is-active` | `.dropdown.is-active`, `.is-hoverable` | none | none | `.is-active` | none | none |
| Web Awesome | `<dialog>` inside a custom element | custom elements | custom element | `<details>` (native) | custom element | custom element | all components |
| Basecoat | `<dialog>` + `@starting-style` | `[data-popover][aria-hidden]` + JS | `[data-tooltip]::before` | `<details>` | ARIA roles + JS | JS | 2,794 lines |
| Oat | `<dialog>`, `commandfor` in docs | `[popover]` in `ot-dropdown` | `[popover]` + `attr()` | `<details name>` | ARIA roles + JS | `popover="manual"` container | small custom elements |
| boxykit | `<dialog>` + `showModal()` in React | React, absolute box | none | none | none | look only | React layer |

**Scroll lock.** Both are pure CSS and neither shifts the page:

```css
/* basecoat/src/css/components/dialog.css */
html:has(:is(.dialog, .alert-dialog, .command-dialog, .drawer):modal) {
  overflow: hidden;
  animation: dialog-scroll-lock linear both;   /* keyframes set scrollbar-gutter: stable */
  animation-timeline: scroll(self);            /* only applies when the page can scroll */
}

/* daisyui/packages/daisyui/src/components/modal.css, inside the open state */
:root:has(&) { --page-scroll-lock: ; }
/* base/rootscrolllock.css: --page-overflow: var(--page-scroll-lock) hidden; overflow: var(--page-overflow) */
```

daisyUI's version is the "space toggle": a property that is either `initial` (the whole declaration is
invalid and falls away) or empty (the rest of the value applies). Pico needs a script to add
`.modal-is-open` to `<html>` and to measure `--pico-scrollbar-width`; Web Awesome has
`@supports (scrollbar-gutter: stable)` and a padding fallback (`utilities/scroll-lock.css`).

**A modal with no script at all.** Oat's docs open and close a dialog with invoker commands and light
dismiss (`docs/content/recipes.md`):

```html
<button commandfor="confirm-delete" command="show-modal">Delete</button>
<dialog id="confirm-delete" closedby="any"> … <button commandfor="confirm-delete" command="close">Cancel</button>
```

The CSS needs nothing for it: `[open]` and `::backdrop` are the same as with `showModal()`. Browser support
for `command` and `closedby` is recent and uneven; not checked.

**Dropdown in the top layer, placed by anchor.** daisyUI's popover variant (`components/dropdown.css`) is
`position-area: var(--anchor-v, block-end) var(--anchor-h, span-inline-end)`, so each placement class only
sets two variables. Under `@supports not (position-area: bottom)` the menu gets `margin: auto` and a dimmed
`::backdrop`: where anchors are not supported it opens centered, like a small modal. Primer
React's `AnchoredOverlay.module.css` is the thorough version: `position-try-fallbacks: flip-block,
flip-inline, flip-block flip-inline, …` with custom `@position-try` rules and
`position-visibility: anchors-visible`, which hides the box when its trigger scrolls out of view.

**The no-script tricks and their cost.** Pico's `details.dropdown[open] > summary::before` is a fixed,
full-viewport, transparent pseudo-element, so a click anywhere lands on the summary and closes it
(`scss/components/_dropdown.scss`); Esc still does nothing. CSS-only tooltips (Pico, daisyUI, Basecoat) put
`attr(data-tooltip)` in a pseudo-element, which screen readers do not read reliably and which cannot leave
an `overflow` container; Basecoat even hides it on keyboard focus (`&:focus-visible:not(:hover):before`).
daisyUI's tabs are radio inputs and announce as a radio group.

**For boxykit.** Today: `modal.css` styles a native `<dialog>` (`[open]`, `::backdrop`), the React layer
calls `showModal()`; `dropdown.css` is an absolutely positioned box driven by React; `toast.css` is a fixed
corner. boxykit has avoided the checkbox and focus hacks entirely, which is the right call: every one of
them above has an accessibility cost.

Worth adopting:

- **Scroll lock.** `html:has(.boxy-modal:modal) { overflow: hidden; scrollbar-gutter: stable; }` in
  `modal.css`. `:modal` and `:has()` are within the current floor. Basecoat's scroll-timeline refinement
  (gutter only when the page scrolls) can be added under `@supports (animation-timeline: scroll())`. This
  is the "locks nothing" half of next-things 3.
- **Dropdown:** the popover-plus-anchor plan in next-things 11 matches what daisyUI and Primer ship. Take
  Primer's `position-try-fallbacks: flip-block` and `position-visibility`, and keep today's absolute box as
  the `@supports not` branch (better than daisyUI's centered fallback for a select-like control).
- **Toasts in the top layer.** Oat makes the toast container a `popover="manual"` element so toasts sit above
  an open modal. A `showModal()` dialog is in the top layer and makes the rest of the page inert, so
  by the specification a boxykit toast raised while a modal is open sits under the backdrop, whatever
  `--boxy-z-toast` says (not checked in a browser). A manual popover on `.boxy-toasts`, shown after the
  dialog, fixes it without a z-index.
- **A docs example for CSS mode:** the Modal opened with `commandfor` / `command="show-modal"`, so the CSS
  side of the docs has a working modal without React. Check support first.

Not worth it: CSS-only tooltips, checkbox or `:target` modals, radio tabs, Pico's click-away pseudo-element.
If a tooltip is ever needed, `[popover]` plus anchor positioning with a few lines of script is the honest
version.

## 8. Utilities and layout primitives

| Kit | Layout primitives | Utilities | Visually hidden |
|-----|-------------------|-----------|-----------------|
| Pico | `.container`, `.container-fluid`, `.grid`, `.overflow-auto` | none | no |
| daisyUI | `.join`, `.stack`, `.divider`, `.indicator` (Tailwind does the rest) | Tailwind | Tailwind's `sr-only` |
| Bulma | `.columns`, `.grid`, `.container`, `.level`, `.media`, `.section` | 12 helper files, most of the 678 kB | `.is-sr-only` |
| Primer CSS | `.container-*`, `.Layout`, grid | margin, padding, flex, color … | `.sr-only`, `.show-on-focus` |
| Web Awesome | six: `wa-stack`, `wa-cluster`, `wa-split`, `wa-flank`, `wa-frame`, `wa-grid` | gap, align, justify, radius, text | `.wa-visually-hidden` |
| Basecoat | none (Tailwind) | Tailwind | Tailwind's `sr-only` |
| Oat | `.container`, `.row`, `.col-*`, `.hstack`, `.vstack` | about 30 one-liners | no |
| boxykit | `boxy-stack`, `boxy-fields`, `boxy-board`, `boxy-tiles`, `boxy-box`, `boxy-section` | none | no |

Web Awesome's set is the one closest to boxykit's taste: six named layouts with a shared default gap, and
modifiers by suffix (`wa-stack`, `wa-gap-s`, `wa-flank:end`). The shared part is two rules
(`styles/utilities/layout.css`):

```css
:is([class*='wa-cluster'], [class*='wa-stack'], …) > :not(:where(dialog, [popover])) { margin: 0; }
:where([class*='wa-cluster'], [class*='wa-stack'], …) { gap: var(--wa-space-m); }
[class*='wa-cluster'] { display: flex; }
:where([class*='wa-cluster']) { align-items: center; flex-wrap: wrap; }
```

The defaults sit in `:where()` so a gap or alignment utility beats them without an order rule. Its
`wa-flank` (one item at its natural width, the other taking the rest, wrapping when the rest would be under
`--content-percentage`) is the classic media-object layout with no breakpoint. Oat's grid is 12 columns
driven by two variables (`.col-4 { --span: 4 }`, `grid-column-end: span calc(var(--span) + var(--offset, 0))`).

Web Awesome's visually-hidden has two details worth copying (`utilities/visually-hidden.css`): it is
`.wa-visually-hidden:not(:focus-within)`, so a skip link shows itself on focus with no second class, and it
pins `top: 0; left: 0` so the 1px box cannot cause a scrollbar.

**For boxykit.** Today: `stack.css` (five gaps), and layouts that belong to components. No utilities, which
is right; Bulma shows where a helper set ends up, and Oat's `.mt-4` / `.p-4` are the beginning of the same
road.

Worth adopting:

- **`boxy-visually-hidden`.** The kit has none, and its own advice needs one: an icon-only button, a table
  caption, a label for the Dropdown's search. The React layer's components cannot offer `hideLabel` without
  it. Use the `:not(:focus-within)` form.
- **A cluster** (a wrapping row with a gap). The same four declarations appear in `.boxy-modal-actions`,
  `.boxy-toast-actions`, `.boxy-tag-list`, `.boxy-label-tiles` and `.boxy-fields-row`. Whether it earns a
  component is for the inventory document; from the CSS side it is one rule plus the Stack's gap steps, and
  Stack's steps could move to a shared `--boxy-gap` variable so both read the same modifiers.

Not worth it: a column grid (Board and Tiles are the kit's grids and are more opinionated, which is the
point), spacing or text utilities, a container class.

## 9. Theming

| Kit | Theme is | Override | Dark mode | Per-component hooks |
|-----|----------|----------|-----------|--------------------|
| Pico | `--pico-*`, 20 color themes built by Sass | `:root { --pico-primary: … }` or recompile | `[data-theme]`, else `prefers-color-scheme`; palette is a Sass mixin included three times | element-scoped variables (`--pico-background-color`) |
| daisyUI | about 28 variables per theme, 35 themes | `@plugin "daisyui/theme" { … }` or plain variables | `[data-theme]`, `--prefersdark` flag, `:root:has(input.theme-controller:checked)` | `--btn-color`, `--size`, `--input-color` |
| Bulma | HSL channels per color, Sass maps | variables or Sass | `[data-theme]`, `.theme-dark`, media query; Sass mixins | `--bulma-button-*` registered per component |
| Primer React | `@primer/primitives` tokens | `data-color-mode`, `data-*-theme` on a root | attribute per mode, including high-contrast and colorblind themes | few; component tokens such as `--button-primary-bgColor-rest` |
| Web Awesome | palette, then roles, then theme, in separate layers | a class (`.wa-theme-*`, `.wa-palette-*`) or variables | `.wa-dark`, `.wa-light`, `.wa-invert` | documented custom properties and `::part()` |
| Basecoat | shadcn's variables in `oklch()` | paste a shadcn theme | `.dark` class | Tailwind utilities on the element |
| Oat | about 65 variables | `:root { … }` | `color-scheme: light dark` and `light-dark()` on every color | `--_hov` and similar, private |
| boxykit | `--boxy-*` in `tokens.css` | `:root { … }` or any element | `[data-boxy-theme]`, else `prefers-color-scheme`; palette written twice | three components |

Worth noting:

- **Global dials.** daisyUI has a handful of theme variables that change every component at once:
  `--radius-selector`, `--radius-field`, `--radius-box` (three radii by kind of thing, not by size),
  `--size-field` (every control height is a multiple), `--border`, `--depth` (0 or 1: all bevels and
  shadows multiply by it) and `--noise`. boxykit's `--boxy-space`, `--boxy-control`, `--boxy-font-scale`
  and `--boxy-radius-button` are the same idea, and already go further on type.
- **Dark written once.** Oat (`01-theme.css`): `color-scheme: light dark` on `:root` and
  `--background: light-dark(#fff, #09090b)` for each color. Forcing a mode is then
  `color-scheme: dark` on any element, and nested themes work with no selector list at all.
- **Inverted regions.** Web Awesome's `.wa-invert` flips the scheme for a subtree (`.wa-dark .wa-invert`
  gets the light palette). boxykit's "band" tokens are a hand-written version of this for one use.

**For boxykit.** Today: one file, plain custom properties, override on `:root` or any element; mixes are
re-declared on `[data-boxy-theme]` so a nested theme recomputes them (a detail Pico and Bulma get from Sass
and Oat gets from `light-dark()`; boxykit does it by hand and correctly). Tokens are in `boxy.tokens`, below
any app CSS, so an override needs no specificity. For a kit of this size that is as good as theming gets.

Worth adopting:

- **Per-component hooks, on purpose.** The one thing every themable kit here has and boxykit mostly lacks:
  a documented variable to restyle one component without restating its rules (`--btn-color`,
  `--pico-background-color`, `--bulma-button-h`). It falls out of section 2: once Button reads
  `--boxy-button-bg` / `--boxy-button-fg`, a danger button in an app is two declarations, not a new look
  in the kit. List the public ones in each file's header comment.
- **`light-dark()`** as in next-things 17. Oat shows the end state: the three palette blocks in `tokens.css`
  become one, `[data-boxy-theme="dark"]` becomes `color-scheme: dark`, and the "mixes declared again on
  every themed element" block is no longer needed for the palette. It needs Safari 17.5; lightningcss can
  lower `light-dark()` for older targets, but whether its output keeps nested `[data-boxy-theme]` working
  was not tested.

Not worth it: multiple shipped themes, a theme plugin, palette layers, `.wa-invert`-style general inversion
(the band tokens cover the one case the kit's look needs), daisyUI's `:root:has(input.theme-controller:checked)`
(a theme with no script, which does not persist across pages).
