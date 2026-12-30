import type { NavChapter } from './types';

export const site = {
  name: 'Vijay Akash M',
  shortName: 'Vijay Akash',
  monogram: 'VA',
  role: 'Software Engineer',
  title: 'Vijay Akash M — AI Forward Deployed Engineering',
  description:
    'Software engineer focused on AI forward deployment. Explore Foody Shopy, an end-to-end delivery platform, and a grounded Azure OpenAI assistant.',
  url: 'https://vijayakash.com',
  locale: 'en_US',
  email: 'VijayAkash248@gmail.com',
  location: 'Bangalore, India',
  resume: '/Vijay Akash M - FDE Resume.pdf',
  ogImage: '/og-image.png',
  socials: {
    github: 'https://github.com/vj-ak',
    linkedin: 'https://www.linkedin.com/in/vj-ak',
    x: 'https://x.com/x_vj_ak',
  },
};

// Matches the home page's section order; the rail, mobile menu and footer index read from it.
export const chapters: NavChapter[] = [
  { num: '00', id: 'top', label: 'Top' },
  { num: '01', id: 'work', label: 'Work' },
  { num: '02', id: 'experience', label: 'Experience' },
  { num: '03', id: 'about', label: 'About' },
  { num: '04', id: 'capabilities', label: 'How I work' },
  { num: '05', id: 'credentials', label: 'Credentials' },
  { num: '06', id: 'writing', label: 'Writing' },
  { num: '07', id: 'contact', label: 'Contact' },
];

/** When the home page's scroll-linked motion runs. A very short window can't hold the pinned section. */
export const SCROLL_MOTION =
  'screen and (prefers-reduced-motion: no-preference) and (forced-colors: none) and (min-height: 480px)';
