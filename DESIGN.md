# Design

A living spec for how Mexican Train looks and feels. Tokens live in `src/index.css`; this file explains the intent behind them and is the reference for components (there is no in-app style guide). Update both together.

## Direction

Inspired by Image Format's [Magic Barbès 2024 "United" poster](https://fontsinuse.com/uses/60337/festival-magic-barbes-2024-poster): a three-color risograph print. Green, orange and pink inks sit flat on white paper, with big overlapping all-caps type and a gritty grain.

Principles:

- **Simple and bold.** Flat ink fills, big type, lots of paper. No outlines, drop shadows or ornament for its own sake.
- **Three inks.** Green, orange and pink do almost everything. Red appears only for errors.
- **Print, not screen.** Overlapping shapes overprint (`overprint`), one gradient (pink fading to orange, `text-riso` / `bg-riso`), and a fine grain over the whole page.
- **Legible.** Every text pairing meets WCAG AA (4.5:1). Ink-colored type on paper is reserved for display sizes, where 3:1 applies.
- **One system, two modes.** Dark mode is a deep green night with paper-colored type.

## Color

### Inks

Sampled from the poster.

| Ink    | Hex       | Token       |
| ------ | --------- | ----------- |
| Green  | `#18a455` | `primary`   |
| Orange | `#f46a14` | `secondary` |
| Pink   | `#f3849f` | `accent`    |
| Red    | `#e0302a` | `error`     |

### Base

| Token                        | Light                 | Dark                  | Use                                  |
| ---------------------------- | --------------------- | --------------------- | ------------------------------------ |
| `background`                 | `#fffdf7` paper       | `#0c1f15` night       | page                                 |
| `foreground`                 | `#0d3b23` deep green  | `#fffdf7` paper       | body text (12.4:1 / 16.9:1)          |
| `card`                       | `#ffffff`             | `#112a1d`             | raised surfaces                      |
| `muted` / `muted-foreground` | `#f1f2ea` / `#4a6656` | `#163323` / `#9bb3a5` | quiet fills and secondary text       |
| `border`                     | `#dfe3d6`             | `#234531`             | dividers and card edges              |
| `input`                      | `#4a6656`             | `#9bb3a5`             | control borders (≥ 3:1, WCAG 1.4.11) |
| `ring`                       | `#0f7a3d`             | `#4fcf86`             | focus rings                          |

### Tones

Each tone has four tokens: `X` (solid fill), `X-foreground` (text on the solid), `X-ink` (text or border on paper and on soft fills), `X-soft` (tinted fill). Use `bg-primary`, `text-primary-ink`, `bg-primary-soft`, and so on.

| Tone        | Maps to  | Meaning                     |
| ----------- | -------- | --------------------------- |
| `primary`   | green    | main action, brand          |
| `secondary` | orange   | alternate action            |
| `accent`    | pink     | highlight, celebration      |
| `neutral`   | deep ink | quiet or structural actions |
| `positive`  | green    | success, valid move         |
| `warning`   | orange   | caution, timer running low  |
| `error`     | red      | errors, destructive actions |
| `info`      | deep ink | notices, tips               |

Status tones reuse the inks to keep the palette to three colors, so always pair status color with an icon or a label. Solids take the deep green `#0a2e1b` as their foreground, except red, which takes white.

### Variants

Components that come in tones (Button, Badge, Alert, Toggle) take two props, `tone` and `variant`. `src/lib/tone.ts` maps both to classes: a `tone-*` utility sets `--tone`, `--tone-foreground`, `--tone-ink` and `--tone-soft`, and the variant classes read them.

| Variant    | Look                                      |
| ---------- | ----------------------------------------- |
| `solid`    | flat tone fill                            |
| `soft`     | tinted fill, ink-colored text             |
| `bordered` | transparent, 2px tone-ink border and text |
| `ghost`    | transparent until hover, which fills soft |

```tsx
<Button tone="secondary" variant="soft">Draw</Button>
<Alert tone="error"><CircleXIcon /><AlertTitle>Invalid move</AlertTitle></Alert>
```

### Categories

Identity colors for players and their trains, matched to riso ink shades and fixed across modes. Text on a category fill uses its `on-*` pair (≥ 4.5:1).

`tomato` · `tangerine` · `sunflower` · `lime` · `jade` · `lagoon` · `cobalt` · `grape` · `flamingo` · `bubblegum`

Use `bg-tomato text-on-tomato`, `fill-tomato`, and so on. They are declared with `@theme static`, so `var(--color-tomato)` also works in SVG attributes and inline styles. Assign players in list order so neighbors differ in hue.

## Print effects

- `overprint`: `mix-blend-mode: multiply` (`screen` in dark mode), so overlapping type and shapes darken where they cross.
- `text-riso` / `bg-riso`: the poster's pink-to-orange vertical gradient. Use it once per screen at most.
- Grain: a fixed noise layer over the page (`body::after` in `index.css`). Keep it subtle. It ignores pointer events.

## Typography

| Role                   | Face      | Stands in for | Use                                                      |
| ---------------------- | --------- | ------------- | -------------------------------------------------------- |
| Display `font-display` | Bungee    | Moore         | hero words, game codes, scores. All caps, leading ~0.85. |
| Heading `font-heading` | Righteous | Herbus        | headings, buttons, badges, labels. All caps.             |
| Body `font-sans`       | Figtree   | Elza          | everything you read: paragraphs, inputs, help text.      |

All three are free and self-hosted through Fontsource; the poster's own faces are commercial. Let display type be huge and let lines overlap, as on the poster.

## Shape

- Radius base `0.75rem`. Actions are pills (`rounded-full`); cards use `rounded-2xl`.
- Borders are 2px where they exist at all. Flat fills, with no drop shadows.
- The poster's pill-with-arrow is a good pattern for short statements: a bordered pill with an `ArrowRightIcon` between two words.

## Icons

- UI icons come from [Lucide](https://lucide.dev) (`lucide-react`, shadcn's default), chosen for its rounded caps and joins. Strokes are 2.5 globally to match the heavy type. In buttons, mark them with `data-icon="inline-start"` or `"inline-end"`, not size classes.
- Trains (`src/components/trains/train.tsx`) are as simple as possible: a solid body in the category color, a thin border and wheels in a darker shade of that color, and a white window. They have no stripes, stars or gradients, and take a `category` prop.

## Dark mode

The `.dark` class on `<html>` switches tokens. An inline script in `index.html` applies the stored choice (`localStorage.theme`) or the system preference before paint. The theme toggle sits in the header.

## Open questions

- Presenter (TV) mode type scale: how big does display type get at 10 feet?
- How many categories do we need? 10 covers a double-15 set with a spare. How is the shared Mexican train marked?
- Motion language: what suits a print look, and what does `prefers-reduced-motion` keep?
