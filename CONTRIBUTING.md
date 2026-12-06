# Contributing to VulZero Launch Roadmap & Core Workbench

Thank you for contributing! This guide covers local setup, coding conventions, and the pull request workflow.

## Development Setup

1. Ensure **Node.js 20+** and **npm 10+** are installed.
2. Fork the repository and clone your fork:
   ```bash
   git clone https://github.com/<your-username>/vulzero-launch-roadmap.git
   cd vulzero-launch-roadmap
   npm install
   ```
3. Copy the environment template if needed:
   ```bash
   cp .env.example .env
   ```
4. Start the full-stack development server (Express + Vite on port `3000`):
   ```bash
   npm run dev
   ```

## Code & UI Standards

- **TypeScript Strictness**: Keep all modules strongly typed with top-level imports. Run `npm run lint` (`tsc --noEmit`) before pushing.
- **Styling**: Use Tailwind CSS v4 utilities and CSS custom properties defined in `src/index.css` so every component works seamlessly across Light mode, Dark mode, and all surface palettes (defaulting to the **VulZero** obsidian/silver/amber brand palette).
- **Accessibility & Motion**:
  - Maintain WCAG AA contrast in both Light and Dark themes.
  - Pair status colors with text labels or icons (never convey meaning by color alone).
  - Respect `prefers-reduced-motion` for all GSAP and Framer Motion animations.
  - Use `tabular-nums` / `font-mono` for aligned metrics, deltas, and tables.
- **Responsiveness**: Verify layouts across mobile (`375px`), tablet (`768px`), laptop (`1024px`), and desktop (`1440px`) viewports without horizontal overflow.
- **Shared Calculations**: Keep project health and risk summary math centralized in `src/lib/projectHealth.ts` so UI widgets and exported PDF reports stay in sync.

## Verification Checklist

Before opening a Pull Request, run:

```bash
npm run lint
npm run build
```

Both commands must succeed with zero errors.

## Pull Request Process

1. Create a descriptive feature branch from `main` (e.g., `feat/pdf-risk-summary` or `fix/mobile-nav-wrap`).
2. Keep commits focused and well-scoped.
3. Include a brief description of what changed, how you tested it, and screenshots for visual updates.
