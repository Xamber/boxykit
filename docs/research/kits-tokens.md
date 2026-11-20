# Tokens and theming in other kits

Written on 2026-11-13 against boxykit 0.4.0 (commit `24ef57e`). It compares `packages/boxykit/src/css/tokens.css`
with the token source of eleven other systems and says what is worth taking. Known token bugs are in
[next-things-to-improve.md](next-things-to-improve.md) (items 1, 8, 10, 15, 17) and taste is in
[style-suggestions.md](style-suggestions.md); where this file touches those, it only adds what the other kits do.

Each repository was shallow-cloned on the day and its source read; nothing from them was installed or run.

| System | Version, commit | Read |
|--------|-----------------|------|
| Open Props | 1.7.23, `f39ab7c` | `src/props.*.css`, `src/extra/` |
| Radix Themes; Radix Colors | 3.3.0, `1faff10`; 3.0.0, `dbdb854` | `src/styles/tokens/`, `_internal/base-button.css` |
| Primer Primitives | 11.10.0, `4773648` | `src/tokens/`, `scripts/`, `src/platforms/css.ts` |
| shadcn/ui | `dd41d19` | `apps/v4/app/globals.css`, `new-york-v4/ui/button.tsx` |
| Tailwind CSS | 4.3.5, `b08bf83` | `packages/tailwindcss/theme.css` |
| Pico CSS | 2.1.1, `a07563d` | `scss/themes/default/`, `scss/utilities/` |
| daisyUI | 5.8.0, `9d2a712` | `src/themes/`, `src/components/button.css`, `functions/` |
| Web Awesome | 3.14.0, `1828b39` | `src/styles/themes/default.css`, `color/`, `component/` |
| IBM Carbon | themes 11.85.0, `1e17b61` | `packages/{themes,layout,motion}/tokens`, `styles/scss` |
| Material Web | 2.5.0, `37aa14b` | `tokens/versions/v0_192/_md-sys-*.scss` |
| DTCG | repo `882ebd6`; site on 2026-11-13 | `technical-reports/`, designtokens.org |

Not verified: nothing was rendered in a browser. Browser version numbers are from memory, not from a compat
table. Radix's role per step is inferred from how its components use the steps (the guide is on its site, not in
the repo). Material was read only as the generated Sass in material-web; Adobe Spectrum was not read. The
`light-dark()` lowering in section 4 was checked by running boxykit's own lightningcss 1.33.0 on a snippet, not by
loading the result in Safari 16.4. Contrast ratios were computed by script from the token values.

## The short version

1. **Write the palette once with `light-dark()` and let lightningcss lower it.** With
   `include: Features.LightDark` the build emits a fallback that works on today's browser floor, so the duplicated
   dark block (item 17) goes without raising it. Section 4.
2. **Zero the three duration tokens under `prefers-reduced-motion`.** Stylelint already forces every
   `transition-duration` through a token, so three lines in `tokens.css` do item 8. Section 8.
3. **Focus as `outline` with three tokens** (color, width, offset). Every kit read except shadcn does this; it
   survives forced colors, and a negative offset replaces `inset var(--boxy-ring)`. Section 7.
4. **State layers, not state colors.** Material and Web Awesome store a percentage per state and mix it over
   whatever is there. Two tokens replace `--boxy-accent-strong`, `--boxy-band-hover` and two inline mixes, and are
   the neutral hover style-suggestions item 4 asks for. Section 3.
5. **A contrast test over named pairs**, as Primer and daisyUI have. It would have caught items 1 and 10 and
   finds more today. Section 3.
6. **Name radius by what it is for**, as daisyUI does. `--boxy-radius-button` is used by fields, selects and
   textareas too; call it `--boxy-radius-control`. Section 7.
7. **Touch targets at token level**: Primer switches one token under `@media (pointer: coarse)`. Section 6.
8. **Token names are API**: a snapshot test of the names, and an alias for one version on a rename. Section 10.

Where boxykit is already as good as any of them: one spacing unit with multiples (Tailwind 4's `--spacing` is
the same idea), line heights as lengths (Radix and Material too), control heights derived from the touch target,
an icon size in `em`, mixes redeclared on every themed element so nested themes work, and a lint rule that forces
token use, which none of the small kits has.

## Audit: how boxykit uses its own tokens

Counted by script over `src/css/components/*.css` and `reset.css` (2016 lines), then `tokens.css`, the React
layer and the docs app. 90 tokens are defined.

**Referenced nowhere** (10): `--boxy-duration-fast`, `--boxy-info-soft`, `--boxy-success-soft`,
`--boxy-warning-soft`, `--boxy-letter-spacing-tight`, `--boxy-radius-large`, `--boxy-safe-left`,
`--boxy-safe-top`, `--boxy-shadow-small`, `--boxy-z-modal`. Only in the docs app: `--boxy-danger-soft`,
`--boxy-space-24`. If they are there for apps, a comment should say so; otherwise they are untested API.

**Most used:** `--boxy-space-2` (42), `-space-3` (40), `-space-4` (38), `--boxy-font-size-small` (31),
`--boxy-duration` (28), `--boxy-muted` (25), bare `--boxy-space` inside a `calc()` (24), `--boxy-accent` (22).

**Inline values that repeat:**

| Value | Where | Times |
|-------|-------|-------|
| `1px` as a line width | shadows, `border`, `outline`, `gap`, `calc(… - 1px)` in 13 files | 20 |
| `inset 0 0 0 1px var(--boxy-band-line)` | `alert.css:24`, `tag.css:38`, `tile.css:36` | 3 |
| `inset 0 0 0 1px currentcolor` | `button.css:86`, `choice.css:43` | 2 |
| `inset 2px 0 0 var(--boxy-accent)` | `table.css:63,75,85` | 3 |
| `scale(0.97)` | `button.css:43`, `tile.css:52`, `modal.css:85` | 3 |
| `color-mix(in srgb, currentcolor N%, transparent)` | `button.css:90` (6%), `progress.css:24` (15%) | 2 |
| `color-mix(in srgb, var(--boxy-fg) 5%, var(--boxy-bg))` | `input.css:43`: a sunken surface | 1 |
| `calc(var(--boxy-space) * N)`, N = 40, 64, 72 | `field.css:39`, `dropdown.css:101`, `toast.css:19` | 3 |

**Other findings:**

- 14 of 16 `transition` declarations give `var(--boxy-duration)` and no easing, so they run on CSS's default
  `ease`; `--boxy-ease` is used three times. Either is fine, but today it is an accident.
- `--boxy-font-scale` and `--boxy-font-size` look like knobs, but the nine line heights are constants that fit
  18px and 1.5 only, and `--boxy-font-size-tiny` (`* 5 / 9`) is off the scale.
- Mixes are `in srgb` in `tokens.css` and the components, `in oklab` in `reset.css`.
- `calc(var(--boxy-space-3) + var(--boxy-space))` (`select.css:36`) is `--boxy-space-4`.
- Stylelint checks ten properties. Not spacing, `line-height`, `letter-spacing`, `opacity`, `box-shadow`, or
  anything inside `transition` and `animation` shorthands; and `ignoreFunctions: true` lets
  `background: rgb(1 2 3)` pass.

## 1. Tiers

| System | Primitive | Semantic | Component |
|--------|-----------|----------|-----------|
| Open Props | `--gray-0…15`, `--size-1…15` | optional `extra/theme.css`: `--surface-1…4` | none |
| Radix | `--blue-1…12`, `--blue-a1…a12` | `--accent-N`, `--focus-N`, `--color-panel` | local: `--base-button-height` |
| Primer | `base.color.neutral.0…13` | `fgColor`, `bgColor`, `borderColor`, `control` | 27 files: `button.primary.bgColor.hover` |
| shadcn | Tailwind's palette | `--background`, `--primary`, `--ring` … | few: `--sidebar-*` |
| Pico | Sass only: `$slate-600` | `--pico-primary`, `--pico-muted-color` | many: `--pico-form-element-*` |
| daisyUI | none | 20 colors, 3 radii, 2 sizes, `--border`, `--depth` | local: `--btn-bg`, `--btn-fg` |
| Web Awesome | `--wa-color-red-05…95` | `--wa-color-brand-fill-loud` … | `--wa-form-control-*`, `--wa-tooltip-*` |
| Carbon | `@carbon/colors` | `layer-01`, `text-primary` | `button-*`, `tag-*`, `notification-*` |
| Material | `md-ref-palette` | `md-sys-color`, `md-sys-shape` | `md-comp-*`, a file per component |
| boxykit | none | all of `tokens.css` | 7 local properties in 3 files |

The small kits skip primitives: daisyUI's theme is 28 declarations of literal `oklch()` values
(`src/themes/light.css`), shadcn's about 40. A primitive tier pays when many themes share a palette (Primer builds
14 from `base/color`, Carbon 4). With three colors, a `--boxy-yellow-500` tier would be ceremony.

Component properties pay off when a variant sets *inputs* and states are computed once. daisyUI
(`src/components/button.css`):

```css
.btn { --btn-bg: var(--btn-color, var(--color-base-200)); --btn-fg: var(--color-base-content);
  background-color: var(--btn-bg); color: var(--btn-fg); outline-color: var(--btn-color, …); }
.btn:hover { --btn-bg: color-mix(in oklab, var(--btn-color, var(--color-base-200)), #000 7%); }
.btn-outline { --btn-bg: #0000; --btn-border: var(--btn-color, var(--color-base-content)); }
```

Web Awesome does it one level up: `.wa-brand` maps nine `--wa-color-{fill,border,on}-{quiet,normal,loud}` to the
brand's, and components read only the unprefixed nine (`styles/component/variants.styles.ts`).

**For boxykit.** Semantic-only is right, and the component tier already exists in miniature
(`--boxy-alert-tone`, `--boxy-switch-*`, `--boxy-number-input-height`). Take daisyUI's pattern where there are
looks, Button and Tile/Tag:

```css
.boxy-button { --boxy-button-bg: var(--boxy-accent); --boxy-button-fg: var(--boxy-on-accent);
  background: var(--boxy-button-bg); color: var(--boxy-button-fg); }
.boxy-button-dark { --boxy-button-bg: var(--boxy-band-bg); --boxy-button-fg: var(--boxy-band-fg); }
```

One hover rule then serves every look (section 3) and an app has a supported way to make a fourth. Not worth it:
component tokens declared centrally, as Pico and Web Awesome do. Keep them on the block that reads them.

## 2. Naming

| Role | boxykit | shadcn | Primer | Web Awesome | Carbon |
|------|---------|--------|--------|-------------|--------|
| Page | `bg` | `background` | `bgColor-default` | `surface-default` | `background` |
| Text | `fg` | `foreground` | `fgColor-default` | `text-normal` | `text-primary` |
| Quiet text | `muted` | `muted-foreground` | `fgColor-muted` | `text-quiet` | `text-secondary` |
| Line | `line` | `border` | `borderColor-default` | `surface-border` | `border-subtle-01` |
| Brand fill | `accent` | `primary` | `bgColor-accent-emphasis` | `brand-fill-loud` | `background-brand` |
| Text on it | `on-accent` | `primary-foreground` | `fgColor-onEmphasis` | `brand-on-loud` | `text-on-color` |
| Tint | `info-soft` | `/10` alpha | `bgColor-accent-muted` | `brand-fill-quiet` | `highlight` |
| Inverse | `band-bg` | none | `bgColor-inverse` | class `.wa-invert` | `background-inverse` |
| Raised | none | `card`, `popover` | `overlay.bgColor` | `surface-raised` | `layer-01…03` |

Material says `surface` / `on-surface` / `primary-container` / `inverse-surface`; daisyUI `base-100` /
`base-content` / `primary-content`. Three grammars: Primer is property first, state last (`fgColor-danger`,
`control-bgColor-hover`); Web Awesome is group-role-loudness (`--wa-color-danger-fill-quiet`); shadcn, Material
and daisyUI are pairs of a fill and the text on it. Radix alone is numbered, the role implied by the step: 9
solid fill, 10 its hover, 11 text, 12 high-contrast text, `a3`/`a4` soft fill and its hover, 8 the focus outline
(`base-button.css`).

boxykit's names are the shortest and read well. Where they are uneven or will run out:

- A color and a composite look alike. `--boxy-line` is a color, `--boxy-line-height` is type, `--boxy-outline`
  is a `box-shadow`, `--boxy-border` a whole shorthand, `--boxy-ring` another shadow.
- `-soft` is 35% alpha on the accent and a 12% opaque mix on a tone.
- `--boxy-muted` is text. In shadcn `--muted` is a fill; people will try `background: var(--boxy-muted)`.
- State sits in the variant slot (`--boxy-band-hover`, `--boxy-accent-strong`), so there is no place for pressed
  or selected, or for the hover of anything else.
- Type sizes are named by use (small, heading, display, headline, hero); a size between small and base has no
  natural name. There is no name for a second surface or for text on a tone.

**For boxykit.** Keep the short names and write the grammar into CLAUDE.md: `--boxy-<role>` is a color,
`--boxy-on-<role>` the text on it, `--boxy-<role>-<variant>` (`-soft`, `-raised`) a version of it; state is never
part of a color name; everything else is `--boxy-<category>-<step>`; a composite says what it is. So
`--boxy-outline` → `--boxy-shadow-line`, and `--boxy-outline-strong` → `--boxy-shadow-line-strong`. Not worth
it: Primer's property-first names or numbered steps; both need a palette to number.

## 3. Color

**Construction.** Tailwind (`--color-red-500: oklch(63.7% 0.237 25.331)`), shadcn, daisyUI and Open Props
(`--color-7: oklch(58% .21 var(--color-hue, 0))`, one hue variable for a scale) author in OKLCH. Radix ships hex
plus `color(display-p3 …)` under `@media (color-gamut: p3)`; Web Awesome, Primer and Carbon ship hex. Derived
colors are `color-mix(in oklab, …)` wherever they exist (daisyUI in 31 files, Radix 9, Web Awesome 7). Relative
color syntax appears once, in Web Awesome.

**Surfaces.** Carbon's layering is the idea to know: `layer-01/02/03` alternate (white theme: gray-10, white,
gray-10; g100: gray-90, 80, 70) and a `.cds--layer-two` wrapper re-points the contextual `--cds-layer`,
`--cds-layer-hover`, `--cds-field`, `--cds-border-subtle` at the next set (`styles/scss/_layer.scss`), so a
component never knows its depth. Material has five `surface-container-*` levels, lighter as they rise in dark.
Web Awesome has `surface-lowered`, `-default`, `-raised`. shadcn's `card` and `popover` equal the page in light
and are a step lighter in dark (`oklch(0.205 0 0)` over `0.145`).

**States.** Three ways:

- A color per state: Primer `control.bgColor.{rest,hover,active,disabled,selected}`; Carbon `layer-hover-01`,
  `layer-selected-hover-01`; Pico `--pico-primary-hover-background`.
- The next step: Radix solid is `--accent-9`, its hover `--accent-10`.
- A layer over whatever is there. Material: `hover-state-layer-opacity: 0.08`, focus and pressed `0.12`, dragged
  `0.16` (`_md-sys-state.scss`). daisyUI mixes `#000 7%` into the fill on hover. Web Awesome stores the tail of
  a `color-mix()` as a token:

  ```css
  --wa-color-mix-hover: oklch(from currentColor calc(1 - l) c h) 10%;   /* 20% in dark */
  color: color-mix(in oklab, var(--wa-color-text-link), var(--wa-color-mix-hover));
  ```

**Tones.** Web Awesome: nine roles each for brand, success, warning, danger, neutral. Primer: `fgColor-X`,
`bgColor-X-muted`, `bgColor-X-emphasis` and two border colors. daisyUI: `--color-info` and
`--color-info-content`. Carbon: `support-error` and `support-error-inverse` for an inverse surface.

**Contrast and access.** Primer lists its promises as data and tests every theme
(`scripts/colorContrast.config.ts`); daisyUI rates eleven pairs over 35 themes (`functions/contrast.test.js`):

```ts
['contrast.text', 'fgColor-muted', 'bgColor-default'],     // 4.5; 7 in the high-contrast themes
['contrast.text', 'control-fgColor-rest', 'control-bgColor-hover'],
```

Primer ships high-contrast and colorblind themes; Carbon makes focus outlines dotted under
`@media (prefers-contrast)`; daisyUI has `forced-colors` rules in 26 files. Chart colors: Primer, shadcn.

**For boxykit.** Today: one surface, tones whose `-soft` is unused, `--boxy-on-accent`, and state spelled four
ways (`--boxy-accent-strong`, `--boxy-band-hover`, `--boxy-accent-soft`, an inline 6% mix). Proposal:

```css
:root, [data-boxy-theme] {
  /* Under the pointer, pressed: the element's own text color laid over its fill. */
  --boxy-hover: color-mix(in oklab, currentcolor 6%, transparent);
  --boxy-pressed: color-mix(in oklab, currentcolor 12%, transparent);
  /* A box that floats (Dropdown, Modal); one that is set in (the muted Input). */
  --boxy-bg-raised: light-dark(#fff, #171717);
  --boxy-bg-sunken: color-mix(in oklab, var(--boxy-fg) 5%, var(--boxy-bg));
}
.boxy-button:where(:hover:not(:disabled)) { background-image: linear-gradient(var(--boxy-hover) 0 0); }
```

`currentcolor` in an unregistered custom property resolves where the property is used, so one token is a dark
veil on yellow and a light one on the black band. That retires `--boxy-accent-strong` and `--boxy-band-hover` and
leaves `--boxy-accent-soft` to mean "chosen". `--boxy-bg-raised` answers the invisible dark shadows of item 17
the way shadcn and Material do: in dark, what floats is lighter. Also switch the mixes to `in oklab`; yellow into
black through sRGB goes olive.

The contrast test, with what it finds today:

| Pair | Light | Dark |
|------|-------|------|
| `muted` on `bg` | 4.74 | 5.89 |
| `muted` on a row hovered with `accent-soft` | 4.28 | **2.19** |
| Alert title (`--boxy-alert-ink`) on the band: info, success, warning, danger | 6.5, 7.8, 7.7, 7.4 | 5.5, **4.0**, **3.8**, 5.9 |
| A tone as text on its own `-soft`: info, success, warning, danger | 5.6, **4.3**, **4.3**, **4.1** | 6.7, 9.4, 9.7, 6.3 |
| `band-muted` on `band-bg` | 6.25 | 4.74 |

The dark column's failures are not in item 10. A neutral hover fixes the dark row (5.2), but in light any veil
lowers `muted` (4.15 at 6%) unless it darkens to `#6b6b6b` as item 10 proposes (4.66).

High contrast is four lines, because these mixes are the same in both schemes:

```css
@media (prefers-contrast: more) {
  :root, [data-boxy-theme] { --boxy-line: var(--boxy-fg);
    --boxy-muted: color-mix(in oklab, var(--boxy-fg) 75%, var(--boxy-bg)); }
}
```

Not worth it: tone triples or nine-role sets (tones are a dot and a word here; delete the three unused `-soft`
or use them in the light Alert), P3 values, chart colors, colorblind themes.

## 4. Dark mode and theme switching

| System | Switch | Follows the system | Nested | Dark values in the source |
|--------|--------|--------------------|--------|---------------------------|
| boxykit | `[data-boxy-theme]` | yes, unless `light` is set | yes | twice |
| Pico | `[data-theme]` | yes: `:root:not([data-theme])` | yes | once: a Sass mixin included twice |
| daisyUI | `[data-theme]`, or `:has(input.theme-controller:checked)` | yes | yes | once: the plugin adds the media block |
| Primer | `[data-color-mode][data-dark-theme]` | with `data-color-mode="auto"` | yes | once: JSON, two selectors emitted |
| shadcn | `.dark` | no, JS sets the class | no | once |
| Radix | `.dark`, `.light` | no, JS | yes: `.dark :where(.radix-themes:not(.light))` | once |
| Web Awesome | `.wa-dark`, `.wa-light`, `.wa-invert` | no, JS | yes | once |
| Carbon | `.cds--g100`, zones | no | yes | once per theme |
| Open Props | media query; a separate `.switch.css` | yes | no | once per file |

Two findings. **No theme file read here uses `light-dark()`.** And every kit that follows the system *and* takes
an attribute ships the dark palette twice in its CSS; a build step makes the copy. boxykit's duplicate is normal
output; what is unusual is that it is also the source. Web Awesome's `.wa-invert`, a class that flips a subtree
to the other scheme, is boxykit's band done as a theme; the five `--boxy-band-*` tokens are less machinery.

**For boxykit.** `light-dark()` needs Chrome 123, Firefox 120, Safari 17.5; the floor is 111, 121, 16.4. Tried
with the repo's lightningcss 1.33.0: with the current targets alone it leaves `light-dark()` as written; with
`include: Features.LightDark` it emits a fallback keyed on `color-scheme`:

```css
/* source */
:root { color-scheme: light dark; }
[data-boxy-theme="light"] { color-scheme: light; }
[data-boxy-theme="dark"] { color-scheme: dark; }
:root, [data-boxy-theme] { --boxy-bg: light-dark(#fff, #0a0a0a); /* … sixteen more, once */ }

/* built */
:root { --lightningcss-light: initial; --lightningcss-dark: ; color-scheme: light dark; }
@media (prefers-color-scheme: dark) { :root { --lightningcss-light: ; --lightningcss-dark: initial; } }
[data-boxy-theme=dark] { --lightningcss-light: ; --lightningcss-dark: initial; color-scheme: dark; }
:root, [data-boxy-theme] { --boxy-bg: var(--lightningcss-light, #fff) var(--lightningcss-dark, #0a0a0a); }
```

The palette has to sit on `:root, [data-boxy-theme]`, not `:root` alone, so the lowered `var()`s resolve again
inside a nested theme; the kit already does that for its mixes. Three 17-line lists become one, and an app's own
`light-dark()` follows the kit's attribute for free. Cost: one option in `scripts/build-css.js`, and un-built
`src/css` stops working below Safari 17.5 (the package ships `dist`). Look at the built file in Safari 16.4 and
at a light-in-dark example before trusting it. Not worth it: theme classes, a JS provider, a third scheme.

## 5. Typography

| System | Steps | Sizes in px |
|--------|-------|-------------|
| boxykit | 7 | 10, 12, 18, 27, 40.5, 60.75, 91.1 |
| Radix | 9 | 12, 14, 16, 18, 20, 24, 28, 35, 60 |
| Tailwind | 13 | 12, 14, 16, 18, 20, 24, 30, 36, 48, 60, 72, 96, 128 |
| Web Awesome | 11 | 10, 11, 12, 14, 16, 20, 25, 32, 41, 52, 66 |
| Primer | 6 | 12, 14, 16, 20, 32, 40 |
| Open Props | 10 | 8, 12, 16, 17.6, 20, 24, 32, 40, 48, 56 |
| Carbon | formula | 12, 14, 16, 18, 20, 24, 28, 32, 36 … |

Only boxykit and Web Awesome compute the scale. Web Awesome uses 1.125 below the base and 1.125² above, and
rounds: `--wa-font-size-l: round(calc(var(--wa-font-size-m) * 1.125 * 1.125), 1px)`. Every other system has 14
and 16; that is the evidence for style-suggestions item 3.

Line height as a length: Radix (`--line-height-2: calc(20px * var(--scaling))`) and Material
(`body-large-line-height: 1.5rem`), like boxykit. Tailwind stores a ratio computed from the length it wants and
pairs it to the size by name (`--text-sm--line-height: calc(1.25 / 0.875)`). Primer, Open Props and Web Awesome
use bare ratios. Roles: Primer bundles size, line height and weight and emits a `font` shorthand
(`text.body.shorthand.medium`, `text.caption`, `text.codeBlock`); Material has fifteen roles of five sub-tokens;
Radix pairs by index and tightens tracking as size grows (`0.0025em` at 12px to `-0.025em` at 60px).

Also: Web Awesome's font stack is boxykit's, `ui-sans-serif, system-ui, sans-serif`. Radix declares local faces
with metric overrides so Segoe UI sits like San Francisco (`font-family: 'Segoe UI (Custom)'; size-adjust: 103%;
ascent-override: 105%; src: local('Segoe UI')`), which bears on style-suggestions item 9 without shipping a
font. Measure: Open Props `--size-content-1…3: 20ch, 45ch, 60ch`. Fluid type: Open Props `clamp(1.5rem, 6vw,
2.5rem)`; Pico raises the root size per breakpoint, 106.25% at 576px to 131.25% at 1536px.

**For boxykit.** Lengths on the spacing grid, line heights named after their sizes and three tracking tokens are
a real system, in good company. Three things:

1. The top three sizes are fractions of a pixel, and the knobs do not move the line heights. `round()` does both:

   ```css
   --boxy-font-size-display: round(calc(var(--boxy-font-size-heading) * var(--boxy-font-scale)), 1px);
   --boxy-line-height-display: round(calc(var(--boxy-font-size-display) * 0.9), var(--boxy-space));
   ```

   With 0.9 this gives today's 36, 56 and 84px for display, headline and hero. `round()` needs Chrome 125,
   Firefox 118, Safari 15.4, above the Chrome floor, and lightningcss cannot fold it when the arguments are
   variables. So: when the floor moves. Until then, say in the comment that a new scale needs new line heights.
2. Hero is 91px at every width. `clamp()` sizes would leave the grid of lengths; stepping the tokens down under
   `@media (width < 40rem)` (hero takes headline's size and line height) keeps it.
3. `--boxy-measure: 60ch` if a prose block is ever added, not before.

Not worth it: `font` shorthand roles, tracking per size, more weights, `tabular-nums` as a token.

## 6. Space and size

| System | Spacing steps in px |
|--------|---------------------|
| boxykit | 4, 8, 12, 16, 24, 32, 48, 96, and any `calc(var(--boxy-space) * n)` |
| Tailwind | `--spacing: 0.25rem`; every multiple is computed |
| Radix | 4, 8, 12, 16, 24, 32, 40, 48, 64 |
| Primer | base 2…128; functional `space.xxs…xl`: 2, 4, 8, 12, 16, 24 |
| Web Awesome | 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80 |
| Carbon | 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 160 |
| Open Props | 4, 8, 16, 20, 24, 28, 32, 48, 64, 80, 120, 160, 240, 320, 480 |

Everyone agrees on 4, 8, 12, 16, 24, 32, 48. boxykit lacks only 64, and nothing in it asks for 64.

Control heights: boxykit 44, 36, 28. Radix 24, 32, 40, 48 (`--base-button-height: var(--space-5…8)`). daisyUI 24
to 56 from one token (`--size: calc(var(--size-field, 0.25rem) * 10)`; 6, 8, 12, 14 for the other sizes). Carbon
24, 32, 40, 48, 64, 80. Primer 24, 28, 32, 40, 48, each with its own padding, gap and line height. Density
knobs: Radix's `--scaling` (0.9 to 1.1) multiplies every space, size, radius and line height; daisyUI has
`--size-field` and `--size-selector`; Web Awesome `--wa-space-scale`, `--wa-font-size-scale` and two more.

Touch: Primer's CSS build wraps `size-coarse.json5` in `@media (pointer: coarse)` (`src/platforms/css.ts`), so
`control.minTarget.auto` is 16px for a mouse and 44px for a finger, and the gap between stacked controls grows
from 8 to 12–16px. Breakpoints: boxykit's 40, 48, 64rem are Tailwind's `--breakpoint-sm/md/lg` exactly. Radix
520, 768, 1024, 1280, 1640; Primer 320, 544, 768, 1012, 1280, 1400; Pico 576, 768, 1024, 1280, 1536. Open Props
and Radix name them with `@custom-media`, a build-time feature. Containers: Tailwind `--container-3xs…7xl`,
Carbon `container-01…05`. Icons: Carbon 16 and 20px; boxykit's `calc(1em * 4 / 3)` follows the text, which is
better.

**For boxykit.** `--boxy-space` is already a density knob: spacing, line heights, control heights and radius all
derive from it, like Radix's `--scaling` minus type. The comment should say so. For touch (item 15), move the
tokens, not the components:

```css
@media (pointer: coarse) {
  :root { --boxy-control-small: var(--boxy-touch-target); --boxy-control-tiny: var(--boxy-control-small); }
}
```

Buttons default to `--boxy-control-small`, so one rule covers every control, and Choice rows and Dropdown options
join by taking `min-height: var(--boxy-control-tiny)`. The three one-off widths (40, 64, 72 spaces) belong on
their blocks as `--boxy-field-min`, `--boxy-dropdown-max-height`, `--boxy-toast-width`, like item 3's
`--boxy-modal-width`; they are not a scale. Not worth it: semantic spacing names (gap, inset, gutter; only
Primer's `controlStack` has one), container tokens, `@custom-media` for four width queries.

## 7. Shape and depth

**Radius**, four "one knob" designs:

```css
--radius-3: calc(6px * var(--scaling) * var(--radius-factor));        /* Radix: factor 0, 0.75, 1, 1.5 */
border-radius: max(var(--radius-2), var(--radius-full));               /* Radix: a pill when 'full' is on */
--radius-sm: calc(var(--radius) * 0.6); --radius-xl: calc(var(--radius) * 1.4);     /* shadcn: one --radius */
--radius-selector: 0.5rem; --radius-field: 0.25rem; --radius-box: 0.5rem;            /* daisyUI: by kind */
```

Web Awesome multiplies three steps by `--wa-border-radius-scale`. boxykit is shadcn's design (`--boxy-radius`
with small and large derived) plus one kind token, `--boxy-radius-button`.

**Line widths** are tokens everywhere: daisyUI `--border: 1px`, Web Awesome `--wa-border-width-s/m/l`, Primer
`borderWidth.thin/thick/thicker` and `boxShadow.thin: inset 0 0 0 1px`, Pico `--pico-border-width` and
`--pico-outline-width`, Open Props `--border-size-1…5`.

**Shadows in dark.** Open Props overrides color and strength (`--shadow-strength: 1%` in light, `25%` in dark).
Web Awesome has one `--wa-color-shadow` per scheme, about 12% of near-black in light and 72% in dark. Radix and
Primer start every floating shadow with a 1px ring (`0 0 0 1px var(--gray-a3), 0 8px 40px var(--black-a1), …`).
Material's dark answer is a lighter surface. Tailwind's are fixed black at 5–25%.

**Focus**: color, width and offset as tokens, drawn with `outline`:

```css
--wa-focus-ring: solid 0.1875rem var(--wa-color-focus); --wa-focus-ring-offset: 0.0625rem;   /* Web Awesome */
outline: 2px solid var(--focus-8); outline-offset: 2px;                                       /* Radix */
```

Primer: `focus.outline-width` 2px, `-offset` -2px, `-color` the accent border. Material: 3px, 2px outward, in
`secondary`. Carbon has two colors, `focus` and `focus-inset` (blue-60 and white; in g100 white and gray-100),
the same two-tone idea item 1 proposes. shadcn is the exception, a 3px `box-shadow` at 50% of `--ring`.

**Disabled and backdrop.** Disabled by opacity: shadcn and Pico, 0.5. By color: Radix (`--gray-a8` on
`--gray-a3`), Primer, Carbon. Backdrop: Radix `black-a6` in light, `black-a8` in dark; Web Awesome 50% and 60%.

**For boxykit.**

```css
--boxy-radius-control: 0;             /* was --boxy-radius-button: Button, Input, Select, Textarea, Dropdown */
--boxy-line-width: 1px;               /* every hairline, and the calc(… - 1px) in textarea.css and choice.css */
--boxy-shadow-line: inset 0 0 0 var(--boxy-line-width) var(--boxy-line);      /* was --boxy-outline */
--boxy-focus-color: var(--boxy-fg);   /* 21:1 on white, 19.8:1 on the dark page */
--boxy-focus-width: 2px;
--boxy-focus-offset: 2px;             /* bands (Nav, list links, Choice rows): calc(-1 * var(--boxy-focus-width)) */
```

with `outline: var(--boxy-focus-width) solid var(--boxy-focus-color); outline-offset: var(--boxy-focus-offset)`
in place of the twelve `box-shadow: var(--boxy-ring)`. An outline needs no inset variant, shows in forced colors
(part of item 9), and does not compete with a component's own `box-shadow`. If yellow should stay in the ring,
it is the second tone: `box-shadow: 0 0 0 calc(var(--boxy-focus-offset) + var(--boxy-focus-width))
var(--boxy-accent)`. A line-width token makes a 2px theme a one-line override, which suits a kit with this name.

Shadows: drop them (style-suggestions item 8), or fold the line in as Radix and Primer do and give the color per
scheme: `--boxy-shadow: 0 0 0 1px var(--boxy-line), 0 8px 24px var(--boxy-shadow-color)` with
`--boxy-shadow-color: light-dark(rgb(0 0 0 / 8%), rgb(0 0 0 / 60%))`. Make `--boxy-backdrop` darker in dark
(60%); 40% black over `#0a0a0a` is almost nothing. `--boxy-opacity-disabled` is fine. Not worth it: a radius
factor on top of `--boxy-radius`, elevation levels, a width scale.

## 8. Motion

| System | Durations in ms | Easings |
|--------|-----------------|---------|
| boxykit | 100, 150, 300 | one: `cubic-bezier(0.2, 0, 0, 1)` |
| Web Awesome | `fast` 75, `normal` 150, `slow` 300 | `ease` |
| Primer | `micro` 100, `short` 200, `medium` 300, `long` 500 | `hover`, `enter`, `exit`, `move`, `linear` |
| Carbon | `fast` 70, 110; `moderate` 150, 240; `slow` 400, 700 | `standard`, `entrance`, `exit` × productive, expressive |
| Material | 16 steps, 50 to 1000 | `standard`, `emphasized` × plain, `accelerate`, `decelerate` |
| Open Props | 80, 120, 180, 260, 320, 420 | `--ease-1…5`, in, out, elastic; springs as `linear()` |
| Tailwind | `--default-transition-duration: 150ms` | `--ease-in`, `-out`, `-in-out` |
| Pico | `--pico-transition: 0.2s ease-in-out` | in the same token |

Primer bundles duration and easing for the `transition` shorthand (`motion.transition.hover`, `.enter`, `.exit`).
Carbon's JSON carries the use of each step in `$description` ("Micro-interactions such as button and toggle").

Reduced motion: nobody does it in the tokens. Pico overrides everything with `!important`
(`*:not([aria-busy="true"]) { animation-duration: 1ms !important; transition-duration: 0s !important; }`), Open
Props offers `@custom-media --motionOK`, Carbon and Web Awesome have queries per component.

**For boxykit.** Three durations and one curve match the small kits. And boxykit can do what the others cannot,
because lint already forces durations through tokens:

```css
@media (prefers-reduced-motion: reduce) {
  :root { --boxy-duration-fast: 0s; --boxy-duration: 0s; --boxy-duration-slow: 0s; }
}
```

That is item 8 without a `[class^="boxy-"]` selector, and the Spinner's literal `0.8s` is untouched, as wanted.
Check that the Modal, Toast and table-row keyframes take their time from a token; stylelint does not look inside
`animation`. Then settle the easing question from the audit: add
`--boxy-transition: var(--boxy-duration) var(--boxy-ease)` and write `transition: background
var(--boxy-transition)`, or drop `--boxy-ease` and accept `ease`. Not worth it: enter and exit curves (one
decelerating curve is right for both at 150ms), `linear()` springs, a duration ladder.

## 9. Layers

| System | Scale |
|--------|-------|
| boxykit | `raised` 1, `dropdown` 10, `toast` 20, `modal` 30 |
| Primer | `sticky` 100, `dropdown` 200, `overlay` 300, `modal` 400, `popover` 500, `skipLink` 600; `behind` -1 |
| Carbon | Sass map: `floating`, `overlay` 6000; `modal` 9000; `dropdown` 9100 |
| Open Props | `--layer-1…5`, `--layer-important: 2147483647` |
| shadcn | no tokens: `z-50` on every overlay, portal order decides |
| Radix Themes | no tokens: portals and DOM order; `z-index: 0` or `-1` inside components only |

The kits built on portals have no scale. Carbon's comment explains its odd order: a dropdown inside a modal must
win. No z-index tokens were found in the Pico, daisyUI, Tailwind or Web Awesome theme files either.

**For boxykit.** `--boxy-z-modal` is unused because `<dialog>` is in the top layer; delete it. When the Dropdown
moves to `popover` (item 11), `--boxy-z-dropdown` goes too. Toasts are the catch: a fixed toast is *under* a
modal's backdrop whatever its z-index, because the top layer beats all of them; only a toast region that is
itself in the top layer (`popover="manual"`) fixes that. After both, what is left is `--boxy-z-raised` for
stacking inside a component, and `--boxy-z-sticky` if the Nav ever sticks.

## 10. Delivery and tooling

**Source.** Plain CSS: Radix Themes, daisyUI, Web Awesome, shadcn and Tailwind (`@theme`), Open Props (CSS plus
a JS object per file). Sass: Pico. JSON through Style Dictionary: Primer (`.json5` with `org.primer.figma`,
`org.primer.overrides` for per-theme values, `org.primer.llm` usage rules) and Carbon, whose
`packages/*/tokens/*.tokens.json` now declare `"$schema": "https://www.designtokens.org/schemas/2025.10/
format.json"` with a `themes.resolver.json` listing the files of each theme. Both emit CSS, Sass, JS and types;
Primer also Figma JSON, a flat JSON for stylelint, and a Markdown guide for LLMs. The JSON users are
the ones with native platforms or a Figma library to feed.

**DTCG.** The Format module 2025.10 is a "Final Community Group Report" of 28 October 2025, announced as the
first stable version; in its own words it "is not a W3C Standard nor is it on the W3C Standards Track". Color and
Resolver modules sit beside it; the repo's `main` is a preview draft of the next. Values are structured
(`{ "value": 70, "unit": "ms" }`, béziers as arrays, shadows as objects), there is `$deprecated`, and the resolver
treats themes as modifiers. For a CSS-only kit with 90 tokens and no Figma library it buys nothing: `tokens.css`
would become build output and its comments, which are the documentation, JSON strings. Revisit if a second
platform appears.

**`@property`** is used for internals that animate (daisyUI's `--radialprogress`, Tailwind's `--tw-*`), never for
theme tokens. It needs Firefox 128, above the floor. Worth it only if the ProgressRing should animate.

**Lint.** Radix's stylelint enforces a class prefix and caps specificity at 0,1,1; no small kit lints token
*values*, so boxykit is ahead. To close the gaps in the audit: add `line-height`, `letter-spacing`, `opacity`,
`gap` and `outline-color` to `scale-unlimited/declaration-strict-value`. For spacing and for shorthands the
plugin is the wrong tool; a test that greps `src/css/components` for literal lengths and times against an
allow-list (the audit's pattern matches 26 lines today) is simpler.

**Tests on the tokens.** Carbon: `public-api-test.js` (a snapshot of exported names), `theme-parity-test.js`
(every theme defines the same tokens), `token-conformance-test.js`. Primer: `scripts/checkRemovedTokens.ts` fails
CI when a token disappears without an entry in `src/tokens/removed.json`, and `fallback/color-fallbacks.json`
maps new names to old (`"--topicTag-borderColor": "var(--color-topic-tag-border)"`) so both work during a
migration. Tailwind keeps a block in `theme.css` under `/* Deprecated */`.

**For boxykit.** Keep CSS as the source. One test file beside `test/package.test.ts`:

1. Names: the `--boxy-*` defined in `tokens.css` match a committed snapshot, so a rename or removal shows in the
   diff and has to reach the CHANGELOG.
2. Use: every `var(--boxy-*)` in `src/css` is defined (item 16.3), and every token is used or is on a short
   "for apps" list. Ten names are waiting for that decision.
3. Contrast: the pairs of section 3 in both schemes, 4.5 for text and 3 for focus and lines you act on.
4. Schemes: until `light-dark()` lands, the two dark blocks are equal (item 17).

On a rename, read the old name for one version, Primer's fallback done by hand:

```css
:root { --boxy-radius-control: var(--boxy-radius-button, 0); }    /* 0.5; the old name goes in 0.6 */
```

And a "Tokens" section on the docs page, generated from `tokens.css` (name, value, the comment above it, a swatch
for a color) by a script like `render-examples.tsx`; the comments are already written. Not worth it: Style
Dictionary, DTCG JSON, a JS export of values, Figma sync, LLM metadata.
