<div align="center">

# Het. Developer Portfolio

**Projects, tools and coding practice of Het Javiya, a Computer Science and AI student.**

[Live site](https://hetjaviya-portfolio.vercel.app/) · [GitHub](https://github.com/hetjaviya15) · [LinkedIn](https://www.linkedin.com/in/het-javiya-4a2263380/) · [Email](mailto:hetjaviya08@gmail.com)

</div>

## Highlights

- **The Dot loader.** The dot in `Het.` drops onto the loading bar, fills it, then grows into the website.
- **Code editor hero.** Browse and copy files that introduce me.
- **Command palette.** Press `⌘ K` or `Ctrl K` to jump around the site or open the developer terminal.
- **Project archive.** Search and filter projects, then open their details.
- **Live coding journey.** Activity and contest charts from Codeforces and LeetCode.
- **Accessible motion.** Respects the "reduce motion" setting.

## Featured projects

| Project | What it does | Built with |
| --- | --- | --- |
| [Safar](https://github.com/hetjaviya15/Safar) | Turns a trip idea into an editable day-by-day plan | React Native, Expo, TypeScript, Supabase, Groq |
| [PromptLint AI](https://github.com/hetjaviya15/PromptLint) | Flags vague prompts before they reach a model ([npm](https://www.npmjs.com/package/promptlint-ai)) | JavaScript, Node.js |
| [SpendWise](https://github.com/hetjaviya15/SpendWise) | Local-first desktop ledger for income and expenses | Electron, React, Vite |

## Tech stack

React 19 · Vite · Framer Motion · React Icons · Vercel Analytics · deployed on Vercel

## Run it locally

You need Node.js 22.12 or later.

```sh
git clone https://github.com/hetjaviya15/Portfolio.git
cd Portfolio
npm ci
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm run build` | Create the production build |
| `npm run preview` | Preview that build |
| `npm run lint` | Check code style |
| `node --test tests/codingActivity.test.js` | Test the coding activity adapters |

## Make it yours

| To change | Edit |
| --- | --- |
| Projects | `src/data/projects.js` |
| Social links and email | `src/data/socialLinks.js` |
| Codeforces and LeetCode handles | `src/data/codingProfiles.js` |
| Tech stack | `src/data/technologies.js` |
| Loader speed | Timing values at the top of `src/components/Loader/Loader.jsx` |

## Credits

- TradeCore is a collaborative fork of [YugShah1510/TradeCore](https://github.com/YugShah1510/TradeCore).
- The Bali photograph in the Safar preview is by Manuae, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) ([source](https://commons.wikimedia.org/wiki/File:Pura_Ulun_Danu_Bratan_3.JPG)).
