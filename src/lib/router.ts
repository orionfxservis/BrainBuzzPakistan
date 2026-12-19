import {
  getDescriptivePathForRoute,
  getPageRouteForExtraPath,
  getSeoEntryByPath,
  normalizeRoutePath,
  SEO_ENTRIES,
  type SeoRouteEntry,
} from '../data/seoCatalog';
import type { PageRoute } from '../types';

const KNOWN_FIRST_SEGMENTS = new Set([
  'classes',
  'boards',
  'subjects',
  'competitive-exams',
  'mcqs',
  'quiz',
  'mock',
  'past-papers',
  'study-resources',
  'daily-challenge',
  'leaderboard',
  'blog',
  'whats-new',
  'about',
  'contact',
  'privacy-policy',
  'terms-of-service',
  'student-code-of-conduct',
  'code-of-conduct',
  'cookies-policy',
  'delete-account',
  'dashboard',
  'profile',
  'manage',
  'login',
  'admin',
]);

function computeAppBasePrefix(): string {
  if (typeof window === 'undefined') return '';
  const viteBase = (import.meta.env.BASE_URL || '/').trim();
  if (viteBase.startsWith('/') && viteBase !== '/') {
    return viteBase.replace(/\/+$/, '');
  }

  const pathname = window.location.pathname || '/';
  const cleaned = pathname.replace(/\/index\.html$/i, '/');
  const segments = cleaned.split('/').filter(Boolean);

  for (let i = 0; i < segments.length; i += 1) {
    if (KNOWN_FIRST_SEGMENTS.has(segments[i].toLowerCase())) {
      return i === 0 ? '' : `/${segments.slice(0, i).join('/')}`;
    }
  }

  if (window.location.hostname.endsWith('.github.io') && segments.length > 0) {
    return `/${segments[0]}`;
  }
  return '';
}

const APP_BASE_PREFIX = computeAppBasePrefix();

export function getAppBasePrefix(): string {
  return APP_BASE_PREFIX;
}

export function toHref(descriptivePath: string): string {
  const norm = normalizeRoutePath(descriptivePath);
  if (norm === '/') {
    return APP_BASE_PREFIX ? `${APP_BASE_PREFIX}/` : '/';
  }
  return `${APP_BASE_PREFIX}${norm}`;
}

export function assetUrl(relativePath: string): string {
  const clean = relativePath.replace(/^\.?\//, '');
  return APP_BASE_PREFIX ? `${APP_BASE_PREFIX}/${clean}` : `/${clean}`;
}

export function resolveCurrentAppPath(): string {
  if (typeof window === 'undefined') return '/';

  const rawHash = window.location.hash.replace(/^#/, '').trim();
  if (rawHash) {
    if (rawHash.startsWith('/')) {
      return normalizeRoutePath(rawHash);
    }
    const mapped = getDescriptivePathForRoute(rawHash as PageRoute);
    if (mapped && mapped !== '/') {
      return normalizeRoutePath(mapped);
    }
  }

  let pathname = window.location.pathname || '/';
  pathname = pathname.replace(/\/index\.html$/i, '/');

  if (APP_BASE_PREFIX && pathname.startsWith(APP_BASE_PREFIX)) {
    pathname = pathname.slice(APP_BASE_PREFIX.length) || '/';
  }

  const norm = normalizeRoutePath(pathname);
  if (getSeoEntryByPath(norm) || getPageRouteForExtraPath(norm)) {
    return norm;
  }

  return '/';
}

export function pushAppPath(descriptivePath: string, replace = false): string {
  const norm = normalizeRoutePath(descriptivePath);
  const targetUrl = toHref(norm);
  if (typeof window !== 'undefined') {
    const currentFull = `${window.location.pathname}${window.location.hash}`;
    if (currentFull !== targetUrl) {
      if (replace) {
        window.history.replaceState({ path: norm }, '', targetUrl);
      } else {
        window.history.pushState({ path: norm }, '', targetUrl);
      }
    }
  }
  return norm;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  if (typeof document === 'undefined') return;
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  if (typeof document === 'undefined') return;
  const links = Array.from(document.querySelectorAll('link[rel="canonical"]')) as HTMLLinkElement[];
  let link = links[0] || null;
  links.slice(1).forEach((extra) => extra.remove());
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertFavicon(rel: string, type: string | null, href: string): void {
  if (typeof document === 'undefined') return;
  const selector = type
    ? `link[rel="${rel}"][type="${type}"]`
    : `link[rel="${rel}"]`;
  let link = document.querySelector(selector) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', rel);
    if (type) link.setAttribute('type', type);
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

const CANONICAL_ORIGIN = 'https://brainbuzzpakistan.site.je';

function buildStructuredData(entry: SeoRouteEntry, canonicalUrl: string): Record<string, unknown> {
  const orgId = `${CANONICAL_ORIGIN}/#organization`;
  const websiteId = `${CANONICAL_ORIGIN}/#website`;
  const isAbout = entry.path === '/about/';

  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'EducationalOrganization',
      '@id': orgId,
      name: 'BrainBuzz Pakistan',
      url: `${CANONICAL_ORIGIN}/`,
      logo: `${CANONICAL_ORIGIN}/assets/logo.png`,
      image: `${CANONICAL_ORIGIN}/assets/og-brainbuzz.jpg`,
      email: 'info@orionfx.net',
      description:
        'Free online MCQ tests for Matric, Intermediate, CSS, NTS and MDCAT. Chapter-wise practice, board past papers and instant results in English and Urdu.',
    },
    ...(isAbout
      ? [
          {
            '@type': 'WebSite',
            '@id': websiteId,
            url: `${CANONICAL_ORIGIN}/`,
            name: 'BrainBuzz Pakistan',
            publisher: { '@id': orgId },
            inLanguage: ['en', 'ur'],
          },
        ]
      : []),
    {
      '@type': isAbout ? 'AboutPage' : 'WebPage',
      '@id': canonicalUrl,
      url: canonicalUrl,
      name: entry.title,
      description: entry.description,
      isPartOf: { '@id': isAbout ? websiteId : orgId },
      publisher: { '@id': orgId },
      ...(isAbout ? { about: { '@id': orgId } } : {}),
      ...(entry.dateModified ? { dateModified: entry.dateModified } : {}),
      inLanguage: ['en', 'ur'],
    },
  ];

  const segments = entry.path.split('/').filter(Boolean);
  if (segments.length > 0) {
    const itemListElement: Array<Record<string, unknown>> = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${CANONICAL_ORIGIN}/`,
      },
    ];
    let acc = '';
    segments.forEach((seg, idx) => {
      acc += `/${seg}`;
      const matched = getSeoEntryByPath(`${acc}/`);
      const label =
        matched?.path === '/about/'
          ? 'About Us'
          : matched?.path === '/terms-of-service/'
          ? 'Terms of Service'
          : matched?.path === '/privacy-policy/'
            ? 'Privacy Policy'
            : matched?.path === '/student-code-of-conduct/'
              ? 'Student Code of Conduct'
              : matched?.path === '/cookies-policy/'
                ? 'Cookies Policy'
                : matched
                ? matched.eyebrow.split('·')[0].trim() || seg
                : seg;
      itemListElement.push({
        '@type': 'ListItem',
        position: idx + 2,
        name: label,
        item: matched?.canonicalUrl || `${CANONICAL_ORIGIN}${normalizeRoutePath(`${acc}/`)}`,
      });
    });
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement,
    });
  }

  if (entry.faqs && entry.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: entry.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.a,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function syncDocumentSeo(descriptivePath: string): void {
  if (typeof document === 'undefined') return;
  const norm = normalizeRoutePath(descriptivePath);
  const isAdminRoute = norm === '/admin/';
  const entry = getSeoEntryByPath(descriptivePath) || SEO_ENTRIES[0];
  const canonicalUrl = isAdminRoute
    ? `${CANONICAL_ORIGIN}/admin/`
    : entry.canonicalUrl ||
      `${CANONICAL_ORIGIN}${entry.path === '/' ? '/' : normalizeRoutePath(entry.path)}`;
  const ogImageUrl = `${CANONICAL_ORIGIN}/assets/og-brainbuzz.jpg`;
  const pageTitle = isAdminRoute ? 'Admin Sign In | BrainBuzz Pakistan' : entry.title;
  const pageDescription = isAdminRoute
    ? 'Administrator sign-in portal for BrainBuzz Pakistan.'
    : entry.description;
  const ogTitle = isAdminRoute ? pageTitle : entry.ogTitle || entry.title;
  const ogDescription = isAdminRoute ? pageDescription : entry.ogDescription || entry.description;
  const twitterDescription = isAdminRoute
    ? pageDescription
    : entry.twitterDescription || ogDescription;
  const imageAlt = isAdminRoute ? 'BrainBuzz Pakistan Admin Portal' : entry.imageAlt || entry.title;

  document.title = pageTitle;
  upsertMeta('name', 'description', pageDescription);
  const existingKeywords = document.querySelector('meta[name="keywords"]');
  if (existingKeywords) {
    existingKeywords.remove();
  }
  upsertMeta('property', 'og:type', 'website');
  upsertMeta('property', 'og:site_name', 'BrainBuzz Pakistan');
  upsertMeta('property', 'og:title', ogTitle);
  upsertMeta('property', 'og:description', ogDescription);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:image', ogImageUrl);
  upsertMeta('property', 'og:image:secure_url', ogImageUrl);
  upsertMeta('property', 'og:image:type', 'image/jpeg');
  upsertMeta('property', 'og:image:width', '1200');
  upsertMeta('property', 'og:image:height', '630');
  upsertMeta('property', 'og:image:alt', imageAlt);
  upsertMeta('property', 'og:locale', 'en_PK');
  upsertMeta('property', 'og:locale:alternate', 'ur_PK');
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', ogTitle);
  upsertMeta('name', 'twitter:description', twitterDescription);
  upsertMeta('name', 'twitter:image', ogImageUrl);
  upsertMeta('name', 'twitter:image:alt', imageAlt);
  const existingRobots = document.querySelector('meta[name="robots"]');
  if (isAdminRoute || entry.inSitemap === false) {
    upsertMeta('name', 'robots', 'noindex, nofollow');
  } else if (existingRobots) {
    existingRobots.remove();
  }
  upsertCanonical(canonicalUrl);
  document.querySelectorAll('link[rel="icon"][type="image/svg+xml"]').forEach((el) => el.remove());
  upsertFavicon('icon', 'image/png', assetUrl('favicon-192.png'));
  upsertFavicon('apple-touch-icon', null, assetUrl('apple-touch-icon.png'));

  let script = document.getElementById('bb-ld-json') as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'bb-ld-json';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(buildStructuredData(entry, canonicalUrl));
}
