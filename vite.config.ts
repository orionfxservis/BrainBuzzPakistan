import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

interface SeoManifestItem {
  path: string;
  priority: number;
  inSitemap?: boolean;
  title: string;
  description: string;
  keywords: string;
  h1: string;
  eyebrow?: string;
  intro: string;
  ogTitle?: string;
  ogDescription?: string;
  imageAlt?: string;
  canonicalUrl?: string;
  dateModified?: string;
  topics?: string[];
  faqs?: Array<{q: string; a: string}>;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export default defineConfig(() => {
  const rawBase = process.env.VITE_BASE_PATH || '/';
  const basePath =
    rawBase === './'
      ? './'
      : `/${rawBase.replace(/^\/+|\/+$/g, '')}/`.replace(/^\/\/$/, '/');
  return {
    base: basePath,
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." still resolve in production builds.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          const pagesDir = path.resolve(__dirname, 'pages');
          const distPages = path.resolve(distDir, 'pages');
          if (fs.existsSync(distDir) && fs.existsSync(pagesDir)) {
            fs.cpSync(pagesDir, distPages, {recursive: true, force: true});
          }
        },
      },
      // Emits dedicated static indexable HTML pages for every descriptive route
      // along with depth-safe asset links, unique SEO metadata, sitemap.xml, robots.txt, and 404.html.
      {
        name: 'generate-seo-static-pages',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          const rootIndexPath = path.join(distDir, 'index.html');
          const manifestPath = path.resolve(__dirname, 'src/data/seoRoutesManifest.json');
          if (!fs.existsSync(rootIndexPath) || !fs.existsSync(manifestPath)) return;

          const baseHtml = fs.readFileSync(rootIndexPath, 'utf-8');
          const routes = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as SeoManifestItem[];
          const siteOrigin = (
            process.env.VITE_SITE_URL || 'https://brainbuzzpakistan.site.je'
          ).replace(/\/+$/, '');
          const ogImageUrl = `${siteOrigin}/assets/og-brainbuzz.jpg`;

          // Ensure root dist/index.html carries canonical link & crawlable noscript headings
          const rootNoscript =
            '<noscript><main style="padding:24px;font-family:sans-serif"><h1>Online MCQ Practice &amp; Examination Preparation in Pakistan</h1><h2>Prepare for Matric &amp; Intermediate Examinations</h2><h2>Explore Pakistani Education Boards</h2><h2>Practise Subject-Wise MCQs</h2><h2>Take Online Mock Examinations</h2><h2>Prepare for CSS, FPSC, NTS &amp; MDCAT</h2><h2>Access Free Study Notes &amp; Past Papers</h2></main></noscript>';
          const updatedRootHtml = baseHtml
            .replace(
              '</head>',
              `    <link rel="canonical" href="${escapeHtmlAttr(`${siteOrigin}/`)}" />\n  </head>`
            )
            .replace('</body>', `    ${rootNoscript}\n  </body>`);
          fs.writeFileSync(rootIndexPath, updatedRootHtml, 'utf-8');

          for (const item of routes) {
            if (!item.path || item.path === '/') continue;
            const cleanSub = item.path.replace(/^\/+|\/+$/g, '');
            const segments = cleanSub.split('/').filter(Boolean);
            const depthPrefix = '../'.repeat(segments.length);
            const targetDir = path.join(distDir, ...segments);
            fs.mkdirSync(targetDir, {recursive: true});

            const fullPageUrl = item.canonicalUrl || `${siteOrigin}${item.path}`;
            const ogTitle = item.ogTitle || item.title;
            const ogDescription = item.ogDescription || item.description;
            const imageAlt = item.imageAlt || item.title;

            let pageHtml = baseHtml;
            if (basePath === './') {
              // Adjust Vite's ./ relative references for nested directory depth
              pageHtml = pageHtml
                .replace(/(["'])\.\/assets\//g, `$1${depthPrefix}assets/`)
                .replace(/(["'])\.\/(favicon\.(?:ico|svg|png)|apple-touch-icon\.png)/g, `$1${depthPrefix}$2`);
            }
            pageHtml = pageHtml
              .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtmlAttr(item.title)}</title>`)
              .replace(
                /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
                `<meta name="description" content="${escapeHtmlAttr(item.description)}" />`
              )
              .replace(
                /<meta\s+name="keywords"\s+content="[^"]*"\s*\/>/,
                `<meta name="keywords" content="${escapeHtmlAttr(item.keywords)}" />`
              )
              .replace(
                /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
                `<meta property="og:title" content="${escapeHtmlAttr(ogTitle)}" />`
              )
              .replace(
                /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
                `<meta property="og:description" content="${escapeHtmlAttr(ogDescription)}" />`
              )
              .replace(
                /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
                `<meta property="og:url" content="${escapeHtmlAttr(fullPageUrl)}" />`
              )
              .replace(
                /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/,
                `<meta property="og:image" content="${escapeHtmlAttr(ogImageUrl)}" />`
              )
              .replace(
                /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/>/,
                `<meta property="og:image:alt" content="${escapeHtmlAttr(imageAlt)}" />`
              )
              .replace(
                /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
                `<meta name="twitter:title" content="${escapeHtmlAttr(ogTitle)}" />`
              )
              .replace(
                /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
                `<meta name="twitter:description" content="${escapeHtmlAttr(ogDescription)}" />`
              )
              .replace(
                /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/,
                `<meta name="twitter:image" content="${escapeHtmlAttr(ogImageUrl)}" />`
              )
              .replace(
                /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/>/,
                `<meta name="twitter:image:alt" content="${escapeHtmlAttr(imageAlt)}" />`
              )
              .replace(
                '</head>',
                `    <link rel="canonical" href="${escapeHtmlAttr(fullPageUrl)}" />\n  </head>`
              );

            const breadcrumbItems: Array<Record<string, unknown>> = [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: `${siteOrigin}/`,
              },
            ];
            let accPath = '';
            segments.forEach((seg, idx) => {
              accPath += `/${seg}`;
              const matched = routes.find((r) => r.path === `${accPath}/`);
              const crumbName =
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
                        : matched?.eyebrow
                        ? matched.eyebrow.split('·')[0].trim() || seg
                        : seg;
              breadcrumbItems.push({
                '@type': 'ListItem',
                position: idx + 2,
                name: crumbName,
                item: matched?.canonicalUrl || `${siteOrigin}${accPath}/`,
              });
            });

            const orgId = `${siteOrigin}/#organization`;
            const websiteId = `${siteOrigin}/#website`;
            const jsonLd: Record<string, unknown> = {
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'EducationalOrganization',
                  '@id': orgId,
                  name: 'BrainBuzz Pakistan',
                  url: `${siteOrigin}/`,
                  email: 'info@orionfx.net',
                  description:
                    'BrainBuzz Pakistan offers free online MCQ practice, Matric and Intermediate exam preparation, board past papers, chapter-wise tests and CSS, NTS and competitive exam resources in English and Urdu.',
                },
                ...(item.path === '/about/'
                  ? [
                      {
                        '@type': 'WebSite',
                        '@id': websiteId,
                        url: `${siteOrigin}/`,
                        name: 'BrainBuzz Pakistan',
                        publisher: {'@id': orgId},
                        inLanguage: ['en', 'ur'],
                      },
                    ]
                  : []),
                {
                  '@type': item.path === '/about/' ? 'AboutPage' : 'WebPage',
                  '@id': fullPageUrl,
                  name: item.title,
                  description: item.description,
                  url: fullPageUrl,
                  isPartOf: {'@id': item.path === '/about/' ? websiteId : orgId},
                  publisher: {'@id': orgId},
                  ...(item.path === '/about/' ? {about: {'@id': orgId}} : {}),
                  ...(item.dateModified ? {dateModified: item.dateModified} : {}),
                  inLanguage: ['en', 'ur'],
                },
                {
                  '@type': 'BreadcrumbList',
                  itemListElement: breadcrumbItems,
                },
                ...(item.faqs && item.faqs.length > 0
                  ? [
                      {
                        '@type': 'FAQPage',
                        mainEntity: item.faqs.map((faq) => ({
                          '@type': 'Question',
                          name: faq.q,
                          acceptedAnswer: {'@type': 'Answer', text: faq.a},
                        })),
                      },
                    ]
                  : []),
              ],
            };

            pageHtml = pageHtml.replace(
              /<script id="bb-ld-json" type="application\/ld\+json">[\s\S]*?<\/script>/,
              `<script id="bb-ld-json" type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
            );

            const topicsHtml =
              item.topics && item.topics.length > 0
                ? `<ul>${item.topics.map((tp) => `<li>${escapeHtmlAttr(tp)}</li>`).join('')}</ul>`
                : '';

            const faqHtml =
              item.faqs && item.faqs.length > 0
                ? `<section>${item.faqs
                    .map((f) => `<h2>${escapeHtmlAttr(f.q)}</h2><p>${escapeHtmlAttr(f.a)}</p>`)
                    .join('')}</section>`
                : '';

            const noscriptSummary = `<noscript><main style="padding:24px;font-family:sans-serif"><h1>${escapeHtmlAttr(
              item.h1
            )}</h1><p>${escapeHtmlAttr(item.intro)}</p>${topicsHtml}${faqHtml}</main></noscript>`;
            pageHtml = pageHtml.replace('</body>', `    ${noscriptSummary}\n  </body>`);

            fs.writeFileSync(path.join(targetDir, 'index.html'), pageHtml, 'utf-8');
          }

          // Generate GitHub Pages 404 fallback that cleanly maps descriptive/alias URLs to SPA safely
          const configuredBase = basePath.startsWith('/') ? basePath : '';
          const iconPrefix = configuredBase || '/';
          const fallback404 = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" href="${escapeHtmlAttr(`${iconPrefix}favicon.ico`)}" sizes="any" />
    <link rel="icon" type="image/svg+xml" href="${escapeHtmlAttr(`${iconPrefix}favicon.svg`)}" />
    <link rel="icon" type="image/png" sizes="64x64" href="${escapeHtmlAttr(`${iconPrefix}favicon.png`)}" />
    <link rel="apple-touch-icon" sizes="180x180" href="${escapeHtmlAttr(`${iconPrefix}apple-touch-icon.png`)}" />
    <title>BrainBuzz Pakistan</title>
    <script>
      (function () {
        var path = window.location.pathname || '/';
        var configuredBase = ${JSON.stringify(configuredBase)};
        var known = ['classes','boards','subjects','competitive-exams','mcqs','quiz','mock','past-papers','study-resources','daily-challenge','leaderboard','blog','whats-new','about','contact','privacy-policy','terms-of-service','student-code-of-conduct','code-of-conduct','cookies-policy','delete-account','dashboard','profile','manage','login'];
        var root = '/';
        var target = '/';
        if (configuredBase && configuredBase !== '/' && path.toLowerCase().indexOf(configuredBase.toLowerCase().replace(/\\/$/, '')) === 0) {
          root = configuredBase;
          var rel = path.slice(configuredBase.replace(/\\/$/, '').length) || '/';
          var relParts = rel.split('/').filter(Boolean);
          target = relParts.length ? '/' + relParts.join('/') + '/' : '/';
        } else {
          var parts = path.split('/').filter(Boolean);
          var idx = -1;
          for (var i = 0; i < parts.length; i++) {
            if (known.indexOf(parts[i].toLowerCase()) !== -1) { idx = i; break; }
          }
          if (idx > 0) {
            root = '/' + parts.slice(0, idx).join('/') + '/';
            target = '/' + parts.slice(idx).join('/') + '/';
          } else if (idx === 0) {
            root = '/';
            target = '/' + parts.join('/') + '/';
          } else if (window.location.hostname.indexOf('github.io') !== -1 && parts.length > 0) {
            root = '/' + parts[0] + '/';
            target = '/';
          }
        }
        target = target
          .replace(/^\\/classes\\/1st-year\\/$/i, '/classes/first-year/')
          .replace(/^\\/classes\\/2nd-year\\/$/i, '/classes/second-year/')
          .replace(/^\\/past-papers\\/$/i, '/study-resources/past-papers/')
          .replace(/^\\/code-of-conduct\\/$/i, '/student-code-of-conduct/');
        window.location.replace(root + '#' + target);
      })();
    </script>
  </head>
  <body></body>
</html>`;
          fs.writeFileSync(path.join(distDir, '404.html'), fallback404, 'utf-8');
          fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf-8');

          // Generate sitemap.xml ONLY for verified, populated routes (excluding utility/account-deletion routes)
          const sitemapEntries = routes
            .filter((r) => r.inSitemap !== false)
            .map(
              (r) =>
                `  <url>\n    <loc>${escapeXml(`${siteOrigin}${r.path}`)}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${r.priority.toFixed(2)}</priority>\n  </url>`
            )
            .join('\n');
          const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries}\n</urlset>\n`;
          fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');

          const robotsTxt = `User-agent: *\nAllow: /\nSitemap: ${siteOrigin}/sitemap.xml\n`;
          fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf-8');
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
