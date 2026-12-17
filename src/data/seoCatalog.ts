import manifestData from './seoRoutesManifest.json';
import type { PageRoute } from '../types';

export interface SeoFaqItem {
  q: string;
  a: string;
}

export interface SeoSyllabusInfo {
  boardsCovered: string;
  curriculumFocus: string;
  examPattern: string;
}

export interface SeoRouteEntry {
  path: string;
  kind: 'page' | 'class' | 'board' | 'subject' | 'exam' | 'study-sub';
  route?: PageRoute;
  slug?: string;
  grade?: string;
  board?: string;
  subject?: string;
  priority: number;
  cluster: string;
  inSitemap?: boolean;
  title: string;
  description: string;
  keywords: string;
  h1: string;
  eyebrow: string;
  intro: string;
  ogTitle?: string;
  ogDescription?: string;
  twitterDescription?: string;
  imageAlt?: string;
  canonicalUrl?: string;
  dateModified?: string;
  syllabusInfo?: SeoSyllabusInfo;
  topics?: string[];
  faqs: SeoFaqItem[];
}

export const SEO_ENTRIES: SeoRouteEntry[] = manifestData as SeoRouteEntry[];

const PATH_ALIASES: Record<string, string> = {
  '/classes/1st-year/': '/classes/first-year/',
  '/classes/2nd-year/': '/classes/second-year/',
  '/past-papers/': '/study-resources/past-papers/',
  '/code-of-conduct/': '/student-code-of-conduct/',
};

export function normalizeRoutePath(rawPath: string): string {
  if (!rawPath || rawPath === '/') return '/';
  let cleaned = rawPath.split('?')[0].split('#')[0].trim();
  if (!cleaned.startsWith('/')) cleaned = `/${cleaned}`;
  if (cleaned !== '/' && !cleaned.endsWith('/')) cleaned = `${cleaned}/`;
  const lower = cleaned.toLowerCase();
  return PATH_ALIASES[lower] || lower;
}

export function getSeoEntryByPath(rawPath: string): SeoRouteEntry | undefined {
  const norm = normalizeRoutePath(rawPath);
  return SEO_ENTRIES.find((entry) => entry.path === norm);
}

const ROUTE_TO_PATH: Partial<Record<PageRoute, string>> = {
  home: '/',
  classes: '/classes/',
  boards: '/boards/',
  subjects: '/subjects/',
  mcqs: '/mcqs/',
  quiz: '/quiz/',
  mock: '/mock/',
  papers: '/study-resources/past-papers/',
  'study-resources': '/study-resources/',
  'daily-challenge': '/daily-challenge/',
  leaderboard: '/leaderboard/',
  blog: '/blog/',
  'whats-new': '/whats-new/',
  'css-prep': '/competitive-exams/css/',
  'nccia-prep': '/competitive-exams/nccia/',
  about: '/about/',
  contact: '/contact/',
  privacy: '/privacy-policy/',
  terms: '/terms-of-service/',
  'code-of-conduct': '/student-code-of-conduct/',
  cookies: '/cookies-policy/',
  'delete-account': '/delete-account/',
  dashboard: '/dashboard/',
  profile: '/profile/',
  manage: '/manage/',
  login: '/login/',
  'admin-login': '/admin/',
};

const EXTRA_PAGE_ROUTES: Record<string, PageRoute> = {
  '/mock/': 'mock',
  '/whats-new/': 'whats-new',
  '/dashboard/': 'dashboard',
  '/profile/': 'profile',
  '/manage/': 'manage',
  '/login/': 'login',
  '/admin/': 'admin-login',
};

export function getDescriptivePathForRoute(route: PageRoute): string {
  return ROUTE_TO_PATH[route] || '/';
}

export function getPageRouteForExtraPath(rawPath: string): PageRoute | undefined {
  return EXTRA_PAGE_ROUTES[normalizeRoutePath(rawPath)];
}

export function getClassPath(grade: string): string {
  const match = SEO_ENTRIES.find((e) => e.kind === 'class' && e.grade === grade);
  if (match) return match.path;
  if (grade === 'General') return '/competitive-exams/';
  return '/classes/';
}

export function getBoardPath(board: string): string {
  const match = SEO_ENTRIES.find((e) => e.kind === 'board' && e.board === board);
  if (match) return match.path;
  if (board === 'Competitive Exams') return '/competitive-exams/';
  return '/boards/';
}

export function getSubjectPath(subject: string): string {
  const match = SEO_ENTRIES.find((e) => e.kind === 'subject' && e.subject === subject);
  return match ? match.path : '/subjects/';
}

export const PRIORITY_CLUSTER_LINKS: Array<{
  path: string;
  label: string;
  urduLabel: string;
  sublabel: string;
  urduSublabel: string;
  accent: string;
}> = [
  {
    path: '/classes/class-9/',
    label: 'Class 9 MCQs',
    urduLabel: 'جماعت نہم MCQs',
    sublabel: '9th Class Physics, Biology & Past Papers',
    urduSublabel: 'جماعت نہم فزکس، بائیولوجی اور پرانے پرچے',
    accent: '#ff6a3d',
  },
  {
    path: '/classes/class-10/',
    label: 'Class 10 MCQs',
    urduLabel: 'جماعت دہم MCQs',
    sublabel: 'Matric Chemistry, Maths & Online Tests',
    urduSublabel: 'میٹرک کیمسٹری، ریاضی اور آن لائن ٹیسٹ',
    accent: '#0fb5a8',
  },
  {
    path: '/classes/first-year/',
    label: 'First Year MCQs',
    urduLabel: 'فرسٹ ایئر MCQs',
    sublabel: 'Class 11 FSc Physics, Biology & Notes',
    urduSublabel: 'گیارہویں ایف ایس سی فزکس، بائیولوجی اور نوٹس',
    accent: '#3b82f6',
  },
  {
    path: '/classes/second-year/',
    label: 'Second Year MCQs',
    urduLabel: 'سیکنڈ ایئر MCQs',
    sublabel: 'Class 12 FSc Chemistry, Maths & Papers',
    urduSublabel: 'بارہویں ایف ایس سی کیمسٹری، ریاضی اور پرچے',
    accent: '#8b5cf6',
  },
  {
    path: '/boards/sindh-board/',
    label: 'Sindh Board MCQs',
    urduLabel: 'سندھ بورڈ MCQs',
    sublabel: 'Karachi Board BSEK & BIEK Prep',
    urduSublabel: 'کراچی بورڈ BSEK اور BIEK تیاری',
    accent: '#f59e0b',
  },
  {
    path: '/boards/federal-board/',
    label: 'Federal Board MCQs',
    urduLabel: 'فیڈرل بورڈ MCQs',
    sublabel: 'FBISE SLO-Based Conceptual Tests',
    urduSublabel: 'فیڈرل بورڈ SLO پر مبنی ٹیسٹ',
    accent: '#16a34a',
  },
  {
    path: '/subjects/physics/',
    label: 'Physics MCQs',
    urduLabel: 'طبیعیات MCQs',
    sublabel: 'Chapter-Wise Physics & Formulas',
    urduSublabel: 'ابواب کے لحاظ سے فزکس اور فارمولے',
    accent: '#0ea5e9',
  },
  {
    path: '/subjects/chemistry/',
    label: 'Chemistry MCQs',
    urduLabel: 'کیمیا MCQs',
    sublabel: 'Objective Chemistry Class 9–12',
    urduSublabel: 'معروضی کیمسٹری جماعت 9 تا 12',
    accent: '#ec4899',
  },
  {
    path: '/competitive-exams/css/',
    label: 'CSS MPT & FPSC',
    urduLabel: 'CSS اور FPSC تیاری',
    sublabel: 'Screening, GK & Current Affairs',
    urduSublabel: 'اسکریننگ، جنرل نالج اور حالاتِ حاضرہ',
    accent: '#7c3aed',
  },
  {
    path: '/competitive-exams/mdcat/',
    label: 'MDCAT Practice Tests',
    urduLabel: 'MDCAT پریکٹس ٹیسٹ',
    sublabel: 'Biology, Chemistry, Physics & English',
    urduSublabel: 'بائیولوجی، کیمسٹری، فزکس اور انگریزی',
    accent: '#e11d48',
  },
];
