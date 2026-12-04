import { FaCss3Alt } from 'react-icons/fa';
import { TbBrandFramerMotion } from 'react-icons/tb';
import { GenIcon } from 'react-icons';
import {
  SiPython,
  SiJavascript,
  SiHtml5,
  SiReact,
  SiExpo,
  SiTailwindcss,
  SiNodedotjs,
  SiExpress,
  SiElectron,
  SiMongodb,
  SiPostgresql,
  SiMysql,
  SiSupabase,
  SiGit,
  SiGithub,
  SiVercel,
  SiNpm,
  SiFigma,
  SiCanva,
  SiTypescript,
  SiVite,
  SiJson,
  SiRich,
  SiSqlite,
  SiFastapi,
  SiPrisma,
} from 'react-icons/si';

export const stations = [
  [
    'Write',
    'Programming languages',
    [
      ['Python', SiPython, '#3776ab', 'Express algorithms and automate repeated work.'],
      [
        'JavaScript',
        SiJavascript,
        '#e4bb00',
        'Bring behavior to browsers and JavaScript runtimes.',
      ],
      ['HTML5', SiHtml5, '#e34f26', 'Give web documents structure and meaning.'],
      ['CSS3', FaCss3Alt, '#1976bd', 'Define responsive layouts, typography and motion.'],
    ],
  ],
  [
    'Build',
    'Frontend & mobile',
    [
      ['React', SiReact, '#149fbe', 'Compose interfaces from reusable components.'],
      ['React Native', SiReact, '#149fbe', 'Build native mobile interfaces with React.'],
      ['Expo', SiExpo, '#172334', 'Develop, test and distribute React Native apps.'],
      ['Tailwind CSS', SiTailwindcss, '#06b6d4', 'Style interfaces with utility classes.'],
    ],
  ],
  [
    'Engineer',
    'Backend & desktop',
    [
      ['Node.js', SiNodedotjs, '#43853d', 'Run JavaScript on servers and in command-line tools.'],
      ['Express.js', SiExpress, '#252525', 'Route HTTP requests through server middleware.'],
      ['Electron', SiElectron, '#367c92', 'Package web interfaces as desktop applications.'],
    ],
  ],
  [
    'Store',
    'Data & services',
    [
      ['MongoDB', SiMongodb, '#439934', 'Organize application data in flexible documents.'],
      ['PostgreSQL', SiPostgresql, '#336791', 'Query and maintain structured relational data.'],
      ['MySQL', SiMysql, '#00758f', 'Store and retrieve records using SQL.'],
      [
        'Supabase',
        SiSupabase,
        '#299b72',
        'Connect apps to hosted Postgres, authentication and storage.',
      ],
    ],
  ],
  [
    'Ship',
    'Design & delivery',
    [
      ['Git', SiGit, '#f05032', 'Track changes and collaborate across branches.'],
      ['GitHub', SiGithub, '#181717', 'Host repositories and review contributions.'],
      ['Vercel', SiVercel, '#171717', 'Deploy web projects and preview changes.'],
      ['NPM', SiNpm, '#cb3837', 'Publish, install and manage JavaScript packages.'],
      ['Figma', SiFigma, '#f24e1e', 'Design interface layouts and interactive prototypes.'],
      ['Canva', SiCanva, '#00a8bd', 'Create visual assets and presentation graphics.'],
    ],
  ],
].map(([name, purpose, tools]) => ({
  name,
  purpose,
  tools: tools.map(([name, icon, color, description]) => ({ name, icon, color, description })),
}));

export const exploring = [
  'Advanced Full-Stack Development',
  'Data Structures & Algorithms',
  'Artificial Intelligence',
  'Machine Learning',
];

// Groq's mark from @lobehub/icons-static-svg, rendered through the same icon API.
const GroqIcon = GenIcon({
  tag: 'svg',
  attr: { viewBox: '0 0 24 24' },
  child: [{
    tag: 'path',
    attr: { d: 'M12.036 2c-3.853-.035-7 3-7.036 6.781-.035 3.782 3.055 6.872 6.908 6.907h2.42v-2.566h-2.292c-2.407.028-4.38-1.866-4.408-4.23-.029-2.362 1.901-4.298 4.308-4.326h.1c2.407 0 4.358 1.915 4.365 4.278v6.305c0 2.342-1.944 4.25-4.323 4.279a4.375 4.375 0 01-3.033-1.252l-1.851 1.818A7 7 0 0012.029 22h.092c3.803-.056 6.858-3.083 6.879-6.816v-6.5C18.907 4.963 15.817 2 12.036 2z' },
  }],
});

// The project catalog also documents these tools outside the profile's five stations.
export const marqueeTechnologies = [
  ...stations.flatMap((station) => station.tools),
  { name: 'TypeScript', icon: SiTypescript, color: '#3178c6' },
  { name: 'Groq API', icon: GroqIcon, color: '#c74623' },
  { name: 'Vite', icon: SiVite, color: '#7052ba' },
  { name: 'JSON', icon: SiJson, color: '#292929' },
  { name: 'Rich', icon: SiRich, color: '#263b63' },
  { name: 'SQLite', icon: SiSqlite, color: '#0f5d83' },
  { name: 'FastAPI', icon: SiFastapi, color: '#00897b' },
  { name: 'Prisma', icon: SiPrisma, color: '#2d3748' },
  { name: 'Framer Motion', icon: TbBrandFramerMotion, color: '#8c36a7' },
];
