import safarScreen from '../assets/projects/safar-onboarding.webp'
import spendwiseScreen from '../assets/projects/spendwise-dashboard.webp'
import cineMenu from '../assets/projects/cinematch-menu.webp'
import sifraBanner from '../assets/projects/sifra-banner.webp'
import tradeLanding from '../assets/projects/tradecore-landing.webp'
import originalPortfolio from '../assets/projects/portfolio-original.webp'

const account = 'https://github.com/hetjaviya15'

// The project READMEs, package metadata and author commit histories were checked
// on 2026-12-03. Screens show the repositories' renderers with a fresh profile.
export const projects = [
  {
    id: 'safar',
    name: 'Safar',
    category: 'Mobile',
    categories: ['Mobile', 'AI'],
    description: 'A worldwide travel planner that turns an idea for a trip into an editable, day-by-day itinerary.',
    details: 'Plan manually or explore a proposal from the Groq assistant. A shared trip workspace keeps bookings, packing lists, expenses and notes alongside the itinerary.',
    technologies: ['React Native', 'Expo', 'TypeScript', 'Supabase', 'Groq API'],
    github: `${account}/Safar`,
    image: safarScreen,
    imageAlt: 'Safar’s mobile welcome screen with a temple in Bali and the invitation “Explore more. Plan less.”',
    credit: 'Development build',
    photoCredit: {
      label: 'Bali photograph by Manuae',
      source: 'https://commons.wikimedia.org/wiki/File:Pura_Ulun_Danu_Bratan_3.JPG',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    },
  },
  {
    id: 'promptlint',
    name: 'PromptLint AI',
    category: 'Developer Tools',
    categories: ['Developer Tools', 'AI'],
    description: 'An offline prompt linter that flags vague instructions and missing context before a prompt reaches a model.',
    details: 'Eight deterministic checks produce a score, explain each deduction and suggest a revision. Developers can use the CLI or import the JavaScript API. Optional Groq evaluation adds a separate online assessment.',
    technologies: ['JavaScript', 'Node.js', 'npm', 'Groq API'],
    github: `${account}/PromptLint`,
    url: 'https://www.npmjs.com/package/promptlint-ai',
    urlLabel: 'npm package',
    credit: 'Published package · v1.0.0',
    command: 'promptlint-ai analyze "Write good code" --ascii --no-color',
    // Verbatim excerpt captured from the project's 1.0.0 offline CLI.
    output: [
      'OFFLINE | Local analysis. No API required.',
      '70/100 (heuristic) | Needs improvement',
      '8 checks | 2 flagged rules',
      '[WARNING] vague-language',
      'Potentially vague wording: good.',
      '[WARNING] missing-context',
      'The programming request does not specify a language or framework.',
    ],
  },
  {
    id: 'spendwise',
    name: 'SpendWise',
    category: 'Desktop',
    categories: ['Desktop'],
    description: 'A local-first desktop ledger for recording income, reviewing expenses and understanding monthly spending.',
    details: 'The dashboard brings balances and recent activity together. Transactions, reports and currency preferences stay on the device, with no account required for everyday use.',
    technologies: ['Electron', 'React', 'JavaScript', 'Vite'],
    github: `${account}/SpendWise`,
    image: spendwiseScreen,
    imageAlt: 'SpendWise’s financial overview in a fresh local profile, with transaction navigation and balance, income and expense summaries.',
    credit: 'Desktop application',
  },
  {
    id: 'cinematch',
    name: 'CineMatch',
    category: 'Command Line',
    categories: ['Command Line'],
    description: 'Find Indian films by mood, language and runtime, and see why each one matches.',
    details: 'A college elective project with a curated film dataset, a weighted recommendation score and a watchlist saved between terminal sessions.',
    technologies: ['Python', 'JSON'],
    github: `${account}/CineMatch`,
    image: cineMenu,
    imageAlt: 'CineMatch’s actual terminal menu with movie recommendations, searches and watchlist actions.',
    credit: 'College elective project',
  },
  {
    id: 'sifra',
    name: 'Sifra',
    category: 'Command Line',
    categories: ['Command Line', 'AI'],
    description: 'A conversational terminal assistant with slash commands and a local conversation history.',
    details: 'Rich renders the terminal conversation, SQLite stores memory and history, and a separate hosted backend handles calls to the model.',
    technologies: ['Python', 'Rich', 'SQLite', 'FastAPI'],
    github: `${account}/Sifra-Terminal-AI`,
    image: sifraBanner,
    imageAlt: 'The original Sifra terminal startup banner rendered by its Python Rich interface.',
    credit: 'Terminal application',
  },
  {
    id: 'tradecore',
    name: 'TradeCore',
    category: 'Web',
    categories: ['Web'],
    description: 'A collaborative stock-market simulator for exploring order books, price history and virtual trades.',
    details: 'Het contributed stock lookup and trade-history endpoints, dashboard metrics and the market explorer. His public repository is a fork of YugShah1510/TradeCore.',
    technologies: ['React', 'Node.js', 'PostgreSQL', 'Prisma'],
    github: `${account}/TradeCore`,
    url: 'https://github.com/hetjaviya15/TradeCore/commits/HEAD/?author=hetjaviya15',
    urlLabel: 'Contributions',
    image: tradeLanding,
    imageAlt: 'TradeCore’s public landing screen introducing the educational exchange simulator.',
    credit: 'Contributor · fork of YugShah1510/TradeCore',
  },
  {
    id: 'portfolio',
    name: 'Personal Portfolio',
    category: 'Web',
    categories: ['Web'],
    description: 'The developer portfolio that brings these projects, tools and learning notes together.',
    details: 'A single-page React site built with Vite, CSS and Framer Motion.',
    technologies: ['React', 'Vite', 'Framer Motion'],
    github: `${account}/Portfolio`,
    image: originalPortfolio,
    imageAlt: 'The original light-themed portfolio homepage with its introduction and animated code editor.',
    credit: 'Personal website',
  },
]

export const featuredProjects = projects.slice(0, 3)
