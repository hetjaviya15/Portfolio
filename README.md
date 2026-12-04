# Het Javiya’s developer portfolio

A single-page React and Vite portfolio. Framer Motion drives the project exhibition, section entrances and identity card. The site can be served as static files.

## Local development

Use Node.js 22.12 or later and npm. From this directory run:

```sh
npm ci
npm run dev
```

Vite prints the local URL. To check and preview a production build:

```sh
npm run lint
node --test tests/codingActivity.test.js
npm run build
npm run preview
```

## Connect the coding profiles

The configured public profiles are [Habibi.. on Codeforces](https://codeforces.com/profile/Habibi..) and [het_javiya on LeetCode](https://leetcode.com/u/het_javiya/). Edit either handle in `src/data/codingProfiles.js`. A blank handle leaves its chapter in the disconnected state. Both chapters show a calendar and contest history when those records are available.

- **Codeforces.** The portfolio reads the public user profile, contest ratings and paginated submissions from the official API. It counts distinct accepted problems across all submissions and groups recent attempts by UTC day. [Codeforces API](https://codeforces.com/apiHelp)
- **LeetCode.** The portfolio requests solved totals, the difficulty breakdown and submission counts for the configured handle from LeetCode User Stats. A separate public feed supplies contest history. The chart includes contests with a published rank. The streak is the longest run of active UTC days in the displayed 365 days. [LeetCode User Stats](https://leetcode-api-faisalshohag.vercel.app/) · [Contest API](https://github.com/tashifkhan/LeetCode-Stats-API)
- **Refresh.** Both chapters check their sources every 15 minutes while the page is visible and when a visitor returns to an overdue tab. The Refresh button requests an immediate check. Providers may cache responses. Each feed retains its last successful response in the visitor’s browser so an outage can show the previous data with its check time. Available feeds continue to render independently.

## Contact

The contact recipient and public profile URLs live in `src/data/socialLinks.js`. Visitors can copy it or open a prefilled email draft with a name, reply address, subject and message. Their mail application handles review and sending. Closing the composer preserves the draft in memory for the current visit. [Profile README](https://github.com/hetjaviya15/hetjaviya15)

To add direct delivery later, implement a server endpoint for the four composer fields, validate the payload server-side, add rate limiting, and keep the email-provider credential in server-side environment variables. Replace the mailto action in `ContactComposer` with a request to that endpoint. Report the provider’s actual acceptance or delivery status and keep the draft on errors.

## Project sources and media

`src/data/projects.js` defines archive entries, links, contribution notes, tags and the featured order. The three featured projects use real product material:

- **Safar** uses its Expo web renderer at a phone viewport. Its former APK link returned 404, so the available action opens the repository. The project details credit the Bali photograph and its license. [Safar](https://github.com/hetjaviya15/Safar)
- **PromptLint AI** uses an excerpt from the published v1.0.0 offline CLI running the command printed in the card. The npm registry confirmed the package. [PromptLint repository](https://github.com/hetjaviya15/PromptLint) · [npm package](https://www.npmjs.com/package/promptlint-ai)
- **SpendWise** shows the actual desktop renderer with a fresh local profile. [SpendWise](https://github.com/hetjaviya15/SpendWise)

The other archive entries use captures from CineMatch, Sifra, TradeCore and the original portfolio. TradeCore credits the upstream project and links to Het’s contributions. The previous café repository links and portfolio deployment returned 404. The café demos alone did not establish authorship, so they were left out. LinkedIn and the npm website restrict automated page reads. The LinkedIn destination was confirmed through the owner's README and the npm destination through registry metadata.

The untouched source portrait is `PHOTO-2026-11-13-00-30-45.jpg` at the repository root. The responsive crops are in `src/assets/profile/`. The project captures are in `src/assets/projects/`. The original resume remains downloadable through the hero.

## Redesign file inventory

| Change | Files |
| --- | --- |
| App, metadata and shared styling | `src/App.jsx`, `src/App.css`, `src/index.css`, `index.html`, `public/favicon.svg`, `README.md` |
| Updated section components | The matching JSX and CSS files in `src/components/About/`, `Contact/`, `Footer/`, `Hero/`, `Journey/`, `Navbar/`, `Projects/` and `Skills/`, plus `src/components/Magnetic/Magnetic.jsx` |
| New presentation components | `src/components/shared/SectionHeading.jsx`, `src/components/Projects/ProjectCard.jsx`, `src/components/Projects/ProjectArchive.jsx`, `src/components/Journey/ActivityCharts.jsx` |
| New data and tests | `src/data/technologies.js`, `projects.js`, `socialLinks.js`, `codingProfiles.js`, `codingActivity.js`, `tests/codingActivity.test.js` |
| New portrait crops | `src/assets/profile/profile-portrait.webp`, `profile-mobile.webp` |
| New project captures | `src/assets/projects/safar-onboarding.webp`, `spendwise-dashboard.webp`, `cinematch-menu.webp`, `sifra-banner.webp`, `tradecore-landing.webp`, `portfolio-original.webp` |
| Removed | `src/components/Education/Education.jsx`, `src/components/Education/Education.css`, `src/assets/react.svg`, `src/assets/vite.svg`, `src/assets/hero.png`, `public/icons.svg` |

## Verification

The production build, ESLint and data-adapter tests passed. Browser verification used isolated desktop Chrome with 1920, 1440, 1280, 1024, 768, 390 and 320 pixel viewports. The checks covered loader exit, portrait framing, toolkit keyboard selection, forward and reverse project travel, a native touch gesture, archive search and filtering, Escape dismissal, mobile navigation, email-draft validation and encoding, reduced motion, chart keyboard controls, failed-load recovery and the footer's return-to-top link. No uncaught browser exceptions occurred.

The populated-chart and retry checks used temporary browser fixtures. No test statistics ship in the portfolio. The OS email-client handoff was intercepted after the app composed the URL, and no email was sent. Physical iPhone and Android hardware were outside the browser test.

## Creative motion and interaction upgrade

Press **⌘ K** or **Ctrl K**, or use the command button in the navbar. The palette offers section and profile navigation, the project archive, the developer terminal and a pause control for ambient motion. The footer also opens both tools. In the terminal, `help` lists its predefined commands. The terminal stores its history for the open session.

The home editor exposes four read-only files with arrow-key navigation and full-file copying. The About card flips on request, and its reverse side supplies developer interests and public profile links. The marquee includes the 21 tools in the blueprint plus nine technologies from the project catalog. The blueprint lists projects only when their technology tags match.

Featured previews open project details. The archive preserves search and category selection when returning from a detail, and its views support browser Back and Forward. The Personal Portfolio detail compares a genuine earlier hero capture with the updated homepage. Its native range control supports dragging and keyboard adjustment.

Each coding platform has its own calendar and rating history. A selected UTC day highlights an available contest on that date. A rating-update timestamp alone does not identify a contest day. A date field provides a larger alternative to individual calendar cells on touch screens.

The canvas draws the resting grid once per resize and repaints individual tiles around the pointer. The archive and command workspace load on demand. The marquee pauses offscreen, during focus or hover, and behind a modal. Native dialogs manage background interaction and keyboard focus. The approved light palette remains the site theme. Existing public profile handles and the email draft handoff supply all configuration for this upgrade.

### Changed files

Paths in the section table are relative to `src/components/`.

| Area | Modified files | New files |
| --- | --- | --- |
| App and documentation | `src/App.jsx`, `src/App.css`, `README.md` | |
| Shared motion | `src/motion/settings.js`, `src/motion/motion.css`, `src/motion/Surface.jsx` | `src/motion/TextScramble.jsx`, `src/motion/KineticTypography.jsx`, `src/motion/useDialog.js` |
| Technology data and media | `src/data/technologies.js` | `src/assets/projects/portfolio-current.webp` |

| Section | Modified files | New files |
| --- | --- | --- |
| Home | `Hero/Hero.jsx`, `Hero/Hero.css`, `Hero/CodeEditor.jsx` | `Hero/DotGrid.jsx` |
| About | `About/About.jsx`, `About/About.css` | |
| Tech stack | `Skills/Skills.jsx`, `Skills/Skills.css` | `Skills/TechnologyMarquee.jsx` |
| Projects | `Projects/Projects.jsx`, `Projects/Projects.css`, `Projects/ProjectCard.jsx`, `Projects/ProjectArchive.jsx` | `Projects/useProjectNavigation.js`, `Projects/PortfolioComparison.jsx`, `Projects/PortfolioComparison.css` |
| Coding Journey | `Journey/Journey.jsx`, `Journey/Journey.css`, `Journey/ActivityCharts.jsx` | |
| Contact | `Contact/Contact.jsx`, `Contact/Contact.css` | |
| Navigation and footer | `Navbar/Navbar.jsx`, `Navbar/Navbar.css`, `Footer/Footer.jsx`, `Footer/Footer.css` | |
| Shared components | `shared/SectionHeading.jsx`, `Magnetic/Magnetic.jsx` | |
| Command workspace | | `Workspace/Workspace.jsx`, `Workspace/DeveloperTerminal.jsx`, `Workspace/Workspace.css` |

Vite generates the production files under `dist/`. This upgrade uses the project's existing React, Framer Motion and React Icons dependencies.

### Upgrade verification

ESLint, the Vite production build and all six coding-activity adapter tests passed. The production browser pass covered widths of 1920, 1440, 1280, 1024, 768, 390 and 320 pixels, with zero document overflow at each width. Keyboard and touch checks covered editor tabs and copying, card flipping, marquee pausing, project previews, gallery swiping, archive filtering, the comparison handle, browser history, focus restoration, command execution, terminal history and completion, form validation, and reduced motion. Chrome reported no uncaught exceptions.

The live check on December 4, 2026 returned both submission calendars and four LeetCode rating records. Codeforces returned an empty rated-contest history. A separate browser profile supplied temporary data to exercise both populated chart pairs, including the date match, no-match, ripple and period controls. Browser emulation covered touch behavior. Physical devices and other browser engines were outside this verification.
