## Get Syncd v0.5.0 - Material 3 Design System & Studio Themes

Get Syncd v0.5.0 upgrades the entire desktop interface with Google's official **Material 3** (`@material/web`) component system, a harmonized **Dark Studio / Light Studio** tonal surface system, refined typography, and crisp motion feedback.

---

### What's New

#### 1. Official Material 3 Design Language (`@material/web`)
- Native Material 3 buttons (`md-filled-button`, `md-filled-tonal-button`, `md-outlined-button`, `md-text-button`, `md-icon-button`), filter chips (`md-filter-chip`), switches (`md-switch`), zoom slider (`md-slider`), tactile ripples (`md-ripple`), and indeterminate linear progress bars (`md-linear-progress`).
- Strict Material 3 corner-radius scale (`6px` clips, `8px` chips/inputs, `16px` surface cards, `28px` dialogs, `full` pills) and tonal surface elevation ladder (`surface-container-lowest` through `surface-container-highest`).

#### 2. Dark Studio & Light Studio Modes
- Instant theme toggle in the top app bar (`Sun` / `Moon`) persisted automatically across launches.
- Calibrated neutral dark charcoal surfaces for dimly lit grading suites and crisp alabaster-slate surfaces for bright rooms, paired with a singular warm cinema-amber primary accent.

#### 3. Typography & Iconography Polish
- Upgraded UI font from `Inter` to self-hosted **Outfit** paired with **JetBrains Mono** (`tabular-nums`) for SMPTE timecodes, commit SHAs, and local file paths.
- Replaced all hand-rolled SVGs and raw Unicode symbols with uniform-weight **Phosphor Icons** (`@phosphor-icons/react`).

#### 4. Motion, Dialogs & Loading States
- Emphasized Material 3 transitions powered by `motion/react` with full `prefers-reduced-motion` support (`MotionConfig reducedMotion="user"`).
- Spring-animated active project tab indicator, smooth Material 3 `28px` dialogs, inverse-surface Snackbar notifications, and skeleton shimmer loaders when switching cuts.
- Redesigned 5-step First-Run Wizard with Material 3 progress bar and switches.

---

### Downloads

| OS / Architecture | Package | Description |
| :--- | :--- | :--- |
| **macOS (Apple Silicon)** | `Get Syncd_0.5.0_aarch64.dmg` | Native DMG installer for M1/M2/M3/M4 Macs |

*Windows and Linux builds are generated automatically by GitHub Actions CI for tagged releases.*
