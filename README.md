# BrainBuzz Pakistan

### Learn Smart. Practice More. Achieve Higher.

**BrainBuzz Pakistan** is an independent, bilingual educational learning, MCQ practice, and examination preparation platform designed for school, college, Cambridge, and competitive examination candidates across Pakistan.

The platform brings together board-wise and class-wise MCQs, chapter-based learning, yearly and board past papers, study resources, online quizzes, timed mock examinations, student performance analytics, and competitive exam preparation in one place.

**Official Domain:** [https://brainbuzzpakistan.site.je/](https://brainbuzzpakistan.site.je/)  
**Designed and Developed by [Orion Fx](https://github.com/orionfxservis)**

---

## 1. Project Information

| Detail | Information |
|---|---|
| Project Name | BrainBuzz Pakistan |
| Website / Domain | https://brainbuzzpakistan.site.je/ |
| GitHub Repository | https://github.com/orionfxservis/BrainBuzzPakistan |
| Developer & Operator | Orion Fx |
| Contact Email | info@orionfx.net |
| Platform Type | Educational Web Application |
| Target Audience | School, college, Cambridge & competitive exam students |
| Primary Market | Pakistan |
| Supported Languages | English and Urdu (with RTL support) |
| Default Theme | Dark (with Light mode toggle) |
| Frontend Framework | React 19 |
| Programming Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Build Tool | Vite 8 (with Multi-Route Static HTML & Sitemap Generation) |
| Backend Services | Firebase Auth, Cloud Firestore, Firebase Storage & Express.js API |
| Payment & Monetization | JazzCash, Easypaisa, Bank Transfer & Google AdSense |

---

## 2. Project Objectives

BrainBuzz Pakistan aims to make examination preparation more accessible, organized, and effective across Pakistan.

The main objectives are:

- Provide a centralized MCQ practice platform for Pakistani and Cambridge-stream students.
- Organize educational content according to examination boards, academic classes/levels, subjects, and chapters.
- Support bilingual English and Urdu learning with right-to-left (RTL) script rendering.
- Provide interactive step-by-step Practice Mode and timed Mock Test Mode examinations with PDF scorecards.
- Offer Standard Board Papers, **Yearly Past Papers - Free**, and **Yearly Compiled Past Papers** with attached downloadable question paper files and formatted PDF export.
- Support teachers and administrators with streamlined content publishing, standardized management tables, user/role permissions, finance verification, and grading tools.
- Help students prepare for competitive examinations and entry tests (CSS, FPSC, PPSC, SPSC, NTS, MDCAT, NCCIA).
- Maintain high search-engine and AI-crawler discoverability via static route pre-rendering, Open Graph/Twitter cards, `sitemap.xml`, `robots.txt`, and `llms.txt`.

---

## 3. Main Website Sections and Page Structure

The website is organized into educational, examination, student-account, and administration sections under `https://brainbuzzpakistan.site.je/`.

### 3.1 Home Page

**URL:** `/`

The home page is the main entry point of BrainBuzz Pakistan. It introduces the platform and links directly to key examination preparation sections.

Main content areas include:

- Main introductory hero banner and quick platform pathways.
- **Prepare for Matric & Intermediate Examinations** (Class 9, Class 10, First Year, Second Year).
- **Explore Pakistani Education Boards** (Sindh Board, Federal Board FBISE, Punjab Board, AKU-EB, Cambridge O & A Level).
- **Practise Subject-Wise MCQs** (14 academic and competitive subjects).
- **Take Online Mock Examinations** (Practice Mode, Timed Mock Mode, Daily Challenge, Leaderboard).
- Competitive examination preparation tracks (CSS, FPSC, NTS, MDCAT, NCCIA).
- Study notes, formula sheets, and past papers overview.
- Responsive **Google AdSense 728×90 horizontal banners** placed cleanly below the four primary home sections (*Matric & Intermediate*, *Education Boards*, *Subject-Wise MCQs*, and *Online Mock Examinations*).
- Contact section and bilingual footer.

### 3.2 Classes and Grade Preparation

**URL:** `/classes/`

Provides class-wise access to MCQs, study notes, past papers, and timed assessments.

Supported academic grades and examination levels include:

| Class / Level | Preparation Coverage |
|---|---|
| Grade 9 | Class 9 / 9th Class (Matric Part I / SSC-I) |
| Grade 10 | Class 10 / 10th Class (Matric Part II / SSC-II) |
| First Year | Class 11 / Intermediate Part I (FSc / ICS / ICom) |
| Second Year | Class 12 / Intermediate Part II (FSc / ICS / ICom) |
| O-Level / O Level | Cambridge GCE O Level |
| IGCSE | Cambridge IGCSE |
| AS-Level | Cambridge GCE AS Level |
| A2-Level | Cambridge GCE A2 Level |
| AS & A Level | Combined Cambridge AS & A Level Past Papers |
| Pre U | Cambridge Pre-U Past Papers |
| General | Competitive & recruitment examination preparation |

Class-specific pages:

- `/classes/class-9/`
- `/classes/class-10/`
- `/classes/first-year/`
- `/classes/second-year/`
- `/classes/o-level/`
- `/classes/as-level/`
- `/classes/a2-level/`

### 3.3 Education Boards

**URL:** `/boards/`

Provides board-wise examination preparation and access to relevant syllabi, blueprints, and practice content.

Represented board categories:

1. Sindh Board (BSEK Karachi, BIEK Karachi, Hyderabad, Sukkur, Larkana & Mirpurkhas)
2. Federal Board (FBISE Islamabad & Overseas SLO-Based Curriculum)
3. Punjab Board (BISE Lahore, Rawalpindi, Multan, Faisalabad & all Punjab PCTB boards)
4. O & A Level (Cambridge CAIE: O Level, IGCSE, AS & A Level, Pre U)
5. Aga Khan University Examination Board (AKU-EB)
6. Competitive Exams (FPSC, PPSC, SPSC, NTS, CSS, PMS, MDCAT, NCCIA)

Board-specific landing pages:

- `/boards/sindh-board/`
- `/boards/federal-board/`
- `/boards/punjab-board/`
- `/boards/aga-khan-board/`
- `/boards/o-and-a-level/`

### 3.4 Subjects and Chapters

**URL:** `/subjects/`

Provides a directory across **14 academic and competitive subjects**:

- `/subjects/physics/` — Physics
- `/subjects/chemistry/` — Chemistry
- `/subjects/biology/` — Biology
- `/subjects/mathematics/` — Mathematics
- `/subjects/computer-science/` — Computer Science
- `/subjects/english/` — English
- `/subjects/pakistan-studies/` — Pakistan Studies
- `/subjects/islamic-studies/` — Islamic Studies
- `/subjects/general-knowledge/` — General Knowledge
- `/subjects/current-affairs/` — Current Affairs
- `/subjects/everyday-science/` — Everyday Science
- `/subjects/economics/` — Economics
- `/subjects/accounting/` — Accounting
- `/subjects/urdu/` — Urdu

### 3.5 MCQs Bank

**URL:** `/mcqs/`

A searchable, filterable MCQ bank supporting instant revision and bookmarking:

- Keyword search across questions and topics.
- Filters by examination board, class/grade, subject, difficulty (`Easy`, `Medium`, `Hard`), and language (`English`, `Urdu`, `Bilingual`).
- Expandable answer keys and conceptual explanations.
- Student question bookmarking and custom quiz launching.

### 3.6 Past Papers and Class Papers

**URL:** `/study-resources/past-papers/`

Provides structured access to board, class, and yearly Cambridge examination papers.

Supported **Paper Series Categories**:

- **Standard / Board Papers** (Sindh, Federal FBISE, Punjab, AKU-EB, CAIE, Competitive)
- **Yearly Past Papers - Free** (with dedicated grade dropdown support for `AS & A Level`, `IGCSE`, `O Level`, `Pre U`)
- **Yearly Compiled Past Papers** (with dedicated grade dropdown support for `AS & A Level`, `IGCSE`, `O Level`)

Supported paper types:

- Past Paper
- Model Paper
- Guess Paper
- Syllabus Guide

Each paper record can include:

- Paper Title
- Paper Series (`Standard / Board Papers`, `Yearly Past Papers - Free`, `Yearly Compiled Past Papers`)
- Examination Board, Grade/Level, Subject, Examination Year, Paper Type, Duration (mins), and Total Marks
- Structured sections, instructions, and questions/topics
- **Attached Question Paper File Upload** (downloadable directly by students alongside formatted PDF export)

### 3.7 Study Resources Library

**URL:** `/study-resources/`

A central library for notes, study guides, formula sheets, and solved question explanations.

Additional dedicated resource pages:

- `/study-resources/past-papers/` — Past & Model Papers Library
- `/study-resources/notes/` — Bilingual Study Notes & Formula Sheets
- `/study-resources/solved-questions/` — Solved Questions & Explanations Library

### 3.8 Online Quiz and Practice Tests

**URL:** `/quiz/`

Interactive testing center supporting:

- Board, class, and subject-filtered test generation.
- **Practice Mode** (immediate answer feedback and explanation per question).
- **Timed Mock Test Mode** (countdown timer, exam simulation, automatic grading).
- Completed attempt saving to student history and downloadable **PDF scorecards**.

### 3.9 Board and Competitive Mock Tests

**URL:** `/mock/`

Dedicated hub for launching timed mock examination tracks across Sindh Board, Federal Board (FBISE), Punjab Board, Cambridge O & A Level, AKU-EB, and competitive assessments (FPSC, PPSC, NTS, MDCAT, NCCIA).

### 3.10 Competitive Examinations Directory

**URL:** `/competitive-exams/`

Dedicated preparation hubs:

- **CSS MPT & PMS (`/competitive-exams/css/`)**: General Science & Ability, Pakistan Affairs, English Precis & Composition, Islamic Studies, and CSS MPT screening.
- **FPSC, PPSC & SPSC (`/competitive-exams/fpsc/`)**: BS-16 and BS-17 one-paper screening practice.
- **NTS NAT & GAT (`/competitive-exams/nts/`)**: Verbal, Quantitative, Analytical, and Subject aptitude drills.
- **MDCAT (`/competitive-exams/mdcat/`)**: Medical & Dental college entrance tests in Biology, Chemistry, Physics, and English.
- **NCCIA & FIA Cyber Wing (`/competitive-exams/nccia/`)**: PECA 2016 cyber law, digital forensics, network security, and general aptitude.

### 3.11 Daily Challenge & Student Leaderboard

- **Daily Challenge (`/daily-challenge/`)**: 5-question daily general knowledge and subject sprint, completion tracking, points, and study streaks.
- **Student Leaderboard (`/leaderboard/`)**: Privacy-safe national rankings displaying student study names, points, completed quiz counts, average percentages, streaks, and badges.

### 3.12 Blog and What's New

- **Blog (`/blog/`)**: Study guides, syllabus updates, exam alerts, and preparation tips.
- **What's New (`/whats-new/`)**: Latest platform announcements, newly published yearly past papers, and examination updates.

### 3.13 Student Dashboard, Profile & Onboarding

- **Student Dashboard (`/dashboard/`)**: Completed quiz attempts, score analytics, subject performance breakdown, saved bookmarks, downloadable PDF reports, parent/guardian notification options, and paid class access status.
- **Profile & Settings (`/profile/`)**: Display name, examination board, grade/class, preferred language (`English` / `Urdu`), parent/guardian notification settings, theme toggle, and class subscription status.
- **Student Onboarding (`StudentOnboardingForm`)**: Guides new students through profile setup and class access options.

### 3.14 Login and Authentication

**URL:** `/login/`

Uses Firebase Authentication (Google Sign-In) with role-based permissions:

| Role | Access |
|---|---|
| Student | Practice, quizzes, mock tests, past papers, bookmarks, dashboard, and profile |
| Teacher | Question, paper, resource, blog, and grading management scoped to assigned boards/grades/sections |
| Administrator | Full Admin Studio access across all platform sections, users, finance, and reports |

### 3.15 Admin Studio & Teacher Management

**URL:** `/manage/` (with dedicated `/admin/` sign-in entry)

The Admin Studio provides a clean, non-animated menu bar and standardized compact forms and tables across every section:

| Admin / Manage Section | Purpose |
|---|---|
| **Dashboard** (`AdminDashboardView`) | Platform overview KPIs and quick administrative shortcuts |
| **Question Bank** | Dedicated **MCQs Bank Manager (All Boards & Classes)** for creating, editing, cloning, filtering, and publishing bilingual MCQs (without cluttering the view with unrelated cards) |
| **Manage Users** (`AdminUserManagementSection`) | Manage student, teacher, and admin roles, permitted sections, boards, and grades |
| **Manage Finance** (`AdminFinanceSection`) | Review PKR 299 seasonal class purchases, JazzCash/Easypaisa transactions, and manual bank transfer approvals |
| **Reports** (`AdminReportsSection`) | Platform analytics across quizzes, enrollments, payments, and subject coverage |
| **Papers & Content** | Unified content management tabs: **Past & Class Papers** (with `Yearly Past Papers - Free`, `Yearly Compiled Past Papers`, CAIE `AS & A Level` / `IGCSE` / `O Level` / `Pre U` grades, and question paper file uploads), **Study Resources**, **Blog & What's New**, **Mark Answers** (Grading), and **Contact Inbox** |
| **Profile & Language** | Personal profile preferences, theme, and English/Urdu language controls |

### 3.16 Contact Us & About Us

- **About Us (`/about/`)**: Mission, educational coverage, pricing transparency, and Orion Fx operator background.
- **Contact Us (`/contact/`)**: Support and academic inquiry form persisted to Firestore and optionally forwarded via server API (`/api/contact`), viewable in Admin **Contact Inbox**.

### 3.17 Legal, Privacy & Account Deletion Pages

| Page | App URL | Static HTML Document |
|---|---|---|
| Privacy Policy | `/privacy-policy/` | `pages/policy.html` |
| Terms of Service | `/terms-of-service/` | `pages/terms-of-service.html` |
| Cookies Policy | `/cookies-policy/` | `pages/cookies-policy.html` |
| Student Code of Conduct | `/student-code-of-conduct/` | `pages/student-code-of-conduct.html` |
| Delete Account | `/delete-account/` (`noindex`) | — |

A cookie consent banner (`CookieConsentBanner.tsx`) is also displayed to manage cookie preferences.

---

## 4. Website Navigation Structure

**Primary Navigation**

- MCQs (`/mcqs/`)
- Quiz (`/quiz/`)
- Past Papers (`/study-resources/past-papers/`)
- CSS Prep (`/competitive-exams/css/`)
- NCCIA Prep (`/competitive-exams/nccia/`)
- What's New (`/whats-new/`)
- About Us (`/about/`)
- Contact Us (`/contact/`)

**Explore Menu**

- Classes (`/classes/`)
- Boards (`/boards/`)
- Subjects (`/subjects/`)
- Study Resources (`/study-resources/`)
- Daily Challenge (`/daily-challenge/`)
- Leaderboard (`/leaderboard/`)
- Blog (`/blog/`)

**Account & Admin Navigation**

- Sign In (`/login/`)
- Student Dashboard (`/dashboard/`)
- Admin Studio sections when signed in as Administrator (`Dashboard`, `Question Bank`, `Manage Users`, `Manage Finance`, `Reports`, `Papers & Content`, `Profile & Language`)
- Teacher Studio (`/manage/`) when signed in as Teacher
- Sign Out

---

## 5. Languages and User Interface

- **Bilingual Support:** Full English and Urdu interface with automatic `dir="rtl"` / `dir="ltr"` switching and `Noto Sans Arabic` typography support.
- **Themes:** Dark mode (default) and Light mode persisted across sessions.
- **Standardized Admin Tables & Forms:** Compact, high-density uniform form heights and table layouts across Question Bank, Papers & Content, Study Resources, Blog & What's New, Manage Users, Manage Finance, Reports, and Profile & Language.
- **Responsive Design:** Desktop, tablet, and mobile layouts including clean 728×90 AdSense horizontal banner containers.

---

## 6. Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | Component-based single-page application |
| TypeScript | Strict type safety across routes, data, and UI |
| Vite 8 | Fast bundling, dev middleware, and SSG SEO route generation |
| Tailwind CSS 4 | Utility-first styling with CSS custom design tokens |
| Lucide React | Crisp vector iconography |
| Motion | Selective UI transitions |

### Backend, Cloud & Monetization

| Technology | Purpose |
|---|---|
| Firebase Authentication | Google Sign-In and session management |
| Cloud Firestore | Real-time NoSQL storage for MCQs, papers, resources, users, quizzes, and finance records |
| Firebase Storage | Uploaded question paper files and study resource attachments |
| Express.js (`server.ts`) | Backend API server for payments, email notifications, contact submissions, and SPA hosting |
| Nodemailer | Parent/guardian score notifications and contact email forwarding via SMTP |
| JazzCash & Easypaisa APIs | Direct online checkout integration (alongside bank transfer verification) |
| Google AdSense | Responsive 728×90 horizontal display ad placements |
| jsPDF | Client-side PDF generation for scorecards and past/model paper exports |

---

## 7. Firebase Integration

Firebase provides authentication, cloud persistence, and file storage:

- **Firebase Authentication:** Google Sign-In (`AuthContext.tsx`) with custom role assignment (`student`, `teacher`, `admin`).
- **Cloud Firestore:** Stores `users`, `questions`, `papers`, `resources`, `blogs`, `bookmarks`, `attempts`, `leaderboard`, `notifications`, `finance`, and `contactMessages`.
- **Firebase Storage:** Stores uploaded question paper attachments (`Past & Class Papers`) and study materials (`Study Resources`).
- **Security Rules:** Enforced via `firestore.rules`, validated with `@firebase/eslint-plugin-security-rules` and `firestore.rules.test.ts` (documented in `security_spec.md`).

---

## 8. Application Architecture

```text
BrainBuzzPakistan/
│
├── .github/
│   └── workflows/
│       └── deploy.yml
│
├── pages/                                 # Standalone static legal HTML pages (with OG/JSON-LD)
│   ├── cookies-policy.html
│   ├── policy.html
│   ├── student-code-of-conduct.html
│   └── terms-of-service.html
│
├── public/
│   ├── .htaccess
│   ├── .nojekyll
│   ├── apple-touch-icon.png
│   ├── favicon.ico / favicon.png / favicon-192.png
│   ├── llms.txt                           # AI & LLM crawler platform guide
│   ├── robots.txt                         # Search engine crawl directives
│   ├── sitemap.xml                        # 53 indexable public URLs with lastmod
│   ├── assets/
│   │   ├── og-brainbuzz.jpg               # 1200x630 Open Graph share image
│   │   └── ...
│   └── data/
│
├── src/
│   ├── components/
│   │   ├── AdSenseBanner.tsx              # 728x90 horizontal AdSense banner component
│   │   ├── AdminDashboardView.tsx
│   │   ├── AdminFinanceSection.tsx
│   │   ├── AdminReportsSection.tsx
│   │   ├── AdminUserManagementSection.tsx
│   │   ├── ContactSection.tsx
│   │   ├── CookieConsentBanner.tsx
│   │   ├── ErrorBoundary.tsx
│   │   ├── Footer.tsx
│   │   ├── Navbar.tsx
│   │   ├── StudentOnboardingForm.tsx
│   │   └── ui/
│   │       └── PlatformUI.tsx
│   │
│   ├── context/
│   │   ├── AuthContext.tsx
│   │   ├── DataContext.tsx
│   │   ├── LanguageContext.tsx
│   │   └── ThemeContext.tsx
│   │
│   ├── data/
│   │   ├── seoCatalog.ts
│   │   ├── seoRoutesManifest.json         # 54 route definitions (53 indexed + 1 noindex)
│   │   └── syllabusData.ts
│   │
│   ├── lib/
│   │   ├── firebase.ts
│   │   ├── firestoreError.ts
│   │   ├── i18n.ts
│   │   ├── pdfExport.ts
│   │   └── router.ts                      # History routing + runtime SEO/OG synchronization
│   │
│   ├── pages/
│   │   ├── AboutPage.tsx
│   │   ├── BoardsPage.tsx
│   │   ├── ClassPapersPage.tsx
│   │   ├── ClassesPage.tsx
│   │   ├── CssPrepPage.tsx
│   │   ├── DailyChallengePage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── HomePage.tsx
│   │   ├── LeaderboardPage.tsx
│   │   ├── LegalPages.tsx
│   │   ├── LoginPage.tsx
│   │   ├── ManagePage.tsx
│   │   ├── McqsPage.tsx
│   │   ├── MockTestsPage.tsx
│   │   ├── NcciaPrepPage.tsx
│   │   ├── ProfilePage.tsx
│   │   ├── QuizPage.tsx
│   │   ├── SeoDetailPage.tsx
│   │   ├── StudyResourcesPage.tsx
│   │   ├── SubjectsPage.tsx
│   │   └── WhatsNewPage.tsx
│   │
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── types.ts
│
├── .env.example
├── .gitignore
├── eslint.config.js
├── firebase-applet-config.json
├── firebase-blueprint.json
├── firestore.rules
├── firestore.rules.test.ts
├── index.html
├── metadata.json
├── package.json
├── security_spec.md
├── server.ts
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 9. SEO, Open Graph & AI Crawler Support

All SEO metadata and URLs are synchronized around **`https://brainbuzzpakistan.site.je/`**:

- **Route Manifest (`src/data/seoRoutesManifest.json`):** Defines **54 routes** (**53 indexable public URLs** plus `/delete-account/` marked `inSitemap: false` / `noindex`).
- **Static HTML Pre-Rendering (`vite.config.ts`):** During `npm run build`, generates dedicated `index.html` directories for all public routes plus `/admin/` (`noindex`) and `404.html`.
- **Sitemap (`public/sitemap.xml` & `dist/sitemap.xml`):** Includes `<loc>`, `<lastmod>`, and `<priority>` for all 53 indexable URLs (including `/mock/`, `/whats-new/`, `/study-resources/past-papers/`, classes, boards, subjects, competitive exams, and legal pages).
- **AI Discovery (`public/llms.txt`):** Summarizes current routes, 14 subjects, boards, CAIE levels, Yearly Past Papers series, Mock Tests, pricing, and contact details for LLM/AI crawlers.
- **Robots (`public/robots.txt`):** Allows public crawling and disallows private portals (`/admin/`, `/manage/`, `/dashboard/`, `/profile/`, `/login/`, `/delete-account/`).
- **Open Graph & Twitter Cards:** Consistent across `index.html`, runtime `syncDocumentSeo()` (`src/lib/router.ts`), Vite build output, and static `pages/*.html` files — including `og:image`, `og:image:secure_url`, `og:image:type` (`image/jpeg`), `og:image:width` (`1200`), `og:image:height` (`630`), `og:locale` (`en_PK`), `og:locale:alternate` (`ur_PK`), and `twitter:card` (`summary_large_image`).
- **JSON-LD Structured Data:** `EducationalOrganization`, `WebPage`, `BreadcrumbList`, and `FAQPage` schemas.

---

## 10. Server API & Student Assessment Features

The Express server (`server.ts`) runs on port `3000` alongside Vite in development (`npm run dev`) and serves the built application in production (`npm start`):

```text
GET  /api/health
GET  /api/payments/config
POST /api/payments/initiate
POST /api/notify-parent
POST /api/contact
```

- **Assessment & PDF Reports:** Automatic grading, percentage calculation, teacher feedback, and client-side PDF scorecards (`jsPDF`).
- **Parent / Guardian Notifications:** Sends student quiz performance emails via `POST /api/notify-parent` when SMTP settings are configured.
- **Online Payments:** Supports **JazzCash** (`sandbox.jazzcash.com.pk` or production merchant credentials) and **Easypaisa** initiation via `/api/payments/initiate`, plus manual bank transfer receipt verification in **Manage Finance**.

---

## 11. Installation and Local Development

### Requirements

- Node.js 22+
- npm
- Git
- Firebase project configuration (`firebase-applet-config.json`)

### Setup & Run

```bash
git clone https://github.com/orionfxservis/BrainBuzzPakistan.git
cd BrainBuzzPakistan
npm install --legacy-peer-deps
```

Copy `.env.example` to `.env` and configure any optional integrations:

```env
GEMINI_API_KEY="MY_GEMINI_API_KEY"
APP_URL="https://brainbuzzpakistan.site.je"

# Optional SMTP settings for live parent grade notification emails
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM=

# Optional JazzCash & Easypaisa Merchant Portal API
JAZZCASH_ENV=sandbox
JAZZCASH_MERCHANT_ID=
JAZZCASH_PASSWORD=
JAZZCASH_INTEGRITY_SALT=

EASYPAISA_ENV=sandbox
EASYPAISA_STORE_ID=
EASYPAISA_HASH_KEY=

# Optional Google AdSense Client & Horizontal Banner Slot IDs (728x90)
VITE_ADSENSE_CLIENT_ID=
VITE_ADSENSE_SLOT_HOME_1=
VITE_ADSENSE_SLOT_HOME_2=
VITE_ADSENSE_SLOT_HOME_3=
VITE_ADSENSE_SLOT_HOME_4=
```

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts Express + Vite dev server on port `3000` |
| `npm run build` | Builds production bundle and generates static SEO HTML & `dist/sitemap.xml` |
| `npm start` | Starts production Express server (`node server.ts`) |
| `npm run preview` | Previews the Vite production build |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |

---

## 12. Deployment & Production Notes

**Live Website:** [https://brainbuzzpakistan.site.je/](https://brainbuzzpakistan.site.je/)

- **Static Hosting + `.htaccess`:** `npm run build` outputs clean static route directories, `404.html`, `.nojekyll`, `sitemap.xml`, `robots.txt`, `llms.txt`, and `public/.htaccess` routing rules into `dist/`.
- **Full-Stack Hosting (`node server.ts`):** When deploying on Node.js hosting, `server.ts` serves both `/api/*` endpoints (JazzCash/Easypaisa initiation, SMTP parent alerts, contact forwarding) and the compiled `dist/` frontend.
- **Security Rules:** Always deploy and verify `firestore.rules` before modifying production Firestore collections.

---

## 13. Pricing and Access Model

| Item | Policy |
|---|---|
| Free Access | Ad-supported free access to MCQs, daily challenges, study guides, and free yearly past papers |
| Paid Class Access | **PKR 299** per selected class, per examination season |
| Scope | Covers all eligible subjects, bilingual English/Urdu practice, explanations, and mock tests for the selected class |
| Payment Channels | JazzCash, Easypaisa, and direct Bank Transfer (verified via Admin Finance) |

---

## 14. Ownership & Support

**Designed & Developed By: Orion Fx**

- **Official Website:** [https://brainbuzzpakistan.site.je/](https://brainbuzzpakistan.site.je/)
- **Contact Page:** [https://brainbuzzpakistan.site.je/contact/](https://brainbuzzpakistan.site.je/contact/)
- **Support Email:** `info@orionfx.net`
- **GitHub Repository:** [https://github.com/orionfxservis/BrainBuzzPakistan](https://github.com/orionfxservis/BrainBuzzPakistan)

BrainBuzz Pakistan is an independent educational platform operated by Orion Fx and does not claim official affiliation with Pakistani examination boards, Cambridge Assessment International Education (CAIE), universities, or government authorities unless expressly stated.

---

**BrainBuzz Pakistan — Learn Smart. Practice More. Achieve Higher.**  
**A Project by Orion Fx.**
