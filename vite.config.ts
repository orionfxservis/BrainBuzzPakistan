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
  twitterDescription?: string;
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
          const siteOrigin = 'https://brainbuzzpakistan.site.je';
          const ogImageUrl = `${siteOrigin}/assets/og-brainbuzz.jpg`;
          const rootLinkPrefix = basePath.startsWith('/') ? basePath : '/';
          const rootEntry = routes.find((r) => r.path === '/');
          const rootFaqsHtml =
            rootEntry?.faqs && rootEntry.faqs.length > 0
              ? `<section><h2>Frequently Asked Questions</h2>${rootEntry.faqs
                  .map((f) => `<h3>${escapeHtmlAttr(f.q)}</h3><p>${escapeHtmlAttr(f.a)}</p>`)
                  .join('')}</section>`
              : '';

          const rootNavHtml = `<header><nav aria-label="Primary navigation"><a href="${escapeHtmlAttr(
            rootLinkPrefix
          )}">Home</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}classes/`
          )}">Classes 9–12</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}boards/`
          )}">Education Boards</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}subjects/`
          )}">Subjects</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}mcqs/`
          )}">MCQs Bank</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}mock/`
          )}">Mock Tests</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}study-resources/past-papers/`
          )}">Past Papers</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}whats-new/`
          )}">What&apos;s New</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}about/`
          )}">About Us</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}contact/`
          )}">Contact</a></nav></header>`;

          const rootFooterHtml = `<footer><p>BrainBuzz Pakistan — Independent online MCQ practice and examination preparation platform operated by Orion Fx. Contact: <a href="mailto:info@orionfx.net">info@orionfx.net</a>.</p><nav aria-label="Footer navigation"><a href="${escapeHtmlAttr(
            `${rootLinkPrefix}about/`
          )}">About Us</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}contact/`
          )}">Contact</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}privacy-policy/`
          )}">Privacy Policy</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}terms-of-service/`
          )}">Terms of Service</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}cookies-policy/`
          )}">Cookies Policy</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}student-code-of-conduct/`
          )}">Student Code of Conduct</a></nav></footer>`;

          // Ensure root dist/index.html carries canonical link to brainbuzzpakistan.site.je,
          // no keywords meta tag, and full semantic noscript content with paragraphs, links, FAQs & footer.
          const rootNoscript = `<noscript><div style="padding:24px;font-family:sans-serif;line-height:1.6;max-width:960px;margin:0 auto">${rootNavHtml}<main><h1>Online MCQ Practice &amp; Examination Preparation in Pakistan</h1><p>BrainBuzz Pakistan offers free online MCQ tests for Matric, Intermediate, CSS, NTS and MDCAT, with instant results in English and Urdu. Students can practise available objective questions by subject and board, browse sample model paper guides, and take timed mock quizzes.</p><p><a href="${escapeHtmlAttr(
            `${rootLinkPrefix}quiz/`
          )}">Start Online Quiz</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}classes/`
          )}">Browse Classes</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}mcqs/`
          )}">Explore MCQs Bank</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}study-resources/past-papers/`
          )}">Past Papers &amp; Model Guides</a></p><section><h2>Prepare for Matric &amp; Intermediate Examinations</h2><p>Jump directly into Class 9, Class 10, First Year (Class 11), Second Year (Class 12), and Cambridge O &amp; A Level pages organised by syllabus. Each class page connects to subject-wise MCQs, study notes, and available model paper guides.</p><p><a href="${escapeHtmlAttr(
            `${rootLinkPrefix}classes/class-9/`
          )}">Class 9 MCQs</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}classes/class-10/`
          )}">Class 10 MCQs</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}classes/first-year/`
          )}">First Year MCQs</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}classes/second-year/`
          )}">Second Year MCQs</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}classes/o-level/`
          )}">Cambridge O-Level</a></p></section><section><h2>Explore Pakistani Education Boards</h2><p>Select an examination board to explore syllabus structures and available MCQ practice aligned with regional textbooks. Board categories include Sindh Board (BSEK Karachi &amp; BIEK), Federal Board (FBISE SLO-based), Punjab Board, Aga Khan Board (AKU-EB), and Cambridge O &amp; A Level.</p><p><a href="${escapeHtmlAttr(
            `${rootLinkPrefix}boards/sindh-board/`
          )}">Sindh Board MCQs</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}boards/federal-board/`
          )}">Federal Board (FBISE) MCQs</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}boards/punjab-board/`
          )}">Punjab Board MCQs</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}boards/aga-khan-board/`
          )}">AKU-EB MCQs</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}boards/o-and-a-level/`
          )}">Cambridge O &amp; A Level</a></p></section><section><h2>Practise Subject-Wise MCQs</h2><p>Focus your revision on individual science, humanities, commerce, or language subjects without searching through unorganised files. Students can practise Physics, Chemistry, Biology, Mathematics, Computer Science, English, Pakistan Studies, Islamic Studies, General Knowledge, and Urdu topics.</p><p><a href="${escapeHtmlAttr(
            `${rootLinkPrefix}subjects/physics/`
          )}">Physics MCQs</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}subjects/chemistry/`
          )}">Chemistry MCQs</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}subjects/biology/`
          )}">Biology MCQs</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}subjects/mathematics/`
          )}">Mathematics MCQs</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}subjects/computer-science/`
          )}">Computer Science MCQs</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}subjects/english/`
          )}">English MCQs</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}subjects/urdu/`
          )}">Urdu MCQs</a></p></section><section><h2>Take Online Mock Examinations</h2><p>Test your exam readiness using step-by-step Practice Mode with answer explanations or Timed Mock Test Mode with realistic countdowns. Completed tests score your attempt automatically and let you export a PDF scorecard for review.</p><p><a href="${escapeHtmlAttr(
            `${rootLinkPrefix}quiz/`
          )}">Start Practice Quiz</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}mock/`
          )}">Open Timed Mock Exams</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}daily-challenge/`
          )}">Daily 5-MCQ Challenge</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}leaderboard/`
          )}">Student Leaderboard</a></p></section><section><h2>Prepare for CSS, FPSC, NTS &amp; MDCAT</h2><p>Competitive and university entry-test candidates can review screening outlines and practise available objective questions in structured sections covering CSS MPT, FPSC/PPSC/SPSC, NTS NAT &amp; GAT, MDCAT Pre-Medical, and FIA/NCCIA topics.</p><p><a href="${escapeHtmlAttr(
            `${rootLinkPrefix}competitive-exams/css/`
          )}">CSS MPT &amp; PMS</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}competitive-exams/fpsc/`
          )}">FPSC / PPSC / SPSC</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}competitive-exams/nts/`
          )}">NTS NAT &amp; GAT</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}competitive-exams/mdcat/`
          )}">MDCAT Practice Tests</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}competitive-exams/nccia/`
          )}">NCCIA Preparation</a></p></section><section><h2>Access Free Study Notes &amp; Past Papers</h2><p>Review chapter summaries, formula sheets, Urdu grammar guides, and sample model &amp; past paper guides prepared for quick revision. Learners can read published paper guides online or export clean PDF copies for offline study.</p><p><a href="${escapeHtmlAttr(
            `${rootLinkPrefix}study-resources/`
          )}">All Study Resources</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}study-resources/past-papers/`
          )}">Model &amp; Past Papers (PDF)</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}study-resources/notes/`
          )}">Chapter Notes &amp; Formula Sheets</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}study-resources/solved-questions/`
          )}">Questions &amp; Explanations</a> · <a href="${escapeHtmlAttr(
            `${rootLinkPrefix}blog/`
          )}">Study Blog</a></p></section>${rootFaqsHtml}</main>${rootFooterHtml}</div></noscript>`;

          const cleanBaseHtml = baseHtml.replace(/<meta\s+name="keywords"[\s\S]*?\/>\s*/gi, '');
          const updatedRootHtml = (
            /<link\s+rel="canonical"[^>]*>/i.test(cleanBaseHtml)
              ? cleanBaseHtml.replace(
                  /<link\s+rel="canonical"[^>]*>/i,
                  `<link rel="canonical" href="${escapeHtmlAttr(`${siteOrigin}/`)}" />`
                )
              : cleanBaseHtml.replace(
                  '</head>',
                  `    <link rel="canonical" href="${escapeHtmlAttr(`${siteOrigin}/`)}" />\n  </head>`
                )
          ).replace('</body>', `    ${rootNoscript}\n  </body>`);
          fs.writeFileSync(rootIndexPath, updatedRootHtml, 'utf-8');

          for (const item of routes) {
            if (!item.path || item.path === '/') continue;
            const cleanSub = item.path.replace(/^\/+|\/+$/g, '');
            const segments = cleanSub.split('/').filter(Boolean);
            const depthPrefix = '../'.repeat(segments.length);
            const targetDir = path.join(distDir, ...segments);
            fs.mkdirSync(targetDir, {recursive: true});

            const normalizedRoutePath = `/${cleanSub}/`;
            const fullPageUrl = item.canonicalUrl || `${siteOrigin}${normalizedRoutePath}`;
            const ogTitle = item.ogTitle || item.title;
            const ogDescription = item.ogDescription || item.description;
            const twitterDescription = item.twitterDescription || ogDescription;
            const imageAlt = item.imageAlt || item.title;

            let pageHtml = cleanBaseHtml;
            if (basePath === './') {
              // Adjust Vite's ./ relative references for nested directory depth
              pageHtml = pageHtml
                .replace(/(["'])\.\/assets\//g, `$1${depthPrefix}assets/`)
                .replace(/(["'])\.\/(favicon(?:-\d+)?\.(?:ico|svg|png)|apple-touch-icon\.png)/g, `$1${depthPrefix}$2`);
            }
            pageHtml = pageHtml
              .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtmlAttr(item.title)}</title>`)
              .replace(
                /<meta\s+name="description"[\s\S]*?\/>/,
                `<meta name="description" content="${escapeHtmlAttr(item.description)}" />`
              )
              .replace(
                /<meta\s+property="og:type"[\s\S]*?\/>/,
                `<meta property="og:type" content="website" />`
              )
              .replace(
                /<meta\s+property="og:title"[\s\S]*?\/>/,
                `<meta property="og:title" content="${escapeHtmlAttr(ogTitle)}" />`
              )
              .replace(
                /<meta\s+property="og:description"[\s\S]*?\/>/,
                `<meta property="og:description" content="${escapeHtmlAttr(ogDescription)}" />`
              )
              .replace(
                /<meta\s+property="og:url"[\s\S]*?\/>/,
                `<meta property="og:url" content="${escapeHtmlAttr(fullPageUrl)}" />`
              )
              .replace(
                /<meta\s+property="og:image"[\s\S]*?\/>/,
                `<meta property="og:image" content="${escapeHtmlAttr(ogImageUrl)}" />`
              )
              .replace(
                /<meta\s+property="og:image:alt"[\s\S]*?\/>/,
                `<meta property="og:image:alt" content="${escapeHtmlAttr(imageAlt)}" />`
              )
              .replace(
                /<meta\s+name="twitter:card"[\s\S]*?\/>/,
                `<meta name="twitter:card" content="summary_large_image" />`
              )
              .replace(
                /<meta\s+name="twitter:title"[\s\S]*?\/>/,
                `<meta name="twitter:title" content="${escapeHtmlAttr(ogTitle)}" />`
              )
              .replace(
                /<meta\s+name="twitter:description"[\s\S]*?\/>/,
                `<meta name="twitter:description" content="${escapeHtmlAttr(twitterDescription)}" />`
              )
              .replace(
                /<meta\s+name="twitter:image"[\s\S]*?\/>/,
                `<meta name="twitter:image" content="${escapeHtmlAttr(ogImageUrl)}" />`
              )
              .replace(
                /<meta\s+name="twitter:image:alt"[\s\S]*?\/>/,
                `<meta name="twitter:image:alt" content="${escapeHtmlAttr(imageAlt)}" />`
              );

            pageHtml = /<link\s+rel="canonical"[^>]*>/i.test(pageHtml)
              ? pageHtml.replace(
                  /<link\s+rel="canonical"[^>]*>/i,
                  `<link rel="canonical" href="${escapeHtmlAttr(fullPageUrl)}" />`
                )
              : pageHtml.replace(
                  '</head>',
                  `    <link rel="canonical" href="${escapeHtmlAttr(fullPageUrl)}" />\n  </head>`
                );

            if (item.inSitemap === false) {
              pageHtml = pageHtml.replace(
                '</head>',
                '    <meta name="robots" content="noindex, nofollow" />\n  </head>'
              );
            }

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
                  logo: `${siteOrigin}/assets/logo.png`,
                  image: `${siteOrigin}/assets/og-brainbuzz.jpg`,
                  email: 'info@orionfx.net',
                  description:
                    'Free online MCQ tests for Matric, Intermediate, CSS, NTS and MDCAT. Chapter-wise practice, board past papers and instant results in English and Urdu.',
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
                ? `<section><h2>Frequently Asked Questions</h2>${item.faqs
                    .map((f) => `<h3>${escapeHtmlAttr(f.q)}</h3><p>${escapeHtmlAttr(f.a)}</p>`)
                    .join('')}</section>`
                : '';

            const noscriptSummary = `<noscript><div style="padding:24px;font-family:sans-serif;line-height:1.6;max-width:960px;margin:0 auto">${rootNavHtml}<main><h1>${escapeHtmlAttr(
              item.h1
            )}</h1><p>${escapeHtmlAttr(item.intro)}</p>${topicsHtml}${faqHtml}</main>${rootFooterHtml}</div></noscript>`;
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
    <link rel="icon" type="image/png" sizes="64x64" href="${escapeHtmlAttr(`${iconPrefix}favicon.png`)}" />
    <link rel="icon" type="image/png" sizes="192x192" href="${escapeHtmlAttr(`${iconPrefix}favicon-192.png`)}" />
    <link rel="apple-touch-icon" sizes="180x180" href="${escapeHtmlAttr(`${iconPrefix}apple-touch-icon.png`)}" />
    <title>BrainBuzz Pakistan</title>
    <script>
      (function () {
        var path = window.location.pathname || '/';
        var configuredBase = ${JSON.stringify(configuredBase)};
        var known = ['classes','boards','subjects','competitive-exams','mcqs','quiz','mock','past-papers','study-resources','daily-challenge','leaderboard','blog','whats-new','about','contact','privacy-policy','terms-of-service','student-code-of-conduct','code-of-conduct','cookies-policy','delete-account','dashboard','profile','manage','login','admin'];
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

          // Generate sitemap.xml dynamically from seoRoutesManifest.json for all verified public routes
          const defaultLastMod = '2026-12-19';
          const sitemapEntries = routes
            .filter((r) => r.inSitemap !== false)
            .map(
              (r) =>
                `  <url>\n    <loc>${escapeXml(r.canonicalUrl || `${siteOrigin}${r.path}`)}</loc>\n    <lastmod>${escapeXml(r.dateModified || defaultLastMod)}</lastmod>\n    <priority>${r.priority.toFixed(1)}</priority>\n  </url>`
            )
            .join('\n\n');
          const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n\n${sitemapEntries}\n\n</urlset>\n`;
          fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');

          // Generate static noindex /admin/index.html for dedicated Administrator login
          const adminDir = path.join(distDir, 'admin');
          fs.mkdirSync(adminDir, {recursive: true});
          let adminHtml = cleanBaseHtml;
          if (basePath === './') {
            adminHtml = adminHtml
              .replace(/(["'])\.\/assets\//g, '$1../assets/')
              .replace(/(["'])\.\/(favicon(?:-\d+)?\.(?:ico|svg|png)|apple-touch-icon\.png)/g, '$1../$2');
          }
          const adminUrl = `${siteOrigin}/admin/`;
          adminHtml = adminHtml
            .replace(/<title>[\s\S]*?<\/title>/, '<title>Admin Sign In | BrainBuzz Pakistan</title>')
            .replace(
              /<meta\s+name="description"[\s\S]*?\/>/,
              '<meta name="description" content="Administrator sign-in portal for BrainBuzz Pakistan." />'
            )
            .replace(
              /<meta\s+property="og:title"[\s\S]*?\/>/,
              '<meta property="og:title" content="Admin Sign In | BrainBuzz Pakistan" />'
            )
            .replace(
              /<meta\s+property="og:description"[\s\S]*?\/>/,
              '<meta property="og:description" content="Administrator sign-in portal for BrainBuzz Pakistan." />'
            )
            .replace(
              /<meta\s+property="og:url"[\s\S]*?\/>/,
              `<meta property="og:url" content="${escapeHtmlAttr(adminUrl)}" />`
            )
            .replace(
              /<meta\s+name="twitter:title"[\s\S]*?\/>/,
              '<meta name="twitter:title" content="Admin Sign In | BrainBuzz Pakistan" />'
            )
            .replace(
              /<meta\s+name="twitter:description"[\s\S]*?\/>/,
              '<meta name="twitter:description" content="Administrator sign-in portal for BrainBuzz Pakistan." />'
            );
          adminHtml = /<link\s+rel="canonical"[^>]*>/i.test(adminHtml)
            ? adminHtml.replace(
                /<link\s+rel="canonical"[^>]*>/i,
                `<link rel="canonical" href="${escapeHtmlAttr(adminUrl)}" />`
              )
            : adminHtml.replace(
                '</head>',
                `    <link rel="canonical" href="${escapeHtmlAttr(adminUrl)}" />\n  </head>`
              );
          adminHtml = adminHtml.replace(
            '</head>',
            '    <meta name="robots" content="noindex, nofollow" />\n  </head>'
          );
          fs.writeFileSync(path.join(adminDir, 'index.html'), adminHtml, 'utf-8');

          const publicRobotsPath = path.resolve(__dirname, 'public/robots.txt');
          if (!fs.existsSync(publicRobotsPath)) {
            const robotsTxt = `# BrainBuzz Pakistan - Robots.txt\n# Website: ${siteOrigin}/\n\nUser-agent: *\nAllow: /\n\nDisallow: /admin/\nDisallow: /manage/\nDisallow: /dashboard/\nDisallow: /profile/\nDisallow: /login/\nDisallow: /delete-account/\n\nSitemap: ${siteOrigin}/sitemap.xml\n`;
            fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf-8');
          }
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
