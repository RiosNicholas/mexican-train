# Design

A living spec for how Mexican Train looks and feels. Tokens live in `src/index.css`; this file explains the intent behind them. Update both together.

## Direction

Inspired by Image Format's [Magic Barbès 2024 "United" poster](https://fontsinuse.com/uses/60337/festival-magic-barbes-2024-poster): a three-ink risograph look with emerald green, hot orange and bubblegum pink on warm paper. Where inks overprint they make a deep forest green. Type is huge, chunky and all caps, set inside pills, stars and arrows.

Principles:

- **Loud but legible.** Big color fields and big type, and every text pairing still meets WCAG AA (4.5:1).
- **Ink outlines.** Solid shapes carry a 2px outline and a hard offset "pop" shadow, like a misregistered print. Avoid soft blurred shadows and gradients-for-depth.
- **Round and chunky.** Pills for actions, generous radius on surfaces, thick strokes on icons.
- **One system, two modes.** Dark mode is forest night with paper-colored type, not a gray inversion.

## Color

### Base

| Token                        | Light                 | Dark                  | Use                                                      |
| ---------------------------- | --------------------- | --------------------- | -------------------------------------------------------- |
| `background`                 | `#fffaf0` paper       | `#071f16` night       | page                                                     |
| `foreground`                 | `#0c3324` ink         | `#fffaf0` paper       | body text (13.3:1 / 17:1)                                |
| `card`                       | `#ffffff`             | `#0e2e21`             | raised surfaces                                          |
| `muted` / `muted-foreground` | `#f3ecdc` / `#4f6b5d` | `#123a2a` / `#9db5a8` | quiet fills and secondary text                           |
| `border`                     | `#e0d6c0`             | `#1f4a37`             | dividers (decorative only)                               |
| `input`                      | `#3d5a4c`             | `#9db5a8`             | control borders (≥ 3:1, WCAG 1.4.11)                     |
| `ring`                       | `#0b7a43`             | `#5fdc97`             | focus rings                                              |
| `outline`                    | `#071f16`             | `#fffaf0`             | outlines on solids and illustrations                     |
| `pop`                        | ink                   | paper                 | hard offset shadow color (`shadow-pop`, `shadow-pop-sm`) |

### Tones

Each tone has four tokens: `X` (solid fill), `X-foreground` (text on the solid), `X-ink` (text or border on background and soft fills), `X-soft` (tinted fill). Use `bg-primary`, `text-primary-ink`, `bg-primary-soft`, and so on.

| Tone        | Solid               | Meaning                     |
| ----------- | ------------------- | --------------------------- |
| `primary`   | emerald `#17ad62`   | main action, brand          |
| `secondary` | orange `#ff6a1a`    | alternate action, energy    |
| `accent`    | bubblegum `#ff8ec2` | highlight, celebration      |
| `neutral`   | ink `#0c3324`       | quiet or structural actions |
| `positive`  | jade `#12b886`      | success, valid move         |
| `warning`   | sunflower `#ffc21a` | caution, timer running low  |
| `error`     | red `#dc1f2b`       | errors, destructive actions |
| `info`      | cobalt `#2f4bff`    | neutral notices, tips       |

Rule of thumb: bright fills take the night-green foreground `#071f16`, and blue and red fills take white. Positive is jade rather than emerald, so success stays distinct from the primary brand green; always pair status color with an icon or label.

### Variants

Components that come in tones take two props: `tone` (above) and `variant`. `src/lib/tone.ts` maps both to classes. A `tone-*` utility sets `--tone`, `--tone-foreground`, `--tone-ink` and `--tone-soft`, and the variant classes consume them, so a cva needs 8 + 4 entries instead of 32 compound variants.

| Variant    | Look                                             |
| ---------- | ------------------------------------------------ |
| `solid`    | tone fill, ink outline, pop shadow where it fits |
| `soft`     | tinted fill, ink-colored text                    |
| `bordered` | transparent, 2px tone-ink border and text        |
| `ghost`    | transparent until hover, which fills soft        |

### Categories

Identity colors for players, their trains and anything else that needs "whose is this". They are fixed across modes and always sit inside an `outline` stroke (ink in light, paper in dark), so the fill does not need to contrast with the page. Text placed on a category fill uses its `on-*` pair (≥ 4.5:1).

`tomato` · `tangerine` · `sunflower` · `lime` · `jade` · `lagoon` · `cobalt` · `grape` · `flamingo` · `bubblegum`

Use `bg-tomato text-on-tomato`, `fill-tomato`, and so on. They are declared with `@theme static`, so `var(--color-tomato)` also works in SVG attributes and inline styles. Order matters: assign players in list order so neighbors differ in hue.

## Typography

| Role                   | Face              | Fallback  | Use                                                                    |
| ---------------------- | ----------------- | --------- | ---------------------------------------------------------------------- |
| Display `font-display` | Moore (OTT)       | Bungee    | hero words, game codes, scores. All caps, tight leading.               |
| Heading `font-heading` | Herbus (OTT)      | Righteous | headings, buttons, badges, labels. All caps (Herbus has no lowercase). |
| Body `font-sans`       | Elza (Blackletra) | Figtree   | everything you read: paragraphs, inputs, help text.                    |

Moore, Herbus and Elza are commercial. Each stack names them first, so they take over once licensed files are added with `@font-face` (for example under `public/fonts/`). Until then the free fallbacks from Fontsource render.

## Shape and depth

- Radius base `0.75rem`. Actions are pills (`rounded-full`); cards use `rounded-2xl`.
- Borders are 2px. Solids get `border-outline`; the outline drops away in dark mode, where fills already stand out against night.
- `shadow-pop` (4px hard offset) on primary surfaces and solid buttons. On press, translate by the offset and drop the shadow so the element "prints" onto the page.

## Icons

- UI icons come from [Radix Icons](https://www.radix-ui.com/icons) (`@radix-ui/react-icons`, 15×15 grid). In buttons, mark them with `data-icon="inline-start"` or `"inline-end"`, not size classes.
- Game illustrations such as trains are custom SVGs in `src/components/trains/`. They use a bold ink outline, flat category fill and no gradients, and they take a `category` prop.

## Dark mode

The `.dark` class on `<html>` switches tokens. An inline script in `index.html` applies the stored choice (`localStorage.theme`) or the system preference before paint.

## Open questions

- Presenter (TV) mode type scale: how big does display type get at 10 feet?
- How many categories do we need? 10 covers a double-15 set with a spare. Does the Mexican train get its own striped treatment?
- Motion language: how much bounce suits the poster style, and what does `prefers-reduced-motion` keep?
- Licensed font files: which weights do we buy, and do we use Elza's variable axes?
