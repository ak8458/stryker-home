# Stryker homepage

Adobe Edge Delivery Services implementation of the Stryker homepage.

## Environments
- Preview: https://main--stryker-home--ak8458.aem.page/
- Live: https://main--stryker-home--ak8458.aem.live/

## Documentation

Before using the aem-boilerplate, we recommend you to go through the documentation on https://www.aem.live/docs/ and more specifically:
1. [Developer Tutorial](https://www.aem.live/developer/tutorial)
2. [The Anatomy of a Project](https://www.aem.live/developer/anatomy-of-a-project)
3. [Web Performance](https://www.aem.live/developer/keeping-it-100)
4. [Markup, Sections, Blocks, and Auto Blocking](https://www.aem.live/developer/markup-sections-blocks)

## Installation

```sh
npm i
```

## Linting

Use a Node.js release supported by the installed Stylelint version (currently
Node 22.22.2+, 24.15.0+, or 26+). Older Node 20 releases cannot run the CSS linter.

```sh
npm run lint
```

## Fragments

A standalone paragraph linking to `/fragments/...` becomes a Fragment block.
It loads through the normal EDS section/block lifecycle, so its decoration is
awaited before the containing section finishes loading. Fragment links within
prose remain links. Explicit Fragment blocks also accept absolute preview URLs;
the path is loaded from the current content origin. Failed fragment loads are
reported in the console and retain the authored link.

## Hero

The hero media is hidden below 600px, leaving only the text and call to action.
Tablet and desktop retain the image.

## Sticky navigation

Use a **Sticky Nav** block for in-page navigation links. Its block name is
`sticky-nav`; update existing navigation block headings in authored content
to **Sticky Nav** and preview/publish the content separately.

Author two cells per row: the navigation label on the left and the target
section ID on the right, for example `Our focus | #our-focus`.
In the destination section's **Section Metadata** table, add an `id` row
with `#our-focus` as its value. IDs may be authored with or without the leading
`#` and must be unique, without whitespace. Navigation scrolls to the section's
top, compensating for the first block's top padding and leaving a 20px gap below
the sticky bar, rather than targeting its heading. This replaces the default
section scroll offset without changing section padding.
For Explore and Top, use `#top` and author `id | #top` on the first section.
Existing single-cell hash links remain supported.
The sticky navigation is hidden below 900px and reserves no space on mobile.

## Header

The header block loads `/nav` (or the page's `nav` metadata path) without a
nested block table. Author plain sections in this order: linked logo or
`:header-logo:` icon, utility link list, country/language links, search link,
primary navigation list with nested submenu lists, and audience information.
The icon requires `/icons/header-logo.svg`. Top-level labels with submenus
become buttons that expand on click; their destination links remain in the
submenu. Items without submenus remain normal links. Navigation controls
show a gray background on hover and keyboard focus.
Keep submenu columns as separate nested lists. Lists before the first plain-text
group heading use bold overview links; the heading and following business columns
use bold headings and regular links. Without a group heading, all links are bold.
The header switches to its mobile layout below 900px. From 900px it uses a
compact desktop utility row, with the full-sized logo and search at 1200px.
Header styles are mobile-first: mobile layout and menu states are the base,
with minimum-width overrides at 900px and 1200px.
Search submits to `https://www.stryker.com/us/en/search.html` using the `q`
query parameter, matching the live site. The search section remains in the
authored fragment to preserve section order; its link does not override this destination.

## Footer

The footer block loads `/footer` (or the page's `footer` metadata path).
Author the footer page as three plain sections: copyright and legal links,
social image links, then secondary links. No nested block table is needed.
List social links as YouTube, Facebook, LinkedIn, Instagram; they display in
reverse order to match the design.

## Design tokens

The `:root` in [styles/styles.css](styles/styles.css) is the source of truth
for the site's design tokens. Block styles consume these variables instead of
introducing their own color, type, or spacing scales. Existing shades and
responsive sizes are preserved; this is not a visual redesign.

All links, including button-style links, use Futura via `--heading-font-family`.
Body copy continues to use `--body-font-family`.

| Category | Tokens and usage |
| --- | --- |
| Base colors | `--color-black`, `--color-white`, and `--color-gray-*` |
| Brand colors | `--brand-yellow`, `--brand-yellow-dark`, `--brand-green`, `--brand-blue`, `--brand-purple`, and named hover/accent shades |
| Semantic colors | Prefer `--background-color`, `--text-color`, `--text-color-muted`, `--link-color`, `--border-color`, and their role-specific variants |
| Fonts | `--body-font-family`, `--heading-font-family`, `--font-weight-*`, `--line-height-*`, and `--letter-spacing-*` |
| Font sizes | Prefer `--body-font-size-*`, `--heading-font-size-*`, `--label-font-size`, `--badge-font-size`, and `--card-heading-font-size`; `--font-size-*` holds fixed pixel sizes |
| Fluid headings | `--headline-font-size`, `--hero-font-size`, `--feature-heading-font-size`, and `--metric-font-size` |
| Spacing | `--space-1` is 4px; `--space-2` is 8px, `--space-6` is 24px, etc. Fractional steps such as `--space-2-5` (10px) support compact UI |
| Layout | `--content-max-width` and its `-wide`/`-narrow` variants, `--section-gutter`, and the navigation/scroll-offset tokens |
| UI details | `--border-width-*`, `--radius-*`, `--shadow-*`, `--icon-size-*`, `--control-size`, and carousel/motion tokens |

Font-size suffixes denote pixels; line-height suffixes denote percentages
(`--line-height-150` is unitless `1.5`). Body text roles and the shared section
gutter adapt at 900px. Fixed sizes such as card descriptions do not change with
the responsive body roles.

For example:

```css
main .example {
  padding: var(--space-10) var(--section-gutter);
  background: var(--background-color);
  color: var(--text-color);
  font-size: var(--body-font-size-m);
  gap: var(--space-6);
  border: var(--border-width-thin) solid var(--border-color);
}
```

Use `calc(-1 * var(--space-6))` for negative spacing. Component custom properties
such as `--cards-gap` should reference shared tokens when they represent a shared
design value. Keep genuinely one-off image dimensions, grid proportions, optical
adjustments, and decorative geometry local; do not add a global token for every
number. Zero, percentages, `auto`, and structural values need no token.
The responsive layout tiers are mobile below 600px (base styles), tablet at
600px, desktop at 900px, and large desktop at 1200px. Blocks only add a tier
override when their layout needs one.
Media-query breakpoints (600px, 900px, and 1200px) remain literals because native CSS
variables cannot be used in media conditions. Font-face descriptors also remain
literal because they do not support custom properties.

[scripts/colors.js](scripts/colors.js) maps authored color names to
`--label-color-*` variables, shared by card labels and digital innovation metrics.
Changing those tokens updates both, including already decorated content.
The older `--brand-teal` name remains an alias for `--brand-green`.
Stylelint rejects literal colors and fixed pixel/rem font sizes in block CSS;
add or reuse a shared token instead.

## Images and MP4 media

Any image/media slot can also use a standalone link to a published `.mp4` file,
including Cards, Columns, Hero, and Digital Innovation. Paste the URL
into the cell where you would normally place an image, keeping the URL itself
as the link text. No block variant is needed. Images and videos can be mixed
in the same block.

The shared [media helper](scripts/media.js) converts these links before each
block's decorator runs, but after the standard block-cell paragraph wrapping.
It also runs for fragments, including header/footer fragments. Relative media
URLs are resolved against the fragment's path. Labeled links such as "Watch
video" or "Download", explicit download links, and links embedded in prose
stay normal links. URL queries and uppercase `.MP4` extensions are supported.

Videos show a paused frame initially. Hover the media to play; moving away
pauses it. In Cards, hovering anywhere on an individual card plays its video;
moving between its media and text does not pause it. Cards have no visual hover
effect. Hero and Digital Innovation videos respond to hover over their whole
block, including when moving between text and media. Playback is muted, looping,
and inline. Keyboard focus also plays
the preview; blur or Escape pauses it. Enter/Space or a tap toggles playback.
With reduced motion enabled, hover/focus does not start playback; activation
is still available for foreground media. Offscreen videos and videos in hidden
tabs pause automatically. Decorative backgrounds are excluded from keyboard
navigation.

The video uses the same dimensions and cropping as the image slot, without
image optimization parameters. A loading/playback failure logs a console
warning and restores the authored MP4 link so visitors can open it directly.
These previews are for image-like visual media; use a dedicated accessible
player with captions for videos whose narration or audio conveys content.

For new blocks, use `MEDIA_SELECTOR` from the shared helper when locating media,
and include `.video-preview` alongside `picture` in media-wrapper CSS. The
shared video styles handle the inner video. Use `setVideoHoverTarget` when
a background/hero needs the whole block to act as its hover target.

## Headline and card blocks

Use a separate `Headline` block immediately before `Cards` in the same section.
The headline has one row with two cells:

| Headline | |
| --- | --- |
| **Our focus** followed by the section heading (for example, an H2) | Description and optional link |

The bold paragraph becomes the yellow badge above the heading. The description
appears on the right with a yellow top border, or below the title on mobile.
The description cell and badge are optional.

Every row in `Cards` is a card, with an optional image in the first cell and
content (optional label, heading, description, and link) in the second cell.
Text-only cards can use a single cell. The optional third cell configures the
card label color; any further content cells are combined in authored order.
Section titles belong in `Headline`, not the first card row.
The first bold paragraph is the card label and uses the same typography in every
variant. Labels are 11px, card titles are 22px, and descriptions are 14px.
Capitalization is preserved as authored.

### Card label colors

Add an optional third column to any Cards variant:

| Image | Card content | Label color |
| --- | --- | --- |
| Image | Bold label, heading, description, and link | `blue` |

Supported values are `blue` (`--label-color-blue`), `purple` (`--label-color-purple`),
`green` (`--label-color-green`), and `yellow` (`--label-color-yellow`). Names are case-insensitive
and surrounding whitespace is ignored. Leave the cell blank or omit it to keep
the neutral label color. Unsupported names produce a console warning and keep
the neutral color. Configuration text is not displayed on the card.

Only the first bold paragraph changes color, not the H3, description, link,
or date. For a text-only card with a color, leave the first image cell empty,
put the content in the second cell, and put the color in the third.

### Card image hover

To opt a card into image zoom, type `zoom` on its own line above the image in
the first cell. Keep the content and optional label color in their usual cells.
The keyword is case-insensitive and is removed from the rendered card.

Only marked images zoom slightly when the card is hovered or a link inside it
receives focus. The image stays clipped within its frame. Unmarked images and
video playback are unchanged. Zoom is disabled on devices without hover and
when reduced motion is requested.

### Cards variants

| Authored block name | Desktop layout |
| --- | --- |
| `Cards (4 Card Grid)` | Four vertical cards per page (also the default for `Cards`) |
| `Cards (3 Card Grid)` | Three shorter vertical cards per page, with a reduced minimum content height |
| `Cards (Horizontal)` | Two cards per page, with each image beside its text |

The grid variants share the same base card styling. All variants show two cards
per page on tablet (600-899px) and one on mobile (below 600px); horizontal cards
stack their image above the text below 900px.

The carousel activates only when the authored card count exceeds the visible
capacity. Otherwise, arrows and dots are hidden. Each dot represents one page
of cards: six cards in the three-card desktop variant have two dots, seven have
three. Navigation advances by a full group; the final page is aligned to the
last card when the group is incomplete. Pagination updates when the screen
size changes. Enabled arrows are yellow/black, and there is a 25px gap between
the arrow buttons and cards.

Rename existing authored `Product Categories` and `News Cards` blocks to
`Cards (4 Card Grid)`, `Featured Products` to `Cards (3 Card Grid)`, and
`Career Cards` to `Cards (Horizontal)`. Keep the card rows and separate
`Headline` blocks unchanged, including heading text/levels and anchor IDs.
The four old block names are no longer supported.

### Automatic card metadata

No `with-dates` variant is needed. In any Cards layout, a nonempty plain paragraph
immediately after the bold label appears beside that label. A heading, another
bold paragraph, a link, or an image does not trigger this layout.
Cards with this metadata row use a regular-weight body-font H3.
Keep one row per card and the image in the first cell. In the content cell,
author these as separate elements, in this order:

1. **Press release** (bold label; other labels such as **Media** also work).
2. `16-Jul-2026` (plain text, displayed exactly as authored).
3. The card title, formatted as Heading 3.
4. An optional description.
5. The CTA link, for example `Read`, in its own paragraph.

The label appears on the left and the date on the right above the heading.
Do not type HTML such as `<time>` into the document, and do not put the label
and date in the same paragraph. If the date is omitted and the heading directly
follows the label, the label stays above the heading.

## Digital innovation

Author `Digital Innovation` with the following rows:

1. **Background:** one merged cell containing the decorative background image.
   Leave this row empty if no background is needed.
2. **Content:** left cell contains the bold badge paragraph, H2, and description;
   right cell contains the foreground image and CTA link in separate paragraphs.
3. **Stats:** each remaining row contains the stat, its color, and its bar fill:

| Stat | Color | Bar fill |
| --- | --- | --- |
| **$2.1B+** Invested in R&D | blue | 75% |
| **12,000+** Global patents | purple | 90% |
| **75+** Countries deployed | green | 60% |

In the first cell, bold only the numeric value; keep the label as normal text.
Colors use the same `blue`, `purple`, `green`, and `yellow` palette as Cards
and apply only to the bold value. Bar fills accept 0-100%, including decimals;
the `%` suffix is optional. Every bar has a yellow filled segment and a gray
remainder. Configuration cells do not appear in the rendered content.

An omitted color keeps the value neutral. An omitted bar fill hides that bar.
Invalid colors and percentages generate console warnings; invalid percentages
do not render a bar. Additional stat rows wrap into the responsive metrics grid.
The background is decorative and does not change the foreground image or CTA.
The original single-row layout remains supported while content is migrated.

## Local development

1. Create a new repository based on the `aem-boilerplate` template
1. Add the [AEM Code Sync GitHub App](https://github.com/apps/aem-code-sync) to the repository
1. Install the [AEM CLI](https://github.com/adobe/helix-cli): `npm install -g @adobe/aem-cli`
1. Start AEM Proxy: `aem up` (opens your browser at `http://localhost:3000`)
1. Open the `stryker-home` directory in your favorite IDE and start coding :)
