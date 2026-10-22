# STEEP design system

Approved direction: user concept boards 2 and 4; boards 3 and 5 define journal, equipment and export. Board 1 informs typography and spacing.

## Product

A personal coffee ritual: discover a recipe → adapt your setup → guided brew → record your cup → share a poster. Community remains accessible as a secondary destination. Existing permissions, routes and data ownership remain intact.

## Genre and structure

Modern minimal with warm editorial photography. App: Workbench, narrow desktop sidebar, airy content, mobile bottom tabs. Recipe: photographic diptych, specs, method. Journal: master/detail. Equipment and coffee: photographic catalog. Studio: controls + poster canvas. Marketing: photographic split hero.

## Theme and typography

Canonical values live in `tokens.css`; the existing semantic CSS variables map to these in `app/steep.css`. Warm paper, near-black ink, muted gray, thin rules. Vermilion actions and active states. Arial/Helvetica Neue neutral grotesque for headings and UI; monospace reserved for technical labels. Roman headings, tight tracking, tabular timers. System fonts avoid font loading delays and layout shift. No glass or decorative gradients on app surfaces.

## Spacing and components

4px scale. 8px controls, 12px cards, pill for compact header action. Desktop content padding 42–56px, mobile 16–22px. Images use constrained aspect ratios. Primary actions have white text on accessible red. Secondary actions have outlined warm surfaces. Visible focus rings; content accessible without animation or JavaScript reveals.

## Motion

User explicitly prioritizes abundant, smooth motion. Route entrance 550ms; intersection card reveals 650ms, stagger up to 220ms; image hover 900ms; controls 180ms; phase changes 500ms. Conservative cubic-bezier easing. Animate transforms and opacity; progress uses scaleX. Active brew alone has a subtle breathing control and pour stream. No scroll hijacking; no perpetual motion on browsing screens. Animation observers disconnect and cancel on route change; timer ticks only while running. Reduced motion removes movement and loops. New content is visible before progressive animation enhancement.

## Data and interaction

No invented statistics, streaks, coffee statuses or tasting scores. Filters reflect available fields and actually filter records. Brew setup values scale step targets and carry through to the journal. Water numbers are targets, not scale measurements. Timer retains elapsed time across backgrounding and reload. Saved export options remain compatible.

## Exports

`tokens.css` is the portable CSS source. Existing semantic variables provide component compatibility. Tailwind v4 arbitrary properties consume the same variables. The export canvas uses explicit theme values because downloaded media must render independently of page styles.

### Integration formats

The CSS source of truth remains `tokens.css` (complete palette, typography, spacing, radii and motion). Tailwind v4 components reference these values directly, for example `bg-[var(--background)]` and `text-[var(--accent)]`.

Tailwind v4 mapping for a consumer project:

```css
@theme inline {
  --color-paper: var(--background);
  --color-ink: var(--text);
  --color-primary: var(--accent);
  --font-sans: var(--font-body);
  --spacing-md: var(--space-md);
}
```

DTCG mapping:

```json
{
  "color": {
    "paper": { "$value": "oklch(98% 0.009 80)", "$type": "color" },
    "ink": { "$value": "oklch(16% 0.005 60)", "$type": "color" },
    "accent": { "$value": "oklch(55% 0.22 29)", "$type": "color" }
  },
  "font": { "body": { "$value": "Arial", "$type": "fontFamily" } },
  "space": { "md": { "$value": "1.5rem", "$type": "dimension" } }
}
```

shadcn/ui mapping for a consumer project:

```css
:root {
  --background: oklch(98% 0.009 80);
  --foreground: oklch(16% 0.005 60);
  --primary: oklch(55% 0.22 29);
  --primary-foreground: oklch(100% 0 0);
  --muted: oklch(96% 0.012 80);
  --muted-foreground: oklch(47% 0.008 70);
  --border: oklch(89% 0.01 80);
  --input: oklch(89% 0.01 80);
  --ring: oklch(55% 0.22 29);
  --radius: 0.75rem;
}
```
