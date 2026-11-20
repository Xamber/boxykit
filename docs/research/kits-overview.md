# What other kits do: overview

Written on 2026-11-13 against boxykit 0.4.0 (commit `24ef57e`). A summary of four documents written the same day,
each from the source of popular kits (shallow clones, read only, nothing installed or run):

| Document | Question | Kits read |
|----------|----------|-----------|
| [kits-css-architecture.md](kits-css-architecture.md) | How is the CSS organised? | Pico, daisyUI, Bulma, Primer, Web Awesome, Basecoat, Oat |
| [kits-react-components.md](kits-react-components.md) | How are React components shaped? | shadcn/ui, Base UI, Radix Themes, React Aria, Mantine, Ark UI, Sonner |
| [kits-tokens.md](kits-tokens.md) | How are tokens and themes built? | Open Props, Radix, Primer Primitives, Tailwind 4, shadcn, Pico, daisyUI, Web Awesome, Carbon, Material |
| [kits-component-inventory.md](kits-component-inventory.md) | Which components exist where? | thirteen kits, in one matrix |

Versions and commits are at the top of each document. Nothing in any of them was rendered in a browser, and most
browser version numbers are from memory; the inventory's come from the `web-features` dataset. Claims marked
"checked" below were confirmed against boxykit's code while writing this overview; the rest are as the documents
state them.

## Where boxykit already stands well

- State on native and ARIA attributes, more consistently than any kit read except Pico.
- Cascade layers, so an app's own CSS wins with no `!important`; 41.6 kB minified against Pico's 83 kB.
- Native `<dialog>`: `modal.tsx` is 64 lines where the React kits spend 700 to 1,400 on a Dialog. None of them
  uses `showModal()`, `popover` or anchor positioning yet. The advice is to stay native.
- One spacing unit, line heights as lengths, control heights from the touch target, token use enforced by lint.
- The CSS and React parity test, which no kit read has.
- Components the others lack or do more simply: Tiles, LabelTile, Board, NumberInput with its slider.

## Bugs found on the way

1. **Layer order is only in `index.css`** (checked). `dist/css/components/*.css` and `reset.css` carry no order,
   so a component imported before the reset is overridden by it. Fix: the `@layer` order line in every file.
2. **A caller's handler replaces the kit's** (checked). `dropdown.tsx` spreads `...props` after its own `onClick`
   and `onKeyDown`; passing either stops the Dropdown opening. `number-input.tsx` already merges correctly.
3. **A disabled Dropdown still submits** (checked): its hidden input never gets `disabled`. It also has no `form`
   prop and does not reset with the form.
4. **Links and lists have no way back** (checked): the reset removes underlines and markers, and no class
   restores them. There is no visually-hidden class either.
5. **Contrast failures beyond the known ones** (computed by script): dark Alert titles for success and warning
   (4.0, 3.8), muted text on a hovered row in dark (2.19), tone text on its own soft fill in light (4.1 to 4.3).
6. **Ten of ninety tokens are used nowhere** (five spot-checked), among them three `-soft` tones, `--boxy-z-modal`,
   `--boxy-shadow-small`, `--boxy-radius-large`. Most transitions leave out `--boxy-ease`; `1px` is literal 20
   times.

## Ideas worth taking, in order

**Small, and each closes a known item**

1. Dark palette written once with `light-dark()`, lowered by lightningcss (`include: Features.LightDark`), so the
   browser floor stays. Closes item 17 of next-things-to-improve.
2. Zero the three duration tokens under `prefers-reduced-motion`. Closes item 8.
3. Focus as `outline` with color, width and offset tokens instead of a `box-shadow` ring. Survives forced colors
   (item 9). The one-line stopgap is `outline: solid 1px transparent` beside the existing ring.
4. `html:has(dialog:modal) { overflow: hidden }` to lock the page under a Modal. Half of item 3.
5. A contrast test over named token pairs, as Primer and daisyUI have.

**Medium**

6. Field with a hint, an error and a required mark: `useId()` and a function child that receives
   `{ id, aria-describedby, aria-invalid }`, so it stays a server component; the error shown from CSS with
   `:has([aria-invalid="true"])`. Item 12, and first on the inventory's list.
7. One wrapper for anything inside a field (prefix, suffix, icon, unit), in place of the two there are now.
8. ToggleGroup on real radio inputs, so the browser does the keyboard. Item 4.
9. Toasts as a small store outside React (`createToasts()`, about 80 lines). Item 18.
10. Hover and pressed as a percentage mixed over what is there, replacing `--boxy-accent-strong`,
    `--boxy-band-hover` and two inline mixes.
11. Sizes and looks as component-scoped custom properties in Button, Input and Select, as Alert and Switch
    already do.
12. A conformance test over every export: class, rest props, ref, and "both handlers run".

**New components**, ranked by how many app screens they cover (about 600 lines of CSS and one client component
in total):

1. Link, Divider, Kbd, Code, visually hidden, skip link
2. Button: icon-only, full width, quiet and danger looks, a group
3. Tabs (12 of 13 kits)
4. Popover on the `popover` attribute, then a Menu of actions on it (12 of 13)
5. Details and a group on `<details name>` (11 of 13)
6. Progress bar on `<progress>`, Skeleton
7. Table: caption, sortable heads, scroll wrapper, empty row; Pagination
8. Modal: sizes, a side (drawer) variant; Box with head and foot
9. Tag and Toast tones, a two-line list row

**Say no on purpose:** date picker, combobox with remote data, multi-select, command palette, tree, carousel,
charts, an icon set, a 12-column grid, DTCG JSON tokens, a theme builder, a Figma kit, a CLI. Write a theming guide
and an `llms.txt` instead.

## One decision to make first

The native components above need a higher browser floor than the build targets state: `popover` needs Safari 17,
`<details name>` 17.2, `@starting-style` 17.5, against today's 16.4 in `scripts/build-css.js`. Either raise the
floor to Safari 17.5 and say so in the README, or keep 16.4 and leave out Popover, Menu and the Details group.
Everything under "Small" and "Medium" works on the current floor.

## Where the documents disagree or overlap

- Focus ring: the CSS document gives the transparent-outline patch, the tokens document a move to outline tokens.
  They are the stopgap and the fix for the same problem (item 3 above).
- Field, Toast, ToggleGroup and the input wrapper each appear in two or three documents, from the CSS, React and
  inventory sides. The sketches agree.
