# Taskly — Design System

## Design Direction

**Domain:** Single-user personal task management.
**References:** Things 3 (spatial clarity, zero chrome), Todoist (category sidebar + task list split), Linear (tight typographic rhythm, keyboard-first).
**Principles:** Every pixel earns its place. Hierarchy through spacing, not decoration. The task list is the hero — the shell is invisible.
**Mood:** Calm focus. Slate-and-indigo. Never loud.

---

## Fonts

| Role | Family | Weights | CSS Variable |
|---|---|---|---|
| Headings / display | Outfit | 400 500 600 700 | `--font-display` / `font-display` |
| Body / UI | Plus Jakarta Sans | 400 500 600 | `--font-sans` / `font-sans` |
| Mono (timestamps, IDs) | JetBrains Mono | 400 500 | `--font-mono` / `font-mono` |

- Page titles (`h1`): `font-display text-2xl font-600 tracking-tight`
- Section headers (`h2`): `font-display text-base font-600`
- Body / task text: `font-sans text-sm font-400`
- Labels / metadata: `font-sans text-xs font-500 text-muted-foreground`
- Due dates: `font-mono text-xs`

---

## Color Palette

| Token | Light | Dark | Usage |
|---|---|---|---|
| `--primary` | indigo `oklch(0.51 0.22 271)` | `oklch(0.655 0.195 271)` | CTA buttons, active nav, checkboxes |
| `--background` | warm near-white `oklch(0.982 0.004 271)` | `oklch(0.138 0.018 261)` | Page canvas |
| `--card` | pure white `oklch(1 0 0)` | `oklch(0.185 0.018 261)` | Task cards, modals |
| `--muted` | `oklch(0.945 0.008 271)` | `oklch(0.240 0.020 261)` | Empty states, disabled rows |
| `--secondary` | soft lavender `oklch(0.935 0.038 271)` | `oklch(0.245 0.045 271)` | Category chips, tag pills |
| `--destructive` | rose `oklch(0.58 0.21 24)` | `oklch(0.67 0.19 24)` | Delete actions, overdue badges |

---

## App Shell

```
┌──────────────────────────────────────────┐
│  Sidebar (240px fixed)  │  Main content   │
│  bg: --sidebar          │  bg: --background│
│  border-r: --border     │                  │
└──────────────────────────────────────────┘
```

- **Sidebar width:** `w-60` (240px), fixed, not collapsible on desktop.
- **Header height:** None — no global top bar. Category name lives at top of main area as a `h1`.
- **Main content max-width:** `max-w-2xl mx-auto` — tasks are narrow by design.
- **Base spacing unit:** `4px` (Tailwind default). Use multiples: `p-4`, `gap-3`, `py-6`.
- **Elevation levels:**
  - L0 — page canvas: `bg-background`
  - L1 — sidebar: `bg-sidebar`
  - L2 — cards / task rows: `bg-card shadow-none border border-border`
  - L3 — modals / popovers: `bg-popover shadow-lg`

---

## Component Styling

**Task row:** `bg-card border border-border rounded-md px-4 py-3` with hover `bg-muted/50`. No shadow — border only.

**Checkbox:** Use `--primary` fill. Completed tasks get `line-through text-muted-foreground`.

**Category chip / tag pill:** `bg-secondary text-secondary-foreground rounded-full px-2.5 py-0.5 text-xs font-500`.

**Due date badge:**
- Default: `font-mono text-xs text-muted-foreground`
- Overdue: `text-destructive font-500`
- Today: `text-primary font-500`

**Sidebar nav item:**
- Default: `text-sm text-sidebar-foreground rounded-md px-3 py-2`
- Active: `bg-sidebar-accent text-sidebar-accent-foreground font-500`
- Hover: `bg-sidebar-accent/60`

**Buttons:**
- Primary: `bg-primary text-primary-foreground` — used only for "Add Task" / confirm actions.
- Ghost: `bg-transparent hover:bg-muted` — used for icon actions inside task rows.

**Radius:** `--radius: 0.5rem` (8px). Cards and inputs use `rounded-md`. Pills use `rounded-full`.

**Dividers:** `border-border` hairline. Never use shadow to separate content areas at L0–L1.
