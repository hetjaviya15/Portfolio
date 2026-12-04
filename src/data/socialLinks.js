export const navLinks = [
  ['Home', 'home'],
  ['About', 'about'],
  ['Tech Stack', 'skills'],
  ['Projects', 'projects'],
  ['Coding Journey', 'journey'],
  ['Contact', 'contact'],
];

export function sectionLabel(id, title) {
  const index = navLinks.findIndex(([, sectionId]) => sectionId === id);
  return String(index + 1).padStart(2, '0') + ' / ' + title;
}

export const socialLinks = {
  github: 'https://github.com/hetjaviya15',
  linkedin: 'https://www.linkedin.com/in/het-javiya-4a2263380/',
  email: 'hetjaviya08@gmail.com',
};
