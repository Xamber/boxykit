# Component inventory: boxykit next to thirteen other kits

Written on 2026-11-13 against boxykit 0.4.0 (commit `24ef57e`). It answers one question: which components and
features do popular UI kits ship that boxykit does not, and what is the smallest good version of each. CSS
architecture, the React API and the tokens are covered by other documents; bugs and accessibility of what exists
are in [next-things-to-improve.md](next-things-to-improve.md), looks in
[style-suggestions.md](style-suggestions.md), and requests from a real app in
[blackbird-findings.md](blackbird-findings.md). This file refers to them and does not repeat them.

How it was made: every file in `packages/boxykit/src/react` and `src/css/components` was read, then each kit below
was shallow-cloned and its components were listed from the source tree (not from memory, not from its docs site).
Nothing from the clones was installed or run.

| Kit | Version | Commit, date | Listed from |
|---|---|---|---|
| Pico CSS | 2.1.1 | `a07563d`, 2026-10-04 | `scss/{components,content,forms,layout,utilities}` |
| daisyUI | 5.8.0 | `9d2a712`, 2026-11-12 | `packages/daisyui/src/components`, `src/utilities` |
| Bulma | 1.0.4 | `c5cd04b`, 2026-09-21 | `sass/{components,elements,form,grid,layout,helpers}` |
| Basecoat | 1.1.0 | `6769c83`, 2026-10-23 | `src/css/components`, `src/js`, `site/src/docs/components` |
| Web Awesome (WA) | 3.14.0 | `1828b39`, 2026-11-12 | `packages/webawesome/src/components`, `src/styles` |
| shadcn/ui | CLI 4.23.0 | `dd41d19`, 2026-11-11 | `apps/v4/registry/new-york-v4/ui` |
| Radix Themes | 3.3.0 | `1faff10`, 2026-04-11 | `packages/radix-ui-themes/src/components` |
| Base UI | 1.9.0 | `fb9fbbf`, 2026-11-12 | `packages/react/src` |
| React Aria Components (RAC) | 1.22.1 | `1bff7d0`, 2026-11-12 | `packages/react-aria-components/src` |
| Mantine core | 9.8.0 | `17172b2`, 2026-11-12 | `packages/@mantine/core/src/components` |
| Chakra UI | 3.38.0 | `4d3fda5`, 2026-11-11 | `packages/react/src/components` |
| Primer React | 38.45.0 | `29cb99f`, 2026-11-12 | `packages/react/src` |
| GOV.UK Frontend | 6.6.0 | `a11bd33`, 2026-11-12 | `packages/govuk-frontend/src/govuk/{components,objects,utilities}` |

Chakra was picked over HeroUI. Names were normalized with the alias lists on component.gallery (fetched
2026-11-13; the page carries no date): Dialog = Modal, Badge = Tag = Label = Chip, Callout = Alert = Banner,
Segmented control = Toggle group, Drawer = Sheet, Separator = Divider, Disclosure = Accordion = Details,
Switch = Toggle.

Not verified:

- No kit was rendered. "Has" means a source file or a documented recipe exists, not that it works well.
- A "partly" cell is a judgment (a recipe from other parts, a native element that is only styled, a separate
  package). Counts can move by one or two if you judge differently; the lists below only rely on big differences.
- Base UI and RAC are unstyled: they have behavior and no purely visual parts (Badge, Card, Skeleton), which
  lowers those rows by two.
- The Open UI component matrix was opened, but it compares an older set of systems and shows no per-name counts,
  so it was used for nothing beyond confirming names.
- Browser support comes from the `web-features` package 3.46.0 (`data.json` from unpkg, fetched 2026-11-13; its
  newest browsers are Chrome 157, Firefox 160, Safari 27.2). It was not cross-checked against caniuse or MDN, and
  nothing was tried in a browser. Two of its numbers look later than I remember (see the table in part 3); I kept
  the dataset's.
- Figma kits, docs sites and theme builders that live outside these repos were not looked at.

## The short version

- boxykit has 26 CSS files and about 50 React exports. It covers forms and numbers well, and in a few places
  better than the big kits (NumberInput with its slider, Tiles, LabelRows, control heights on one grid).
- What nearly every kit has and boxykit does not: **Tabs, a Menu of actions, a linear Progress bar, an
  Accordion, a Tooltip, a Breadcrumb, a Divider**, and a Field that can show a hint and an error. Twelve of
  thirteen kits have the first three.
- Almost all of them can now be built on native elements with no JavaScript: `<details name>`, `popover`,
  `<progress>`, `<meter>`, `<input type="range">`, `<dialog>`. Only panel Tabs (and a Menu that claims
  `role="menu"`) need a client component. The cost is the browser floor: `popover` and `<details name>` need
  Safari 17 and 17.2, the build targets say 16.4.
- The text basics are missing in a way that bites: the reset removes underlines and list markers, and there is no
  Link, Code, Kbd or Divider class to put them back.
- Inside existing components the biggest gaps are Button (no icon-only, no full width, no quiet or danger look),
  Table (no caption, sorting, overflow wrapper), Modal (one size, no side variant), Tag and Toast (no tones).
- Around the components: no per-component reference, no `llms.txt` for people who build with an AI tool (seven
  of thirteen kits now ship one or an MCP server), no browser support statement, no visual tests. All but the
  `llms.txt` are already in next-things-to-improve.md.
- Say no to: date pickers, comboboxes with remote data, multi-select, command palette, tree, carousel, charts, an
  icon set, a 12-column grid.

## 1. The matrix

● has it. ◐ partly: through another component, a documented recipe, a styled native element or a separate
package. · not there. "Kits" is full + partly, out of 13.

| Component | Pico | daisy | Bulma | Basecoat | WA | shadcn | RadixT | BaseUI | RAC | Mantine | Chakra | Primer | GOV.UK | Kits | boxykit |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|---|
| **Typography** | | | | | | | | | | | | | | | |
| Heading / title | ● | · | ● | · | ◐ | ◐ | ● | · | ● | ● | ● | ● | ● | 8+2 | has: Headline, SectionHeading |
| Body text, small, muted | ● | · | ● | · | ◐ | ◐ | ● | · | ● | ● | ● | ● | ● | 8+2 | partly: Caption, Mono (no body, lead or muted text class) |
| Link | ● | ● | ◐ | · | ◐ | ◐ | ● | · | ● | ● | ● | ● | ● | 8+3 | missing (the reset strips links; only button, nav and list links) |
| Inline code / code block | ● | ◐ | ◐ | · | ● | · | ● | · | · | ● | ● | · | · | 5+2 | missing |
| Kbd | ● | ● | · | ● | ◐ | ● | ● | · | ● | ● | ● | ● | · | 9+1 | missing |
| Blockquote / inset text | ● | · | ◐ | · | ◐ | ◐ | ● | · | · | ● | ● | · | ● | 5+3 | missing |
| List (bullets, numbers) | ● | ● | ◐ | ● | ◐ | ● | · | · | · | ● | ● | · | ● | 7+2 | has: List, NumberedList |
| **Layout** | | | | | | | | | | | | | | | |
| Container (max width) | ● | · | ● | · | ◐ | · | ● | · | · | ● | ● | ● | ● | 7+1 | missing |
| Grid / columns | ● | · | ● | · | ● | · | ● | · | · | ● | ● | ◐ | ● | 7+1 | partly: Board, Tiles, Fields columns |
| Stack / flex row / cluster | · | · | ◐ | · | ● | · | ● | · | · | ● | ● | ● | ◐ | 5+2 | partly: Stack (column only) |
| Card / panel / box | ● | ● | ● | ● | ● | ● | ● | · | · | ● | ● | ● | ◐ | 10+1 | partly: Box (outline only), Tile |
| Divider / separator | ● | ● | ◐ | ● | ● | ● | ● | ● | ● | ● | ● | · | ● | 11+1 | missing |
| App shell / page layout | · | ◐ | · | ● | ● | ● | · | · | · | ● | · | ● | ● | 6+1 | has, its own way: Board + Nav |
| Scroll area | · | · | · | ● | ● | ● | ● | ● | · | ● | ● | ● | · | 8 | missing (native scrolling) |
| **Navigation** | | | | | | | | | | | | | | | |
| Top nav / header | ● | ● | ● | · | ◐ | ● | ◐ | ● | · | ◐ | · | ● | ● | 7+3 | has: Nav, NavEnd |
| Side nav / menu list | · | ● | ● | ● | ◐ | ● | · | · | · | ● | · | ● | · | 6+1 | partly: InteractiveList |
| Tabs | · | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | 12 | missing |
| Breadcrumb | ● | ● | ● | ● | ● | ● | · | · | ● | ● | ● | ● | ● | 11 | missing |
| Pagination | · | ◐ | ● | ◐ | ● | ● | · | · | · | ● | ● | ● | ● | 7+2 | missing |
| Stepper / steps | · | ● | · | · | ● | · | · | · | · | ● | ● | · | ◐ | 4+1 | missing |
| Tree view | · | · | · | · | ● | · | · | · | ● | ● | ● | ● | · | 5 | missing |
| Skip link | · | · | · | · | · | · | · | · | · | · | ● | · | ● | 2 | missing |
| **Actions** | | | | | | | | | | | | | | | |
| Button | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | 13 | has: Button, SubmitButton, buttonClass |
| Icon button | · | ● | ◐ | ● | ◐ | ● | ● | · | · | ● | ● | ● | · | 7+2 | missing |
| Button group (joined) | ● | ● | ● | ● | ● | ● | · | ◐ | ◐ | ● | ● | ● | ◐ | 9+3 | missing |
| Segmented control / toggle group | ◐ | ◐ | ◐ | ◐ | ◐ | ● | ● | ● | ● | ● | ● | ● | · | 7+5 | has: ToggleGroup |
| Toggle button (pressed) | · | ◐ | · | · | · | ● | · | ● | ● | ● | ● | · | · | 5+1 | partly: a clickable Tile with pressed |
| Menu (dropdown of actions) | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | · | 12 | missing (Dropdown picks a value) |
| Context menu | · | · | · | · | · | ● | ● | ● | · | · | ◐ | · | · | 3+1 | missing |
| Copy button | · | · | · | · | ● | · | · | · | · | ● | ● | · | · | 3 | missing |
| Command palette | · | · | · | ● | · | ● | · | · | · | ◐ | ◐ | · | · | 2+2 | missing |
| **Forms** | | | | | | | | | | | | | | | |
| Text input | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | 13 | has: Input |
| Textarea | ● | ● | ● | ● | ● | ● | ● | · | ● | ● | ● | ● | ● | 12 | has: Textarea |
| Native select | ● | ● | ● | ● | ◐ | ● | · | · | · | ● | ● | ● | ● | 9+1 | has: Select |
| Custom select (listbox) | · | · | · | ● | ● | ● | ● | ● | ● | ● | ● | ◐ | · | 8+1 | has: Dropdown |
| Combobox / autocomplete | · | · | · | ● | · | ● | · | ● | ● | ● | ● | ● | · | 7 | partly: Dropdown with search (a fixed list, no free text) |
| Multi-select / tags input | · | · | · | · | ● | ◐ | · | ● | ● | ● | ● | ● | · | 6+1 | missing |
| Checkbox | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | 13 | has: Checkbox |
| Radio | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | 13 | has: Radio |
| Switch | ● | ● | · | ● | ● | ● | ● | ● | ● | ● | ● | ● | · | 11 | has: Switch |
| Checkbox / radio cards | · | · | · | · | · | · | ● | · | · | ● | ● | · | · | 3 | has: SelectableTiles |
| Field (label, hint, error) | ◐ | ● | ● | ● | ● | ● | · | ● | ● | ● | ● | ● | ● | 11+1 | partly: Field (label only), Fields |
| Fieldset / group legend | ● | ● | · | ◐ | ◐ | ● | · | ● | ◐ | ● | ● | ● | ● | 8+3 | partly: ChoiceList (choices only) |
| Input group (prefix, suffix) | ● | ● | ● | ● | ● | ● | ● | · | ● | ● | ● | ● | ● | 12 | partly: Input icon (left), NumberInput unit |
| Number input | ◐ | ◐ | · | · | ● | · | · | ● | ● | ● | ● | · | · | 5+2 | has: NumberInput |
| Slider / range | ● | ● | · | ● | ● | ● | ● | ● | ● | ● | ● | · | · | 10 | partly: the slider inside NumberInput |
| Search field | ● | ◐ | · | · | ◐ | ◐ | · | · | ● | · | · | · | · | 2+3 | partly: Input type=search with an icon |
| Password input (show/hide) | · | · | · | · | ● | · | · | · | · | ● | ◐ | · | ● | 3+1 | missing |
| File input / upload | ● | ● | ● | ◐ | ◐ | ◐ | · | · | ● | ● | ● | · | ● | 7+3 | missing |
| Date input / date picker | ● | ◐ | · | · | ◐ | ● | · | · | ● | ◐ | ● | · | ● | 5+3 | missing |
| OTP / PIN input | · | ● | · | · | ● | ● | · | ● | · | ● | ● | · | · | 6 | missing |
| Color picker | ◐ | · | · | · | ● | · | · | · | ● | ● | ● | · | · | 4+1 | missing |
| Rating | · | ● | · | · | ● | · | · | · | · | ● | ● | · | · | 4 | missing |
| **Data display** | | | | | | | | | | | | | | | |
| Table | ● | ● | ● | ● | ◐ | ● | ● | · | ● | ● | ● | ● | ● | 11+1 | has: Table |
| Badge / tag | · | ● | ● | ● | ● | ● | ● | · | ● | ● | ● | ● | ● | 11 | has: Tag, TagList |
| Avatar | · | ● | ◐ | ● | ● | ● | ● | ● | · | ● | ● | ● | · | 9+1 | missing |
| Stat / metric | · | ● | ◐ | · | · | · | · | · | · | · | ● | · | · | 2+1 | has: Tile, HeroNumber |
| Data list (label and value) | · | · | · | · | · | · | ● | · | · | ● | ● | · | ● | 4 | has: LabelRows, LabelTile |
| Accordion / disclosure | ● | ● | · | ● | ● | ● | · | ● | ● | ● | ● | ● | ● | 11 | partly: only a Table row that opens |
| Empty state | · | · | · | ● | · | ● | · | · | · | ● | ● | ● | · | 5 | has: Empty (a line of text) |
| Timeline | · | ● | · | · | · | · | · | · | · | ● | ● | ● | · | 4 | missing |
| Status dot / indicator | · | ● | · | · | · | · | · | · | · | ● | ● | ● | · | 4 | partly: the Alert's dot |
| Icon | · | · | ● | · | ● | · | ◐ | · | · | ◐ | ● | ● | · | 4+2 | partly: boxy-icon class, no icons shipped |
| Carousel | · | ● | · | · | ● | ● | · | · | · | · | ● | · | · | 4 | missing |
| **Feedback** | | | | | | | | | | | | | | | |
| Alert / callout / banner | · | ● | ● | ● | ● | ● | ● | · | · | ● | ● | ● | ● | 10 | has: Alert |
| Toast | · | ◐ | · | ● | ● | ● | · | ● | ● | ◐ | ● | · | · | 6+2 | partly: Toast, Toasts (look only) |
| Spinner / loader | ● | ● | ● | ● | ● | ● | ● | · | ◐ | ● | ● | ● | · | 10+1 | has: Spinner |
| Progress bar (linear) | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | · | 12 | missing |
| Progress ring / circle | · | ● | · | · | ● | · | · | · | · | ● | ● | · | · | 4 | has: ProgressRing |
| Meter | · | · | · | · | · | · | · | ● | ● | · | · | · | · | 2 | missing |
| Skeleton | · | ● | ● | ● | ● | ● | ● | · | · | ● | ● | ● | · | 9 | missing |
| **Overlays** | | | | | | | | | | | | | | | |
| Dialog / modal | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | · | 12 | has: Modal |
| Alert / confirm dialog | · | · | · | ● | · | ● | ● | ● | ◐ | ◐ | ◐ | ● | · | 5+3 | partly: Modal with actions |
| Drawer / sheet | · | ● | · | ● | ● | ● | · | ● | ● | ● | ● | ◐ | · | 8+1 | missing |
| Popover | · | ◐ | · | ● | ● | ● | ● | ● | ● | ● | ● | ● | · | 9+1 | missing |
| Tooltip | ● | ● | · | ● | ● | ● | ● | ● | ● | ● | ● | ● | · | 11 | missing |
| Hover card / preview | · | · | · | · | · | ● | ● | ● | ● | ● | ● | · | · | 6 | missing |
| **Utilities** | | | | | | | | | | | | | | | |
| Visually hidden | · | ◐ | ● | ◐ | ● | ◐ | ● | · | ◐ | ● | ● | ● | ● | 7+4 | missing |
| Number / date formatting | · | · | · | · | ● | · | · | · | · | ● | ● | ● | · | 4 | missing |

Left out of the table because three kits or fewer have them, or because they are not components of a small kit:
aspect ratio, split panels, menubar, bottom dock, mega menu, chat bubbles, QR code, color swatch, rich text,
marquee, tour, portal and focus-trap helpers.

## 2. Three lists

### (a) Nearly every kit has it (ten or more), boxykit does not or only partly

| Component | Kits | boxykit today |
|---|:-:|---|
| Tabs | 12 | missing; ToggleGroup looks like tabs and is a radio group |
| Menu (a dropdown of actions) | 12 | missing; Dropdown picks a value and cannot hold actions or links |
| Progress bar | 12 | missing; only the ring |
| Input group (prefix, suffix, button inside) | 12 | partly: an icon on the left of Input, a unit on NumberInput |
| Divider | 11+1 | missing as a class; lines come with Board, LabelRows and Table |
| Field with hint and error | 11+1 | partly: a label only (next-things-to-improve.md, item 12) |
| Breadcrumb | 11 | missing |
| Accordion / disclosure | 11 | partly: a Table row that opens |
| Tooltip | 11 | missing; TagList uses the `title` attribute |
| Card (head, body, foot) | 10+1 | partly: Box is the outline with no parts |
| Slider | 10 | partly: inside NumberInput, hidden from the keyboard there on purpose |

### (b) About half have it (six to nine)

Kbd (9+1), Avatar (9+1), Popover (9+1), Skeleton (9), Button group (9+3), Link (8+3), Drawer (8+1), body text
classes (8+2), Scroll area (8), Visually hidden (7+4), Pagination (7+2), Icon button (7+2), File input (7+3),
Container (7+1), Grid (7+1), Combobox (7), Toast with behavior (6+2), Side nav (6+1), Multi-select (6+1),
OTP input (6), Hover card (6).

Sensible for boxykit from this list: Link, Kbd, Skeleton, Popover (as the base of Menu), Drawer (as a Modal
variant), Button group and Icon button (as Button variants), Pagination, Visually hidden, File input, Container,
Avatar. Not sensible: Scroll area (native scrolling is fine), Combobox and Multi-select (large), OTP, Hover card.

### (c) Rare (five or fewer)

Blockquote (5+3), Date input or picker (5+3), Confirm dialog (5+3), Code (5+2), a row Stack (5+2), Tree (5),
Toggle button (5+1), Stepper (4+1), Color picker (4+1), Password toggle (3+1), Rating, Timeline, Status dot,
Carousel, Number and date formatting (4 each), Context menu (3+1), Copy button (3), Command palette (2+2),
Search field as its own component (2+3), Skip link (2), Meter (2).

Rare does not mean useless: Code, Skip link, Meter and a row Stack are a few lines each (part 3).

### What boxykit has that the others mostly do not

| boxykit | Nearest elsewhere | Difference |
|---|---|---|
| Tile, Tiles | daisyUI `stat` (`stat.css`, 73 lines), Chakra `stat` | theirs is title, value, description; none has the square, the `01/04` index, a ring or `outOf` |
| HeroNumber | daisyUI `stat-value`, Chakra `Stat.ValueText` | no kit has one number as the subject of a screen |
| SelectableTiles | Radix `radio-cards`, Chakra `radio-card`, Mantine `Radio.Card` | theirs are real radios (arrow keys); boxykit's are pressed buttons, single choice only |
| LabelRows | Radix `data-list`, Mantine `DataList`, Chakra `data-list`, GOV.UK `summary-list` | GOV.UK adds an actions column ("Change") per row; none has the accent total row |
| LabelTile | nothing; a DataList item shown as a card | boxykit only |
| Board, BoardCell | Mantine `AppShell`, Primer `PageLayout` and `SplitPageLayout`, WA `page`, GOV.UK grid rows | they place regions; none draws the page as cells split by lines |
| InteractiveList + `useCurrentSection` | Mantine `TableOfContents`, Primer `NavList`, daisyUI and Bulma `menu` | Mantine's also follows the scroll; the others add groups and nesting |
| NumberInput with its slider | number fields in WA, Base UI, RAC, Mantine, Chakra; sliders apart | nobody joins the field and the slider, or separates `min`/`max` from `from`/`to` |
| ProgressRing | daisyUI `radialprogress`, WA `progress-ring`, Mantine `RingProgress`, Chakra `progress-circle` | theirs can hold a label in the middle and take several segments (Mantine) |
| Switch as YES ■ / □ NO | a pill everywhere else | look only |
| Fields `layout="aside"` | shadcn `field` orientation, Chakra `field` orientation | same idea |
| Empty | Basecoat and shadcn `empty`, Mantine `EmptyState`, Chakra `empty-state`, Primer `Blankslate` | theirs take an icon, a title, a text and an action; boxykit's is one line |
| numbered Nav, Headline `ghost`, numbered Dropdown with rings | nothing | the kit's own voice; keep |

## 3. The missing ones, smallest version each

Paths are relative to each clone. "JS" is the kit's own script for the component, not counting a framework.
Sizes for boxykit are guesses from the kit's current files (Tag is 40 CSS lines, Alert 82, Modal 88).

First, what the native building blocks need. From `web-features` 3.46.0, fetched 2026-11-13:

| Feature | Baseline | Chrome | Firefox | Safari |
|---|---|:-:|:-:|:-:|
| `<dialog>` | widely available (2024-09-14) | 37 | 98 | 15.4 |
| `inert` | widely available (2025-10-11) | 102 | 112 | 15.5 |
| `<search>` | widely available (2026-04-13) | 118 | 118 | 17 |
| `popover` attribute | newly available (2025-01-27) | 116 | 125 | 17 (one key: iOS 18.3) |
| `<details name>` | newly available (2024-09-03) | 120 | 130 | 17.2 |
| `@starting-style` | newly available (2024-08-06) | 117 | 129 | 17.5 |
| `::details-content` | newly available (2025-09-16) | 131 | 143 | 18.4 |
| Invoker commands (`commandfor`) | newly available (2025-12-12) | 135 | 144 | 26.2 |
| `field-sizing` | newly available (2026-06-16) | 123 | 152 | 26.2 |
| CSS anchor positioning | not Baseline as one feature | 125 to 129 for the core | 147 | 26 |
| `<dialog closedby>` | not Baseline | 134 | 141 | no |
| Customizable `<select>` (`base-select`) | not Baseline | 135 | no | 27 |
| `popover="hint"` | not Baseline | 151 | 153 | no |
| Interest invokers (`interestfor`) | not Baseline | 149 | no | no |
| `interpolate-size` | not Baseline | 129 | no | no |

Anchor positioning needs a note. The dataset marks the whole feature as not Baseline (Chrome 157, Safari 27, no
Firefox) because of two late `position-visibility` values. The parts a kit
needs (`anchor-name`, `position-area`, `position-try-fallbacks: flip-block`, `@position-try`) are listed at Chrome
125 to 129, Firefox 147, Safari 26. One entry does not fit: the `position-anchor` property itself is listed at
Chrome 151, Firefox 151, Safari 27, later than its own values in `@position-try`. I could not explain that and did
not test it; treat anchor positioning as "all three engines, about a year old", and keep a fallback. The dataset's
Chrome versions for `popover="hint"` and interest invokers are also later than I remember; unverified either way.

What this means for boxykit: its build targets are Chrome 111, Firefox 121, Safari 16.4
(`packages/boxykit/scripts/build-css.js`). `popover`, `<details name>` and `@starting-style` together need Chrome
120, Firefox 130, Safari 17.5. next-things-to-improve.md item 7 already asks to raise the floor to Safari 17.4 for
another reason; 17.5 covers everything in this part except anchor positioning, which stays an enhancement behind
`@supports (position-area: block-end)`.

### Tabs

Switches between views of one thing: the sections of a settings page, the parts of a detail page.

- daisyUI `packages/daisyui/src/components/tab.css` (596 lines, no JS): radio inputs with the class `tab`, the panel
  is the next sibling, shown by `input:checked + .tab-content`. Works without script, but the roles are radios.
- Basecoat `src/css/components/tabs.css` (31 lines) + `src/js/tabs.js` (107 lines): real `role="tablist"`,
  `role="tab"` and `aria-selected`, panels toggled with `hidden`; the CSS selects on the roles.
- GOV.UK `components/tabs` (155 SCSS, 527 JS): a list of in-page links that the script upgrades to tabs; on a
  phone it stays a list of links and all panels show.
- Bulma `sass/components/tabs.scss` (273 lines): the look only, `is-active`, the app writes the script.

There is no native tabs element. The smallest version is two things:

- Link tabs, for pages: a `<nav>` of links with `aria-current="page"`. No JS, server-renderable. In boxykit this
  is the ToggleGroup strip as links: `boxy-tabs`, `boxy-tabs-tab`, state `[aria-current="page"]`.
- Panel tabs: the same classes on `role="tablist"` and `role="tab"` buttons with `[aria-selected="true"]`, and
  `boxy-tabs-panel`. Needs roving focus and arrow keys: about 60 lines of React with `"use client"`.

CSS about 50 lines (shared by both). Fixing ToggleGroup's keyboard (next-things item 4) is the same code.

### Accordion and Details

Hides content behind a heading: FAQ, advanced settings, filters.

- Pico `scss/components/_accordion.scss` (116 lines, no JS): plain `<details>` and `<summary>`, a chevron as a
  background image, `[open]` for state.
- daisyUI `collapse.css` (318 lines, no JS): three ways in one file: `<details>`, a hidden checkbox or radio, or
  focus. It animates the height with `grid-template-rows: max-content 0fr` to `1fr`, and `::details-content`.
- GOV.UK ships both: `details` (157 SCSS, no JS) and `accordion` (383 SCSS, 631 JS for "show all sections" and
  remembering the state).
- Basecoat `accordion.css` (27 lines) + `accordion.js` (68 lines) to close the others; `<details name>` does that
  natively now.

Smallest: `<details class="boxy-details">`, `<summary class="boxy-details-summary">`, a
`<div class="boxy-details-content">`; state is `[open]`, which CLAUDE.md already lists. A group is the same
`name` on each, wrapped in `boxy-details-group` for the lines between. The marker is the kit's `+`/`−` or the
Select triangle. About 45 lines, no JS, no `"use client"`. Opening can animate with `::details-content` and
`interpolate-size: allow-keywords` where supported (Chrome only today); elsewhere it just opens.

### Popover and Menu

Popover: a small panel anchored to a button (filters, a share box). Menu: the same panel holding actions (row
actions in a table, the user's menu in NavEnd).

- Pico `scss/components/_dropdown.scss` (280 lines, no JS): `<details class="dropdown">` with a `<ul>` of links.
- daisyUI `dropdown.css` (250 lines, no JS): three ways again: `<details>`, `:focus-within`, or the `popover`
  attribute placed with `position-area` (anchor positioning).
- Basecoat `popover.css` (107) + `popover.js` (87), and `dropdown-menu.css` (56) + `dropdown-menu.js` (207:
  `role="menu"`, arrow keys, typeahead). Placement is `data-side` and `data-align` on an absolute box.
- Web Awesome `components/popup/popup.ts`: `popover="manual"` for the top layer, placed by `@floating-ui/dom`.
  Base UI depends on `@floating-ui/react-dom` for the same job. That dependency is what anchor positioning removes.

Smallest: `<button popovertarget="id">` and `<div id="id" popover class="boxy-popover">`. The browser gives the top
layer (nothing clips it), light dismiss, Esc and focus return. Place it with `position-area: block-end
span-inline-end` and `position-try-fallbacks: flip-block` under `@supports`; without anchors, center it like a small
dialog. Enter with `@starting-style`. About 40 lines, no JS; React needs no hooks if the caller gives the `id`.

Menu on top of it: `boxy-menu` on the popover, `boxy-menu-item` on each `<button>` or `<a>`, a `boxy-divider`
between groups, the look of `boxy-dropdown-option`. Without `role="menu"` it is a list of buttons that Tab walks
through, which is honest and needs no script. With `role="menu"` it owes arrow keys, Home, End and typeahead: about
60 lines and `"use client"`. Start without. CSS about 40 lines.

The same popover fixes Dropdown's clipping and flipping (next-things item 11).

### Tooltip

A short label for a control that has no visible text.

- Pico `scss/components/_tooltip.scss` (215 lines, no JS): `data-tooltip="…"` drawn by `::before` (the text) and
  `::after` (the arrow), `data-placement` for the side.
- Basecoat `tooltip.css` (82 lines, no JS): the same with `data-tooltip`, `data-side`, `data-align`.
- daisyUI `tooltip.css` (293 lines): `data-tip`, or a `.tooltip-content` child for rich content.
- The React kits use a positioning library and a delay group (shadcn `tooltip.tsx`, 56 lines over Radix).

Smallest: the attribute trick. `class="boxy-tooltip" data-tooltip="Copy"`, shown on `:hover` and
`:focus-visible`, `boxy-tooltip-below` for the other side. About 35 lines, no JS. Three limits to write down:
generated text is not an accessible name (the button still needs `aria-label`), touch never shows it, and a parent
with `overflow` clips it. The native answer is `popover="hint"` with `interestfor`; neither is Baseline.

### Breadcrumb

Where this page sits. `<nav aria-label="Breadcrumb" class="boxy-breadcrumb">` around an `<ol>`,
`boxy-breadcrumb-link`, the last one `[aria-current="page"]`, the separator as `content: "/" / ""` so it is not
read out.

- Pico does it inside `scss/components/_nav.scss` by selecting `nav[aria-label="breadcrumb"]`.
- Basecoat `breadcrumb.css` (30 lines), daisyUI `breadcrumbs.css` (40), Bulma `breadcrumb.scss` (139, with
  separator and size variants), GOV.UK `breadcrumbs` (149, with `--collapse-on-mobile`: first and last only).

About 25 lines, no JS. In boxykit's voice: small capitals in mono, like the `01/04` index.

### Pagination

- GOV.UK `components/pagination` (250 SCSS, no JS): a `<nav>` of links, `rel="prev"` and `rel="next"`,
  `aria-label="Page 3"`, `aria-current="page"`, an ellipsis item, and a `--block` variant (previous and next as
  two big links, for articles).
- Bulma `pagination.scss` (379): `pagination-previous`, `-next`, `-list`, `-link`, `-ellipsis`, `is-current`.
- shadcn `pagination.tsx` (127 lines, no dependency but icons). daisyUI has no file: it is `join` around buttons.

Smallest: `boxy-pagination`, `boxy-pagination-link` with `[aria-current="page"]`, `boxy-pagination-gap`; the cells
are tiny Buttons in a strip. About 35 lines. React: a function from `page`, `count` and `href(page)` to the links,
about 50 lines, no hooks.

### Progress bar and Meter

- Pico `scss/components/_progress.scss` (102 lines), daisyUI `progress.css` (131) and Bulma `progress.scss` (115)
  all style the native `<progress>` through `::-webkit-progress-bar`, `::-webkit-progress-value` and
  `::-moz-progress-bar`, with a moving stripe for `:indeterminate`.
- Basecoat `progress.css` (14 lines) and shadcn `progress.tsx` (30 lines over Radix) use a `div` with a child
  whose width is set inline, plus `role="progressbar"`.
- Meter exists only in Base UI and RAC.

Smallest: `<progress class="boxy-progress" value="40" max="100">`. The name already fits: `boxy-progress-ring` is
there and reads as its round form. A flat line with an accent fill, the NumberInput slider's look.
`:indeterminate` gets a moving block, stopped under reduced motion. About 45 lines, no JS.
`<meter class="boxy-meter">` (a quantity in a range: disk used, password strength) is 20 more, its `low`, `high`
and `optimum` mapped to the tone tokens.

### Skeleton

- shadcn `skeleton.tsx`: 13 lines, a `div` with a pulse. Basecoat `skeleton.css`: 6 lines.
- daisyUI `skeleton.css` (49 lines): a gradient sweep, `skeleton-text` (the sweep clipped to the letters), an
  outline in forced colors, a slower run under reduced motion.
- Bulma `sass/base/skeleton.scss`: `is-skeleton` on any element, plus `skeleton-block` and `skeleton-lines`.

Smallest: `boxy-skeleton` (a block in `--boxy-line`, pulsing), `boxy-skeleton-text` (one line high). The region
being loaded carries `aria-busy="true"`; the skeletons are `aria-hidden`. About 20 lines. A flat pulse suits the
kit better than a gradient sweep.

### Slider

- Pico `scss/forms/_input-range.scss` (100 lines), daisyUI `range.css` (232), both on `<input type="range">`.
- Basecoat `range.css` (50) + `range.js` (25): the script copies the value into a CSS variable to fill the track.
- Radix, Base UI, RAC, Mantine and Chakra build their own for two thumbs and marks.

boxykit already has it: `boxy-number-input-slider` in `number-input.css` (about 45 lines, both engines' track and
thumb). Move it to `slider.css` as `boxy-slider` and let NumberInput use it. No new CSS, no JS. One thumb only.

### Link, Kbd, Code, Divider

Four small text parts. `reset.css` sets `a { color: inherit; text-decoration: inherit; }`, so a link in a
sentence cannot be told from the text around it until the app styles it.

- Link. Pico `scss/content/_link.scss`; daisyUI `link.css` (116 lines: `link`, `link-hover`, colors); GOV.UK
  `govuk-link` with a no-visited-state variant; Radix `link.tsx`. boxykit: `boxy-link` (underlined, thicker on
  hover, the ring on focus) and `boxy-link-quiet` (underline on hover only, for lists of links). 15 lines.
- Kbd. daisyUI `kbd.css` (49, with sizes); Basecoat `kbd.css` (6); shadcn `kbd.tsx` (28, with `KbdGroup`).
  boxykit: `boxy-kbd`, an outlined Tag in mono, lower case kept. 10 lines.
- Code. Pico `scss/content/_code.scss` for `code`, `kbd`, `pre`; Chakra `code-block` and WA `code-highlighter`
  bring a highlighter. boxykit: `boxy-code` inline and `boxy-code-block` on `<pre>` (mono, the muted fill,
  `overflow-x: auto`). 25 lines, no highlighter. blackbird-findings.md item 12 asked for this.
- Divider. Every kit has it; daisyUI `divider.css` (148 lines) adds a label in the middle. boxykit:
  `<hr class="boxy-divider">`, and `boxy-divider-vertical`. 10 lines.

### Drawer

A panel from the side for a form or details, the page still visible behind.

- daisyUI `drawer.css` (162 lines, no JS): a hidden checkbox, `drawer-toggle:checked ~ .drawer-side`.
- Basecoat `drawer.css` (89) + `drawer.js` (84) on `<dialog>`. shadcn has two: `sheet.tsx` (Radix dialog) and
  `drawer.tsx` (the `vaul` package, draggable). Primer's Dialog takes `position: 'left' | 'right'`.

Smallest: a Modal variant, as in Primer. `boxy-modal-side` docks the same `<dialog>` to the right at full height
and slides it in with `@starting-style`. About 25 lines and a `side` prop; no new script. Do it together with
Modal sizes (part 4).

### Card

boxykit's Box is the outline. What the others add is parts:

- Pico `scss/components/_card.scss` (46 lines): `<article>` with `<header>` and `<footer>`.
- Basecoat `card.css` (26 lines): `.card > header`, `> section`, `> footer`, an action slot in the header.
- Bulma `card.scss` (162): `card-header`, `card-image`, `card-content`, `card-footer`.

Smallest: `boxy-box-head` (a Caption-sized title and a slot on the right) and `boxy-box-foot` (actions), each
divided by a line. About 20 lines. No new component.

### Avatar

- Basecoat `avatar.css` (47 lines): an `<img>` or a `<span>` of initials, `data-size`, a badge, `avatar-group`.
- daisyUI `avatar.css` (66): `avatar`, `avatar-group`, online and offline marks, a placeholder.
- Base UI and Radix add a script that waits for the image and falls back to initials.

Smallest: `<span class="boxy-avatar">AF<img alt="" src="…"></span>`: the image lies over the initials, and a
missing image with an empty `alt` draws nothing, so the initials show. `boxy-avatar-small`, `boxy-avatar-large`.
A rounded square, like a Tile. About 30 lines, no JS. Only worth it if an app shows people.

### File input and date input

Both are native inputs that `boxy-input` does not finish.

- File. Pico `scss/forms/_input-file.scss` (41 lines) styles `::file-selector-button`; daisyUI
  `fileinput.css` (269); Bulma `file.scss` (330) hides the input inside a label; GOV.UK `file-upload` (254 SCSS,
  587 JS) upgrades to a drop zone. boxykit: `boxy-input[type="file"]::file-selector-button` as an outline tiny
  Button. 20 lines.
- Date. Pico `scss/forms/_input-date.scss` (60 lines) fixes the picker icon and iOS height. GOV.UK `date-input`
  (54 SCSS, no JS) is three text fields, day, month and year, which is the better pattern for a date of birth.
  Calendars: shadcn `calendar.tsx` over react-day-picker, RAC, `@mantine/dates`, Chakra `date-picker`. boxykit:
  `::-webkit-calendar-picker-indicator` and `::-webkit-datetime-edit` tuned for `type="date"`, `"time"` and
  `"datetime-local"`. 20 lines. No calendar.

### Container and a row Stack

- Pico `scss/layout/_container.scss` (33 lines), `_grid.scss` (26: equal columns that stack below md).
- Bulma `columns.scss` (twelve columns) and `grid.scss` (auto-fill with a minimum width).
- GOV.UK `objects/_width-container.scss` and grid rows in fractions.
- Web Awesome `styles/utilities/layout.css`: `wa-stack`, `wa-cluster`, `wa-grid`, `wa-split`.

boxykit has Board (a page), Tiles (an auto grid) and Stack (a column). Missing: `boxy-container` (a max width and
side padding for pages that are not a Board: an article, an auth form; 8 lines) and `boxy-stack-row` (a wrapping
row with the same gaps, for a toolbar of buttons; 6 lines). No column grid.

### Visually hidden and Skip link

- GOV.UK `utilities/_visually-hidden.scss` (with a focusable form) and `components/skip-link` (75 SCSS; 83 JS to
  move focus to `<main>`). Chakra `skip-nav`. Bulma `is-sr-only`. Radix, Mantine, Primer, WA: a component.

`boxy-visually-hidden` (10 lines) is needed by the kit itself: next-things item 2 wants a hidden label in Dropdown,
and an icon-only Button needs a name. `boxy-skip-link` (hidden until focused, then a Button at the top left) is 12
lines and every app with a Nav needs one.

### Search field, Stepper, Stat, Combobox

- Search. Pico `scss/forms/_input-search.scss` (60 lines); RAC `SearchField.tsx` (a clear button, Esc clears).
  boxykit has `Input type="search"` with an icon. Enough: document it inside the `<search>` element. No component.
- Stepper. daisyUI `steps.css` (189 lines, `<li class="step">`, the line drawn by `::before`), Mantine `Stepper`,
  Chakra `steps`, WA `stepper`. GOV.UK has a task list instead (`task-list`, 101 SCSS). boxykit: NumberedList
  already counts `01`, `02`; a `boxy-steps` strip with `[aria-current="step"]` is 30 lines. Wait for an app.
- Stat. boxykit's Tile does more than daisyUI's or Chakra's. The one thing theirs have is a change line ("+12%"
  with an arrow, Chakra `Stat.UpIndicator`). A `delta` on Tile is 10 lines.
- Combobox. Basecoat `combobox.js` is 576 lines, `select.js` 465. boxykit's Dropdown covers a searched list. For
  suggestions on free text, `<input list>` with `<datalist>` works with `boxy-input` today and costs nothing.
  Customizable `<select>` is not Baseline; `select.css` already uses it under `@supports`. Do not build more.

## 4. Gaps inside what boxykit has

Checked against the code at `24ef57e`. Things already listed in next-things-to-improve.md are marked "NT n" and
not explained again; none of NT 2, 3, 4, 5, 8, 11, 12, 13, 18 or 19 has changed in 0.4.0.

| Component | Has | Missing, compared with the same component elsewhere |
|---|---|---|
| Button | looks accent, dark, outline; sizes normal, small, tiny; `pending`; `buttonClass()` | icon-only (`boxy-button-icon`, a square; 7+2 kits); full width (`boxy-button-wide`; daisyUI `btn-block`, Bulma `is-fullwidth`); a quiet look with no line (daisyUI `btn-ghost`, Basecoat `btn-ghost`); a danger look; a joined group (9+3 kits). SubmitButton takes no `size` or `className` (NT 13) |
| Input | `muted`, `invalid`, three sizes, an icon on the left | anything on the right: a unit, a clear button, a show-password button (12 kits have slots or addons; NumberInput's `unit` wrapper is the pattern to share); `type="file"`, `"date"` (part 3); a read-only look |
| Textarea | `invalid` | sizes; growing with its text: `field-sizing: content` is one line and newly Baseline (2026-06-16) |
| Select | native, three sizes, `invalid`, base-select under `@supports` | `multiple` is unstyled; `<optgroup>` not checked |
| Dropdown | search, `numbered`, icons, rings, `name` for forms | sizes (Input, Select and NumberInput have them, Dropdown does not); `invalid`; disabled options, groups, a way to clear (NT 11); multi-select (say no) |
| Field, Fields | a label; `full`; layouts stack, columns, row, aside | hint, error, a required mark (NT 12); the label under the control (blackbird 6, still open) |
| Checkbox, Radio, Switch, ChoiceList | `indeterminate`, `invalid`, `numbered`, Switch labels | a second line of description under a choice's label; a hint and error on ChoiceList; a horizontal ChoiceList |
| NumberInput | `min`/`max`, `from`/`to`, `step`, `unit`, sizes, slider | plus and minus buttons (the native ones are hidden); grouping of thousands. Fine to leave |
| ToggleGroup | one of a few, text labels | icons in options (`label` is a string); a disabled option; sizes; keyboard (NT 4); native props (NT 13) |
| Table | `numeric`, `foot`, clickable rows, a row that opens, `rowClassName`, `data-column` | a visible `<caption>` (only `aria-label`); sortable heads (`aria-sort` and a button in the `<th>`); a scroll wrapper for narrow screens (`boxy-table-wrap`: the table is `width: 100%` and overflows); a sticky head (daisyUI `table-pin-rows`); an empty row; a selection column; a compact size (daisyUI `table-xs` to `table-xl`). Muted rows (blackbird 8) go through `rowClassName`, no kit class |
| Modal | title, ✕, `actions`, Esc and backdrop close | sizes (still 50vw wide, at least 50vh tall: NT 3); a side variant (part 3); a variant that must be answered (`role="alertdialog"`, no backdrop close; 5+3 kits); `closedby` is not Baseline, the click handler stays |
| Toast, Toasts | title, count, actions; bottom right | tones (Alert has four, Toast none); a close button; showing, timing and stacking (NT 18); other corners (say no) |
| Alert, Empty | four tones, dark and light, a title | a close button; an actions slot; Empty with an icon, a title and an action (5 kits; shadcn `empty.tsx` is 103 lines) |
| Tag, TagList | outline, accent, dark; an icon; `title` | tones (the tokens exist, a Tag cannot use them; 11 kits have status colors); a removable tag (a ✕ button); a tag that is a link; a count badge (`boxy-toast-count` is one, private to Toast) |
| Nav | a strip of equal links, numbered; NavEnd | narrow screens: the links only shrink to "…"; no collapse, no scroll; a start slot for a name or logo; a vertical form. Bulma `navbar` (799 lines) has a burger and a collapsed menu for the phone |
| List, InteractiveList | bullets, numbers, a list of links with the current one | a row with a second line and something at the end (a Tag, a Mono date, a button): the row of every list-and-detail screen. shadcn and Basecoat `item` (50 CSS lines), Primer `ActionList`, daisyUI `list`. Links only: no button rows |
| ProgressRing, Spinner | two sizes | the bar (part 3); a number in the middle of a large ring; native props (NT 13) |
| Tile | looks, `wide`, ring, icon, `outOf`, `corner`, clickable with `pressed` | a tile that is a link (`href`): only `onClick`, so a dashboard tile cannot be a real link; columns and ratio (blackbird 9, still open); a change line (part 3) |
| LabelRows, LabelTile | `accent` row, `wide`, `missing` | an action at the end of a row (GOV.UK `summary-list__actions`: "Change") for review-then-edit screens |
| Text | Headline (levels 1 to 3, `ghost`), HeroNumber, Caption, Mono | a plain small heading for inside a Box or a Modal (SectionHeading is the big one); muted and small body text; a prose wrapper that gives lists, links and headings back inside long text (Bulma `content`, WA `prose.css`, Mantine `Typography`) |
| Stack | a column, five gaps | a row (part 3) |
| Icon | the `boxy-icon` class, `boxy-icon-large` | nothing; shipping no icons is right |

Still open from blackbird-findings.md after 0.4.0: 6 (label under the control), 9 (Tiles columns and ratio),
12 (code block), 13 (print). Shipped: 1 Stack, 2 and 3 Board, 4 NavEnd, 5 Fields, 7 unit, 8 numeric columns and
`foot`, 10 LabelRows, 11 Box.

## 5. Around the components

| What | Who has it (seen in the clone) | boxykit |
|---|---|---|
| A page per component: props, accessibility notes, do and don't | all; Primer keeps a `*.docs.json` beside each component, GOV.UK a whole guidance site | one page of examples; no props, no "when to use" (NT 20 suggests printing the JSDoc) |
| Theming guide, theme builder | Radix `theme-panel.tsx`; Mantine `colors-generator` package; Basecoat ships eight styles (`src/css/styles/*.css`); WA three themes and palettes; daisyUI named themes | a README paragraph. A guide is worth an afternoon: the ten tokens to change first, with one example theme. No builder |
| Figma kit | Primer ties Figma to code (`*.figma.tsx`); others keep kits outside the repo (not checked) | none. Not until someone asks |
| Blocks and starters | shadcn `apps/v4/registry/__blocks__.json` and `templates/`; RAC `starters/`; Chakra `apps/compositions`; Basecoat `src/templates` | none. Three example screens in the docs (a dashboard, a settings form, a list with detail) would also test the kit: blackbird-findings.md is what one real app found |
| CLI or copy-paste registry | shadcn `packages/shadcn`; Chakra `packages/cli` and `codemod` | not needed: one CSS file and an npm package; the docs already have Download CSS |
| For AI tools: `llms.txt`, MCP | shadcn `apps/v4/public/llms.txt` and an MCP; `@mantine/mcp-server`; Chakra `apps/mcp` and llms routes; Primer `packages/mcp`; RAC `packages/dev/mcp`; daisyUI `llms.txt` and `packages/blueprint`; WA `scripts/llms.js`. Seven of thirteen | `CLAUDE.md` is for contributors. An `llms.txt` built from `registry.ts` (each example's title, about line, HTML and class list) is cheap: `scripts/render-examples.tsx` already produces the parts |
| Changelog and migration notes | all; Primer `migrating.md`; Chakra codemods | has a changelog that marks breaking changes. Enough at 0.x |
| Visual regression tests | Primer (Playwright snapshots in `.playwright`), RAC (Chromatic), Base UI (`test/regressions`), GOV.UK (Puppeteer) | none (NT 16) |
| Browser support statement | Base UI and RAC `.browserslistrc`; GOV.UK documents it | only in the build script (NT 7); part 3 says what the floor should become |
| Right to left | 41 source files in Pico, Bulma, daisyUI and Basecoat use `:dir(rtl)` or `[dir=rtl]`; shadcn `direction.tsx`, Base UI `direction-provider` | none (NT 19) |
| Translated strings | GOV.UK `i18n.mjs` with plural rules; RAC `@internationalized` | strings as props, partly (NT 14) |
| Print | GOV.UK most of all; 17 source files across Pico, Bulma, GOV.UK, daisyUI and Basecoat have `@media print` | none (blackbird 13) |
| Forced colors | GOV.UK (8 files), daisyUI skeleton | none (NT 9) |
| Density | Radix `scaling`, sizes on every Mantine component | has an answer since 0.4.0: `--boxy-control` rescales every control |
| Icons | Primer Octicons, WA `icon`, Chakra `icons.tsx`; shadcn and Basecoat pick Lucide | `boxy-icon` and no set. Right |
| Charts | shadcn `chart.tsx` (Recharts), Basecoat `chart.js` (537 lines), Mantine and Chakra chart packages | ProgressRing only. Say no; a `--boxy-chart-1…5` color list is the most a kit this size should give |

## 6. Recommendation

The aim is few components. So the test for each addition: does it show up on most of these screens (dashboard,
form, settings, list and detail, auth), is it mostly CSS on a native element, and do nearly all kits have it.
In order:

| # | Add | Why | Cost |
|---|---|---|---|
| 1 | Field with `hint` and `error`, a required mark | every form and auth screen; today an error is a red line with no words. NT 12 | CSS 20, React 40; a context, so `"use client"` or an explicit `id` |
| 2 | Link, Divider, Kbd, Code, Visually hidden, Skip link | the reset takes links and markers away and nothing gives them back; the kit itself needs the hidden label | CSS 80 in all, no JS |
| 3 | Button: icon-only, wide, quiet and danger looks, a group | toolbars, table rows, the auth form's full-width submit, "Delete" in settings | CSS 40 |
| 4 | Tabs: link tabs and panel tabs | settings and detail screens; 12 of 13 kits; fixes ToggleGroup's keyboard on the way | CSS 50, React 60, `"use client"` for panels |
| 5 | Popover, then Menu on it | row actions and the user menu; 12 of 13 kits have a menu; gives Dropdown a box that is not clipped | CSS 80, no JS without `role="menu"`; needs Safari 17 |
| 6 | Details and its group | settings, filters, FAQ; 11 of 13; nothing but `<details name>` | CSS 45, no JS; needs Safari 17.2 |
| 7 | Progress bar (and Meter), Skeleton | loading and quota on dashboards; 12 and 9 of 13 | CSS 85, no JS |
| 8 | Table: caption, sortable heads, scroll wrapper, empty row; Pagination | the list screen; today a wide table overflows the page on a phone | CSS 60, React 80, no hooks |
| 9 | Modal: sizes, a side variant, a must-answer variant; Box head and foot | confirm dialogs and edit panels; NT 3 already asks for sizes | CSS 60, one prop each |
| 10 | A list row (two lines, something at the end), Tag tones, Toast tones | the list-and-detail screen and status everywhere; the tone tokens exist and only Alert uses them | CSS 60 |

Next after these, when an app asks: Tooltip (35 lines, with its limits), Breadcrumb (25), Avatar (30), Slider
as its own class (a move), file and date inputs (40), Container and a row Stack (15), the Nav on a phone.

With 1 to 10 the kit goes from 26 CSS files to about 38 and gains roughly 600 lines of CSS, and one new client
component (Tabs). Everything else stays server-renderable. The price is the browser floor: Safari 17.5 instead of
16.4, to be stated in the README.

Say no, on purpose:

- Date picker and calendar. Use `<input type="date">`, or three fields as GOV.UK does. Calendars are the largest
  component in every kit that has one.
- Combobox with remote data, multi-select, tags input. Basecoat's combobox and select scripts are a thousand
  lines together. Dropdown with search, and `<datalist>`, cover the common cases.
- Command palette, context menu, hover card, menubar, tree view. Application-shell parts; each needs a keyboard
  model of its own.
- Carousel, rating, color picker, OTP input, timeline, chat bubbles. Not on the five screens.
- Scroll area. Native scrollbars.
- A twelve-column grid and utility classes. Board, Tiles, Fields and Stack are the layout; the app owns the rest.
- An icon set, charts, a rich text editor, a data grid with virtual rows or resizable columns.
- A theme builder, a Figma kit, a CLI. Write the theming guide and `llms.txt` instead.
- Tooltips with rich content, toasts in four corners, tabs that scroll or overflow into a menu. Each doubles its
  component.
