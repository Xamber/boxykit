# What other kits do in their React layer

Written on 2026-11-13 against boxykit 0.4.0 (commit `24ef57e`). It compares `packages/boxykit/src/react` with the
source of popular kits, question by question, and says what is worth taking. CSS architecture, tokens and the list
of missing components are in sibling documents; this one is about component structure and API. Known problems
from [next-things-to-improve.md](next-things-to-improve.md) are not repeated; where a kit solves one, the item's
number is given.

What was read (shallow clones, source only, nothing installed or run):

| Kit | Version, commit | Where |
|-----|-----------------|-------|
| shadcn/ui | CLI 4.23.0, `dd41d19` (2026-11-11) | `apps/v4/registry/bases/{base,radix,aria}/ui`, `registry/styles` |
| Base UI | `@base-ui/react` 1.9.0, `fb9fbbf` | `packages/react/src`, `packages/utils/src` |
| Radix Themes | 3.3.0, `1faff10` | `packages/radix-ui-themes/src` |
| Radix Primitives | `eb3a2b7` (dialog 1.3.1) | `packages/react/*/src`, for sizes and the shared hooks |
| React Aria Components | 1.22.1, `1bff7d0` | `packages/react-aria-components`, parts of `react-aria`, `react-stately` |
| Mantine | 9.8.0, `17172b2` | `packages/@mantine/{core,hooks,notifications}/src`, `scripts/build/rollup` |
| Ark UI | 5.40.0, `d6f517a` (Zag 1.47.0) | `packages/react/src` |
| Sonner | 2.0.8, `8e4662b` | `src` |

Not verified: nothing was rendered, so claims about server components come from the code and the comments in it,
not from a build. Browser support numbers for newer platform features (`closedby`, invoker commands, anchor
positioning) are from memory and marked. The docs sites of Radix Themes and Mantine are not in the repos read, and
Mantine's shared test package was outside the sparse checkout. Park UI, HeroUI, Chakra, Primer and Geist were not
read. Line counts are non-test source lines of a component's own folder; shared code is counted separately.

## The short version

1. **Nobody else is on native elements, and boxykit should stay there.** A search of every kit above finds no
   `showModal()`, no `popover` attribute and no CSS anchor positioning. Their Dialog is 700 to 1,400 lines plus a
   focus trap, a scroll lock and a dismiss layer; boxykit's `modal.tsx` is 64. The gaps that leaves are small and
   listed in section 5.
2. **Merge the caller's handlers instead of letting the spread replace the kit's.** `{...props}` last means an
   `onClick` passed to `Dropdown` replaces the one that opens it. Base UI's whole prop model is built to avoid
   this. Section 1.
3. **A `Field` that wires ids without context or cloning:** `useId()` in `Field`, a function child that receives
   `{ id, aria-describedby, aria-invalid }`. It stays a server component. Section 4.
4. **Toasts as a store outside React**, not a hook: Sonner, Base UI and React Aria all do this so `toast()` can be
   called from anywhere. About 80 lines. Section 5.
5. **ToggleGroup on real radio inputs.** Mantine's SegmentedControl does it; arrows, one tab stop, RTL and form
   submission come from the browser. Section 5.
6. **A pending button that stays focusable** (`aria-disabled`, not `disabled`), as React Aria and Base UI do.
   Section 4.
7. **A conformance test over every export** (class, rest props, ref, handlers), as Base UI's
   `describeConformance`. Section 9.
8. **Export the value lists** (`BUTTON_LOOKS as const`) and derive the unions from them, the cheap half of Radix
   Themes' prop definitions: the docs and tests can then enumerate every variant. Section 1.

Things boxykit already does as well or better: state on native and ARIA attributes, flat named exports,
`buttonClass()`, `ref` as a prop, `"use client"` on four files only, and the CSS and React parity test.

## 1. Props to classes

| Kit | Mechanism | A consumer's class |
|-----|-----------|--------------------|
| shadcn | `cva()` maps a variant to a semantic class; the look is in a CSS file per style | `cn(variants({ … }), className)`, the caller's last |
| Radix Themes | a prop definition object per component, read by `extractProps` | appended after the kit's |
| Base UI | none (unstyled); state becomes `data-*` | `className` is a string or `(state) => string` |
| React Aria Components | a default class `react-aria-Button`; state as `data-*` | replaces the default; string or function |
| Mantine | CSS modules, `data-variant`, `data-size`, sizes as inline CSS variables | `className` on the root, `classNames={{ label }}` for parts |

shadcn's current registry no longer keeps the look in the component. The component writes named classes and a
stylesheet per visual style defines them, which is boxykit's model reached from the other side:

```tsx
// shadcn  apps/v4/registry/bases/base/ui/button.tsx
variant: { default: "cn-button-variant-default", outline: "cn-button-variant-outline", … },
```

```css
/* shadcn  apps/v4/registry/styles/style-nova.css */
.cn-button-variant-default { @apply bg-primary text-primary-foreground hover:bg-primary/80; }
```

Radix Themes is the closest kit in shape. Each component has a `*.props.tsx` next to it:

```tsx
// radix-themes  src/components/_internal/base-button.props.ts
size: { type: 'enum', className: 'rt-r-size', values: sizes, default: '2', responsive: true },
variant: { type: 'enum', className: 'rt-variant', values: variants, default: 'solid' },
loading: { type: 'boolean', className: 'rt-loading', default: false },
```

`src/helpers/extract-props.ts` turns that into `rt-r-size-2 rt-variant-solid`, falls back to the default when the
value is not in the list, and removes the consumed props from what is spread. A responsive prop accepts
`{ initial: '1', md: '3' }` and yields `rt-r-size-1 md:rt-r-size-3`, so every responsive value needs a class per
breakpoint in the CSS (a PostCSS plugin of theirs generates them). The same objects are exported
(`buttonPropDefs`, the package's `./props` entry), so a props table can be drawn from them.

Base UI solves a problem boxykit has. Every part goes through `useRenderElement`, which merges rather than spreads:

```ts
// base-ui  packages/react/src/merge-props/mergeProps.ts (283 lines)
// Event handlers are merged and called in right-to-left order … className is concatenated … style is merged.
```

**For boxykit.** Today a variant is a template string with the default left out
(`size !== "small" && \`boxy-button-${size}\``, `button.tsx`), and the caller's class goes last through
`classNames()`. That is as simple as it gets and should stay. Three things are worth doing:

- *Handlers.* The rule "spread the rest last" lets a caller's handler replace the kit's. In `dropdown.tsx` the
  trigger sets `onClick` and `onKeyDown` and then spreads `props`, so `<Dropdown onClick={track} />` no longer
  opens. `number-input.tsx` already does it right for `onBlur` and `onKeyDown` (takes them out and calls both).
  Make that the rule: a handler the component uses itself is destructured and called after the kit's. No
  `mergeProps` helper is needed for the two or three places it happens; the conformance test in section 9 keeps
  it true.
- *Value lists.* `export const BUTTON_LOOKS = ["accent", "dark", "outline"] as const` and
  `type ButtonLook = (typeof BUTTON_LOOKS)[number]`. The docs can print the allowed values, and a test can check
  that every look and size has its class in the CSS without an example for each combination.
- *Where `className` lands.* It goes to the outer element in `Checkbox` and `NumberInput`, but to the inner
  `<input>` in `Input` even when an icon wraps it in `boxy-input-with-icon`. Mantine's rule
  (`Input/use-input-props.ts`) is one line: class and style to the root, everything else to the control. Adopt it
  and say it once in CLAUDE.md.

Not worth it: responsive prop objects (a class per breakpoint for every variant, for a kit with one responsive
component), `cva` (a dependency for what a template string does), class functions of state, and a `classNames`
map for parts. Parts already have stable prefixed classes inside a layer, so `.mine .boxy-modal-title` is the
override.

## 2. Composition

| Kit | Things with parts | Lists of the same thing | Export shape |
|-----|-------------------|-------------------------|--------------|
| shadcn | compound | compound (`SelectItem`), `NativeSelect` takes `<option>`s | flat names: `DialogTrigger`, `DialogContent` |
| Radix Themes | compound | compound | `export * as Dialog from './dialog.js'` |
| Base UI | compound | compound; `Select.Root` also takes `items` so the trigger can show a label | `export * as Field from './index.parts'` |
| React Aria Components | compound, wired by slots and context | `items` plus a render function, or static children | flat names |
| Mantine | props for slots (`leftSection`, `label`, `error`); compound for overlays | `data` arrays (`NativeSelect`, `SegmentedControl`, Select) | `Button.Group = ButtonGroup` |
| Ark UI | compound | compound over a `collection` | both: `Dialog.Root` and `DialogRoot` |

The split that repeats: a component whose parts are different things (trigger, title, body, close) is compound; a
list of equal items takes data in the kits that own the look (Mantine) and children in the kits that don't.

How the namespace is built matters for server components. Base UI and Radix Themes re-export a module
(`export * as Dialog from …`), so `Dialog.Root` is a real named export of a real module: it tree-shakes and each
part is its own client reference. Mantine assigns statics (`Button.Group = ButtonGroup` in
`Button/Button.tsx`), which is a property on a function that lives in a `"use client"` file; a server component
cannot read properties of a client reference. (From the code, not tested here.) Ark exports both forms from
`dialog/dialog.ts` and `dialog/index.ts` for that reason.

React Aria's slots are the heaviest version: a parent provides props through a dozen contexts and children pick
them up by type or by `slot="description"` (`src/TextField.tsx`, `src/utils.tsx`). It is why
`<TextField><Label/><Input/><FieldError/></TextField>` needs no ids, and why everything in it is a client
component.

**For boxykit.** Flat named exports (`Nav`, `NavLink`, `NavEnd` in `nav.tsx`) are the form that has no cost
anywhere: keep it and don't add namespaces. Data props for lists of equal items (`ToggleGroup` `options`,
`Dropdown` `options`, `TagList` `tags`, `Table` `columns`) match what Mantine does and suit a kit that owns the
look. Slots as props (`Modal` `title` and `actions`, `Toast` `actions`) are right for a component with one fixed
layout.

Where a data prop pinches: `InteractiveList` (`list.tsx`) renders its own `<a href>`, so it cannot hold a router's
link; fine for the anchors it was made for, and a `linkClass` export would cover the rest. `DropdownOption.ring`
(`dropdown.tsx`) is one app's need in the option type; an `end?: ReactNode` would say the same without knowing
about progress rings. `Tile` has 14 props, which is the usual sign that a compound form is due, but its layout is
fixed, so more props still read better than `<Tile.Top>`.

## 3. Polymorphism

| Way | Who | Cost |
|-----|-----|------|
| `asChild` and a Slot | Radix (`slot/src/slot.tsx`, 288 lines), Radix Themes, Ark (`components/factory.ts`) | `cloneElement`; the child must pass props and ref on; breaks silently when it doesn't |
| `render` prop | Base UI (`internals/useRenderElement.tsx`), now React Aria too | the same clone for an element; a function form avoids it |
| `as` over a fixed list | Radix Themes `Text` (`as?: 'span' \| 'div' \| 'label' \| 'p'`, a union of four prop types) | none at run time; only the listed tags |
| `component` with generics | Mantine (`core/factory/polymorphic-factory.tsx`) | heavy types, slow to check, weak errors |
| a class helper | shadcn (`buttonVariants` exported beside `Button`), boxykit `buttonClass()` | none; the caller writes the element |

Both clone-based ways carry the same workaround for React issue 32392: an element created in a server component
reaches a client component wrapped in a lazy reference with no `.props`, and has to be unwrapped first.

```ts
// base-ui  packages/react/src/internals/useRenderElement.tsx
// The Flight client hands over a lazy wrapper in place of a render element created in a
// Server Component. The wrapper exposes no `.props` or `.ref`, so it must be unwrapped
```

Ark has the same code with the same comment (`factory.ts`, `getAsChild`), and Radix's Slot calls
`use(child._payload)`. A function `render` cannot cross from a server to a client component at all.

**For boxykit.** `buttonClass()` is the cheapest of the five and the only one with no server component caveat.
`Headline`'s `level` (`text.tsx`) is the fixed-list form already. Extend the helper where the doc comment
currently tells people to copy a class by hand: `nav.tsx` says "give its link the same class and attribute", so
export `navLinkClass()` (or keep the comment and add a docs example with a router link). Do not add `asChild` or
`render`.

## 4. State and accessibility plumbing

**Label, hint and error.** Four designs:

| Kit | How the control learns its ids | Where |
|-----|-------------------------------|-------|
| Base UI | context; `Field.Description` and `Field.Error` register their ids in an effect, the control reads `aria-describedby` from it | `internals/labelable-provider/LabelableProvider.tsx`, `field/error/FieldError.tsx` |
| React Aria | the parent computes all props with `useTextField` and hands them down by context | `src/TextField.tsx` |
| Ark | ids derived from one `useId`; a `MutationObserver` checks whether the hint and error elements exist | `components/field/use-field.ts` |
| Mantine | the wrapper and the input are one component; ids from one `useId`, passed as props | `Input/InputWrapper/InputWrapper.tsx` |
| shadcn | nothing: `Field`, `FieldLabel`, `FieldError` are styled elements, the caller writes `htmlFor` and `id` | `bases/base/ui/field.tsx` |

Base UI's `Field.Label` also has `nativeLabel={false}` for button-like controls, because a `<label>` around a
button forwards hover and clicks to it. That is item 12's Dropdown problem, solved by not using a label there.

**For boxykit.** `field.tsx` is a `<label>` around the control, with no hint or error (item 12, which proposes
context). Context would make `Field`, `Input`, `Select` and `Textarea` client components. `useId` is allowed in
server components, so there is a cheaper way that keeps them all server-renderable: a function child.

```tsx
<Field label="Email" hint="We only use it to sign you in." error={errors.email}>
  {(control) => <Input name="email" type="email" {...control} />}
</Field>
```

`control` is `{ id, "aria-describedby", "aria-invalid" }`; `Field` renders `<label htmlFor={id}>`, the hint and
the error with ids made from one `useId()`. A plain child keeps today's wrapping label, so nothing breaks. For a
`Dropdown` the label should be a `<span id>` and the control gets `aria-labelledby` instead (`Field` needs a
`labelFor="button"` kind of switch, or `Dropdown` takes `label` itself as item 2 suggests).

**Controlled and uncontrolled.** Every kit has one hook: Radix `useControllableState`
(`use-controllable-state/src`, 219 lines with a dev warning), Base UI `useControlled`
(`packages/utils/src/useControlled.ts`), Mantine `useUncontrolled` (`hooks/src/use-uncontrolled`, 20 lines of
logic). boxykit writes `value ?? own` inline in `dropdown.tsx` and `number-input.tsx`. Two uses don't need a hook;
extract one when the third arrives. All of them, boxykit included, treat `value={undefined}` as "uncontrolled",
so a controlled Dropdown cannot be cleared by passing `undefined`; an empty string works.

**State for CSS.** Base UI turns a state object into `data-disabled`, `data-invalid`, `data-touched`
(`internals/getStateAttributesProps.ts`) and documents each in a `*DataAttributes.ts` file. React Aria writes
`data-hovered`, `data-pressed`, `data-focus-visible` because it normalises those across devices. Both need data
attributes because their checkbox is a `<span>`. boxykit's controls are native, so `:disabled`, `:checked`,
`[aria-invalid="true"]` and `[open]` are already there. This is the better position; don't mirror state into
`data-*`.

**Pending buttons.** boxykit sets `disabled` while pending (`button.tsx`). React Aria keeps the button focusable:

```tsx
// react-aria-components  src/Button.tsx
// … stop implicit form submission … by changing the button's type to button.
type={buttonProps.type === 'submit' && isPending ? 'button' : buttonProps.type}
aria-disabled={isPending ? 'true' : buttonProps['aria-disabled']}
```

and announces the change. Base UI has `focusableWhenDisabled` on `Button` for the same reason. A button that
becomes `disabled` under the keyboard's focus drops out of the tab order and screen readers stop reporting it,
right when the user wants to know what happened. Worth adopting: `aria-disabled="true"`, ignore the click, switch
`submit` to `button`, and style `[aria-disabled="true"]` like `:disabled` (one selector in the CSS).

## 5. The hard components

No kit read uses a native `<dialog>`, the `popover` attribute or CSS anchor positioning. Positioning is Floating
UI everywhere (Base UI `internals/useAnchorPositioning.ts`, Radix `popper`, Mantine's `@floating-ui/react`
dependency, Ark through Zag) except React Aria, which has its own.

| Component | Radix | Base UI | Shared code they need |
|-----------|-------|---------|------------------------|
| Dialog | 717 | 1,377 | focus scope 502, dismiss layer 615, a scroll lock, a portal |
| Popover | 700 | 1,743 | popper 519 over Floating UI |
| Menu | 1,506 | 6,938 | roving focus 418, typeahead |
| Select | 2,157 | 3,695 | the same, hidden form inputs |
| Combobox | none | 6,544 | filtering, virtual focus |
| Tabs | 327 | 1,554 | roving focus |
| Accordion | 602 | 863 | collapsible 261 |
| Tooltip | 830 | 1,478 | popper, delay groups |
| Toast | 1,069 | 2,718 | swipe, timers |
| Radio group | 782 | 961 | roving focus |
| Toggle group | 343 | 248 | roving focus |

What a version with no dependencies on native elements needs, and what it gives up:

- **Dialog.** `<dialog>` with `showModal()`, as `modal.tsx` does: the focus trap, Esc, the top layer, the inert
  page and focus return are the browser's. Missing against the kits: a scroll lock (one `:has()` rule, item 3),
  an exit animation (needs `@starting-style` and `transition-behavior: allow-discrete`), and a choice of what
  gets focus first (the `autofocus` attribute). The backdrop click handler could become the `closedby="any"`
  attribute, and the open button could use `commandfor` with no script; support for both is recent and was not
  checked here.
- **Popover, Menu, the Dropdown's box.** `popover` plus anchor positioning with a `position-try` fallback (item
  11). Gives up: old browsers without a fallback, arrows that follow the flip, and submenus with safe hover
  triangles. For the box boxykit has, none of those is needed.
- **Select.** The native `<select>` (`select.tsx`), with `appearance: base-select` where supported. Gives up
  search, which is why `Dropdown` exists.
- **Typeahead** for a list without a search field: Base UI's `useTypeahead.ts` is 245 lines. The plain version is
  about 20: collect typed characters for 500 ms and move to the first option whose label starts with them.
- **Tabs.** Buttons with `role="tab"`, one tab stop, arrows, `hidden` panels: about 60 lines. Radix's key map is
  the whole specification (`roving-focus/src/roving-focus-group.tsx`, `MAP_KEY_TO_FOCUS_INTENT`: arrows are
  previous and next, Home and PageUp first, End and PageDown last), plus swapping left and right under RTL.
- **Accordion.** `<details name="group">` closes its siblings with no script. Gives up animated height unless
  `interpolate-size` or `::details-content` is used, and controlled state.
- **Tooltip.** There is no small honest version. `title` is not shown on focus or touch; a CSS-only hover box
  cannot be dismissed with Esc, which WCAG 1.4.13 asks for. Skip the component and label icon buttons with text
  or `aria-label`.
- **Radio and toggle groups.** Real `<input type="radio">` elements sharing a `name` get one tab stop, arrow keys
  that select, RTL and form submission from the browser. Mantine's SegmentedControl is built this way
  (`SegmentedControl/SegmentedControl.tsx`, line 217), while Radix and Base UI use buttons and 400 lines of
  roving focus. For item 4 this is the fix with no keyboard code at all:

```tsx
<fieldset className="boxy-toggle-group">            {/* a legend names it */}
  <label className="boxy-toggle-group-option">
    <input type="radio" name={name} value="week" checked={value === "week"} onChange={…} /> Week
  </label>
</fieldset>
```

  The input is visually hidden and the label is styled with `:has(:checked)` and `:has(:focus-visible)`. It also
  gains `name`, which `ToggleGroup` lacks today.

- **Toast.** The three implementations agree on the shape:

| | Store | Region | Each toast |
|---|-------|--------|-----------|
| Sonner (`src/state.ts` 364, `src/index.tsx` 900) | a module-level `Observer` class; `toast()` publishes to subscribers and replays to a late `Toaster` | `<section aria-live="polite" aria-atomic="false" tabIndex={-1}>`, focusable by a hotkey | `<li tabIndex={0}>` |
| Base UI (`toast/createToastManager.ts`) | an emitter with `add`, `close`, `update`, `promise` | `role="region"`, `aria-live="polite"` | `role="dialog"`, `alertdialog` when urgent, plus a hidden `role="alert"` copy to be read |
| React Aria (`react-stately/src/toast/useToastState.ts`, 217) | `ToastQueue` class read with `useSyncExternalStore`; a `Timer` that can pause | a landmark region | `role="alertdialog"` or `alert` |

  None is a hook that owns the list. The store lives outside React so that code far from the tree (a fetch
  wrapper, an event handler in another root) can show a toast, and so the region does not have to wrap the app.
  Item 18 suggests `useToasts()`; a store is the same size and avoids the provider:

```ts
export const toasts = createToasts();           // toasts.ts: no React, callable from anywhere
toasts.show({ title: "Saved", children: "…" }, { timeout: 5000 });   // returns an id; toasts.dismiss(id)
```

```tsx
<Toasts store={toasts} />                        // "use client"; useSyncExternalStore(store.subscribe, …)
```

  `Toasts` always renders its `<section aria-live="polite">`, pauses every timer while the pointer or focus is
  inside (all three do), and renders `Toast` for each entry. Given up against Sonner: swipe to dismiss, the
  stacked pile, `toast.promise`, a limit with a queue, a hotkey to reach the region. The last is worth a look
  later; the rest is polish.

## 6. Server components

| Kit | Where the directive is |
|-----|------------------------|
| Base UI | in the source of every component file; all but three non-test `.tsx` files have it |
| Mantine | none in source; the build adds a banner to every output file except a list of pure modules (`scripts/build/rollup/rollup-exclude-use-client.ts`) |
| React Aria Components | none; each entry does `import 'client-only'`, so importing it in a server component is a build error and the app writes its own client wrappers (`exports/Button.ts`) |
| Radix Themes | per file, 16 of them: `Box`, `Flex`, `Grid`, `Text`, `Heading`, `Badge`, `Card`, `Table`, `Spinner` have none; `Button` has it through `_internal/base-button.tsx` |
| shadcn | per file, 40 of 64 in the Base UI flavour; `button`, `card`, `badge`, `alert`, `input`, `textarea`, `native-select`, `spinner` have none |

The kits that keep static components on the server do it the way boxykit does: no hooks, no context, files
compiled one to one so the directive stays at the top of its own file. Radix Themes shows the price of context:
`Callout` is a client component only because its root passes `size` to its text through a context
(`components/callout.tsx`).

**For boxykit.** Four files have the directive (`modal.tsx`, `dropdown.tsx`, `number-input.tsx`,
`current-section.ts`), which is the best ratio of any kit here, and `tsc` keeps files separate. Two small things:
`test/package.test.ts` checks the built `modal.js` only, so make it a loop over every source file that has the
directive; and keep new plumbing out of context where a prop or a function child will do (section 4), since one
`createContext` moves a whole family to the client. Components that take function props (`Table` `columns`,
`rowKey`) have no directive and so work from a server component as long as no handler is passed, which is right.

## 7. Forms

- **Custom controls submit through hidden inputs.** Base UI's Select renders one per value and passes `form`,
  `name` and `disabled` to it (`select/root/SelectRoot.tsx`, line 437); React Aria renders a `HiddenSelect`;
  Radix a "bubble input" that also fires native `change` events (`radio-group/src/radio.tsx`).
- **Server errors come in by field name.** Base UI: `<Form errors={{ email: "Taken" }}>`, shown by the
  `Field.Error` of the `Field.Root` with that `name`, cleared when the field changes (`form/Form.tsx`, 252
  lines). React Aria: `<Form validationErrors={…}>` (`src/Form.tsx`, 76 lines).
- **Native validation is the default in React Aria** (`validationBehavior = 'native'`): `required` and `type`
  block the submit, and `FieldError` prints the browser's own message, already translated
  (`src/FieldError.tsx`: `validation.validationErrors.join(' ')`). Base UI sets `noValidate`, validates itself
  and focuses the first invalid control; `Field.Error` takes `match="valueMissing"` to pick a message per
  `ValidityState` key.
- **Number inputs are large.** Base UI's NumberField is 2,857 lines (a text input parsed with
  `Intl.NumberFormat`, a hidden input, scrubbing, press and hold). Mantine depends on `react-number-format`.

**For boxykit.** `Dropdown` writes `<input type="hidden" name value>` (`dropdown.tsx`), the same idea. Two bugs
against how the kits do it: the hidden input has no `disabled`, so a disabled Dropdown still submits its value
(a native control would not), and there is no `form` prop for a Dropdown outside its form. Neither `Dropdown` nor
`NumberInput` returns to its default on the form's `reset` when uncontrolled, because the value is in state;
React Aria has `useFormReset` for this. Worth fixing the first two, noting the third.

`NumberInput` on `type="number"` is 165 lines and submits natively. It gives up grouping separators and
locale-aware parsing of typed text; keep it. `SubmitButton` takes `pending` as a prop; React 19's
`useFormStatus()` from `react-dom` would let it find that out itself inside a `<form action>`, at the cost of a
directive and a `react-dom` import. Offer it only if an app asks. No `Form` component: the function-child `Field`
with an `error` prop already takes a server error, and the app knows its own field names.

## 8. Text and direction

| Kit | Built-in strings | Direction |
|-----|------------------|-----------|
| React Aria | dictionaries for 34 locales (`intl/*.json`), chosen by `I18nProvider` | from the locale |
| Sonner | props with English defaults: `closeButtonAriaLabel`, `containerAriaLabel` | reads `dir` from `<html>` (`getDocumentDirection`) |
| Mantine | no default label on the close button; the caller passes `closeButtonProps` | `DirectionProvider` |
| shadcn | in the file the app owns: `<span className="sr-only">Close</span>` (`ui/dialog.tsx`), `aria-label="Loading"` (`ui/spinner.tsx`) | re-exports the primitive's provider (`ui/direction.tsx`) |
| Base UI, Radix | parts are unlabeled; the caller writes the text | `DirectionProvider` (Radix's is 46 lines) |
| Ark | per-component `translations` props | `LocaleProvider`: `dir: isRTL(locale) ? 'rtl' : 'ltr'` |

A provider for direction exists only because script has to know which arrow key means "next" and which side a
popup opens on. CSS needs none.

**For boxykit.** Item 14 lists the baked strings and proposes props with defaults, which is Sonner's way and the
right size. One addition from the table: where the string is the whole content (the Modal's ✕, a Spinner's
title), a required-or-defaulted prop per string is enough; do not add a labels object or a provider. For
direction, boxykit has no left and right key handling today, and with radio inputs for `ToggleGroup` it still
won't. If Tabs arrive, read `getComputedStyle(element).direction` in the key handler rather than adding a
provider.

## 9. Types, docs and tests

- **Prop types.** Base UI exports them twice: `FieldRootProps` and, through a namespace, `Field.Root.Props` and
  `Field.Root.State`. Mantine 9 does the same (`Button.Props`). Radix Themes exports `ButtonProps`. shadcn exports
  none and uses `React.ComponentProps<typeof Label>`.
- **Refs.** Mantine 9 requires React 19 and takes `ref` as a prop. shadcn's components are plain functions over
  `React.ComponentProps<"div">`. Base UI, Radix Themes, React Aria and Ark still use `forwardRef` because they
  support React 17 or 18, and set `displayName` for it (`Button.displayName = 'Button'`).
- **Reference docs from source.** Base UI builds its API tables from the TypeScript types
  (`docs/src/utils/createTypes.tsx`: `createMultipleTypes(import.meta.url, OTPField)`) and its data-attribute
  tables from the JSDoc in `*DataAttributes.ts`. React Aria tags each render prop with the selector it becomes
  (`@selector [data-disabled]`, 303 times in `src`). Radix Themes exports its prop definitions.
- **Tests.** Base UI runs `describeConformance` on every part (`packages/react/test/conformanceTests`: prop
  forwarding, ref forwarding, the render prop, `className`), has `.spec.tsx` files that only type-check, and a
  package check with `publint` and `attw`. React Aria has `*.ssr.test.js` and `*.browser.test.tsx` beside the
  jsdom tests. Radix Themes has no tests in its package.

**For boxykit.** Function declarations, `ref` as a prop and JSDoc on every export are the modern form already;
nothing to change. Prop types are written inline and not exported; `ComponentProps<typeof Button>` works for a
caller, so export named `ButtonProps` types only if the docs get a props table (item 20), where they become the
table's source.

The test worth copying is conformance. Item 13 asks for the passthrough test to become a table; Base UI shows
what the rows are. For every export, with the minimal props to render it:

1. the kit's class is there and the caller's `className` follows it;
2. `id`, `data-testid` and an `aria-*` reach the element the docs say they reach;
3. `ref` gets that element;
4. a handler the component also uses (`onClick` on `Dropdown`, `onKeyDown` on `NumberInput`) is called and the
   component still works.

boxykit's own parity test (`apps/docs/test/examples.test.tsx`: every class in the CSS is rendered by some example
and the reverse, then axe on each) has no equivalent in the kits read. It is the reason a thin React layer can
be trusted; keep building on it.

## 10. Packaging

| Kit | JS entries | CSS | Formats | React |
|-----|-----------|-----|---------|-------|
| Base UI | one per component (`@base-ui/react/dialog`) and the root | none | not checked (built by their tooling) | 17 to 19 |
| Radix Themes | root, `./components/*`, `./props`, `./helpers` | `styles.css`, and `tokens`, `components`, `utilities` separately; no `@layer` in `src/styles` | ESM and CJS, one file per source file | 16.8 to 19 |
| React Aria Components | root and `./*` per component, `./i18n/*` | none | ESM and CJS | 16.8 to 19 |
| Mantine | root only | `styles.css`, `styles.layer.css`, `styles/*` per component | ESM and CJS, modules preserved | 19.2 |
| boxykit | `./react` | `./css` (one file), `./css/tokens`, `./css/reset`, `./css/*` per component; always layered | ESM | 19, optional |

All of them mark only CSS as having side effects, as boxykit does. Per-component JS entries exist where a kit is
large or bundled; with one output file per source file and `sideEffects` set, a single entry tree-shakes, and
boxykit's whole React layer is under 2,000 lines.

**For boxykit.** The exports map is already the shape the others converge on, with one thing they lack: React as
an optional peer, so the CSS can be used alone. Nothing to add but item 20's `.` entry. Not worth it: a CJS
build, per-component JS entries, an unlayered second stylesheet (Mantine ships both only because layers came
late to it).

## What not to take

- **A headless layer underneath** (Base UI, Radix, Zag). It is where the 700 to 7,000 lines per component live,
  and it exists to make non-native elements behave. boxykit's bet is that the native element already behaves.
- **Context between parts, slots, render props, `asChild`.** Each one moves static components to the client or
  adds a clone with a server component caveat.
- **Prop definition objects with responsive values, style props, a theme provider, polymorphic generics.** They
  serve kits whose users restyle everything from JSX. boxykit's users edit tokens.
- **A tooltip, a number field with its own parser, a toast with gestures.** Each is thousands of lines in the
  kits that do it well, and the cheap versions fail people who use a keyboard or a screen reader.
