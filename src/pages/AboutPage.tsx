import React from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Cpu,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  HelpCircle,
  Layers,
  Mail,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { PageBanner } from '../components/ui/PlatformUI';
import { toHref } from '../lib/router';
import type { PageRoute } from '../types';

interface AboutPageProps {
  onNavigate: (route: PageRoute) => void;
  onNavigatePath?: (path: string) => void;
}

const ABOUT_TOC_ITEMS = [
  { id: 'about-section-1', label: '1. Who We Are' },
  { id: 'about-section-2', label: '2. Our Mission' },
  { id: 'about-section-3', label: '3. Our Vision' },
  { id: 'about-section-4', label: '4. Our Educational Services' },
  { id: 'about-section-5', label: '5. Question Collection & Structure' },
  { id: 'about-section-6', label: '6. Who Can Use BrainBuzz Pakistan?' },
  { id: 'about-section-7', label: '7. Free and Paid Learning Access' },
  { id: 'about-section-8', label: '8. Commitment to Quality' },
  { id: 'about-section-9', label: '9. Technology & Student Experience' },
  { id: 'about-section-10', label: '10. Student Privacy & Online Safety' },
  { id: 'about-section-11', label: '11. Independent Educational Platform' },
  { id: 'about-section-12', label: '12. Why Choose BrainBuzz Pakistan?' },
  { id: 'about-section-13', label: '13. Our Future Goals' },
  { id: 'about-section-14', label: '14. Our Developer and Operator' },
  { id: 'about-section-15', label: '15. Get Started' },
  { id: 'about-faqs', label: 'Frequently Asked Questions (16)' },
];

const EDUCATIONAL_SERVICES = [
  {
    code: '4.1',
    title: 'Online MCQ Practice',
    desc: 'Structured multiple-choice practice across classes, subjects and chapters to strengthen recall, speed and conceptual accuracy.',
    linkLabel: 'Explore MCQs',
    path: '/mcqs/',
    route: 'mcqs' as PageRoute,
  },
  {
    code: '4.2',
    title: 'Board-Wise Examination Preparation',
    desc: 'Initial academic focus on Sindh examination boards, alongside structured categories for Federal Board, Punjab Board, O & A Level, Aga Khan University and competitive examinations.',
    linkLabel: 'Examination Boards',
    path: '/boards/',
    route: 'boards' as PageRoute,
  },
  {
    code: '4.3',
    title: 'Matric Classes 9 & 10',
    desc: 'Dedicated Secondary School Certificate (SSC) MCQ preparation covering key Matric subjects according to published syllabus categories.',
    links: [
      { label: 'Class 9 MCQs', path: '/classes/class-9/', route: 'classes' as PageRoute },
      { label: 'Class 10 MCQs', path: '/classes/class-10/', route: 'classes' as PageRoute },
    ],
  },
  {
    code: '4.4',
    title: 'Intermediate Classes 11 & 12',
    desc: 'Higher Secondary School Certificate (HSSC) preparation for First Year (Class 11) and Second Year (Class 12) students across academic groups.',
    links: [
      { label: 'First Year (Class 11)', path: '/classes/first-year/', route: 'classes' as PageRoute },
      { label: 'Second Year (Class 12)', path: '/classes/second-year/', route: 'classes' as PageRoute },
    ],
  },
  {
    code: '4.5',
    title: 'Subject-Wise & Chapter-Wise Practice',
    desc: 'Organised subject and chapter tracks so learners can focus on specific syllabus units rather than searching through unorganised material.',
    linkLabel: 'Browse Subjects',
    path: '/subjects/',
    route: 'subjects' as PageRoute,
  },
  {
    code: '4.6',
    title: 'English & Urdu Educational Content',
    desc: 'Designed to support bilingual learning in both English and Urdu, depending on question and resource availability in each category.',
    linkLabel: 'Start Practising',
    path: '/mcqs/',
    route: 'mcqs' as PageRoute,
  },
  {
    code: '4.7',
    title: 'Quizzes & Mock Tests',
    desc: 'Timed quizzes and mock tests that help students practise under realistic assessment conditions and build examination confidence.',
    links: [
      { label: 'Online Quiz', path: '/quiz/', route: 'quiz' as PageRoute },
      { label: 'Mock Tests', path: '/mock/', route: 'mock' as PageRoute },
    ],
  },
  {
    code: '4.8',
    title: 'Answer Review & Explanations',
    desc: 'Immediate result checking and answer explanations where available, helping learners understand why an answer is correct and learn from mistakes.',
    linkLabel: 'Try Quiz Mode',
    path: '/quiz/',
    route: 'quiz' as PageRoute,
  },
  {
    code: '4.9',
    title: 'Competitive Examination Preparation',
    desc: 'Preparation categories supporting CSS, NTS, MDCAT and general-knowledge assessments for higher-education and career candidates.',
    linkLabel: 'Competitive Prep',
    path: '/competitive-exams/css/',
    route: 'css-prep' as PageRoute,
  },
  {
    code: '4.10',
    title: 'Educational Articles & Learning Resources',
    desc: 'Study tips, examination guidance, syllabus updates and past-paper resources to help students plan consistent revision routines.',
    linkLabel: 'Read Blog & Guides',
    path: '/blog/',
    route: 'blog' as PageRoute,
  },
];

const WHY_CHOOSE_ITEMS = [
  {
    title: 'Organised Learning',
    color: '#ff6a3d',
    desc: 'Questions are grouped clearly by board category, board, class, group, subject and chapter so students always know where to study next.',
  },
  {
    title: 'Regular Practice',
    color: '#0fb5a8',
    desc: 'Consistent MCQ drills and self-tests encourage steady revision habits throughout the academic year rather than last-minute cramming.',
  },
  {
    title: 'Bilingual Accessibility',
    color: '#3b82f6',
    desc: 'Built to serve learners in English and Urdu so students from diverse educational backgrounds can practise in a familiar language.',
  },
  {
    title: 'Flexible Preparation',
    color: '#8b5cf6',
    desc: 'Accessible online from desktop or mobile browsers, allowing students to study at home, school or on their own schedule.',
  },
  {
    title: 'Learning Through Mistakes',
    color: '#16a34a',
    desc: 'Instant scoring and answer reviews help students spot weak chapters early and turn mistakes into lasting understanding.',
  },
  {
    title: 'Student-Focused Experience',
    color: '#ec4899',
    desc: 'Clear navigation, distraction-free layouts and straightforward policies designed around the real needs of Pakistani learners.',
  },
  {
    title: 'Continuous Development',
    color: '#d97706',
    desc: 'Ongoing expansion of subjects, chapters, practice tests and learning tools under the technical stewardship of Orion Fx.',
  },
];

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate, onNavigatePath }) => {
  const goTo = (path: string, fallbackRoute: PageRoute) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (onNavigatePath) {
      onNavigatePath(path);
    } else {
      onNavigate(fallbackRoute);
    }
  };

  const scrollToSection = (id: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-6 text-start">
      <div className="max-w-[1040px] mx-auto space-y-6">
        {/* Hero Banner (Single H1 on page) */}
        <PageBanner
          eyebrow="Learn. Practise. Prepare. Progress."
          eyebrowColor="var(--co)"
          icon={<GraduationCap className="w-4 h-4" />}
          title="About Us – BrainBuzz Pakistan"
          description="Welcome to BrainBuzz Pakistan, an online educational and examination-preparation platform created to help students learn more effectively, strengthen their knowledge and prepare confidently for academic examinations and competitive tests."
        >
          <a
            href={toHref('/mcqs/')}
            onClick={goTo('/mcqs/', 'mcqs')}
            className="bb-btn sm no-underline"
          >
            Explore MCQs
          </a>
          <a
            href={toHref('/boards/')}
            onClick={goTo('/boards/', 'boards')}
            className="bb-btn te sm no-underline"
          >
            Examination Boards
          </a>
          <a
            href={toHref('/contact/')}
            onClick={goTo('/contact/', 'contact')}
            className="bb-btn gh sm no-underline"
          >
            Contact Us
          </a>
        </PageBanner>

        {/* Platform Identity Bar */}
        <div className="bb-panel a grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm text-[var(--mut)]">
          <div>
            <strong className="text-[var(--ink)] block">Website</strong>
            <a
              href="https://brainbuzzpakistan.site.je/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--co)] font-bold underline break-all"
            >
              https://brainbuzzpakistan.site.je/
            </a>
          </div>
          <div>
            <strong className="text-[var(--ink)] block">Developer / Operator</strong>
            <span>Orion Fx</span>
          </div>
          <div>
            <strong className="text-[var(--ink)] block">Contact</strong>
            <a href="mailto:info@orionfx.net" className="text-[var(--co)] font-bold underline">
              info@orionfx.net
            </a>
          </div>
          <div>
            <strong className="text-[var(--ink)] block">Platform Languages</strong>
            <span>English and Urdu</span>
          </div>
        </div>

        {/* Clickable Table of Contents */}
        <nav
          aria-label="About Us Table of Contents"
          className="bb-panel a space-y-4"
          dir="ltr"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
                Quick Navigation
              </div>
              <p className="text-sm font-extrabold text-[var(--ink)] m-0">
                Table of Contents
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <a
                href="#about-section-4"
                onClick={scrollToSection('about-section-4')}
                className="text-xs font-bold px-3 py-1.5 rounded-lg border border-[var(--ln)] bg-[var(--surface-soft)] text-[var(--co)] no-underline"
              >
                Educational Services
              </a>
              <a
                href="#about-section-5"
                onClick={scrollToSection('about-section-5')}
                className="text-xs font-bold px-3 py-1.5 rounded-lg border border-[var(--ln)] bg-[var(--surface-soft)] text-[var(--te)] no-underline"
              >
                Learning Structure
              </a>
              <a
                href="#about-section-7"
                onClick={scrollToSection('about-section-7')}
                className="text-xs font-bold px-3 py-1.5 rounded-lg border border-[var(--ln)] bg-[var(--surface-soft)] text-[var(--ink)] no-underline"
              >
                Free & Paid Access
              </a>
              <a
                href="#about-faqs"
                onClick={scrollToSection('about-faqs')}
                className="text-xs font-bold px-3 py-1.5 rounded-lg border border-[var(--ln)] bg-[var(--surface-soft)] text-[var(--ink)] no-underline"
              >
                FAQs
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1.5 text-xs sm:text-[13px]">
            {ABOUT_TOC_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={scrollToSection(item.id)}
                className="text-[var(--mut)] hover:text-[var(--co)] font-semibold py-0.5 transition-colors no-underline truncate"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>

        {/* Main Content Sections */}
        <article dir="ltr" className="space-y-6 text-sm text-[var(--mut)] leading-relaxed text-left">
          {/* 1. Who We Are */}
          <div id="about-section-1" className="bb-panel a space-y-3 scroll-mt-24">
            <h2 className="text-xl font-extrabold text-[var(--ink)] m-0">1. Who We Are</h2>
            <p className="m-0">
              <strong className="text-[var(--ink)]">BrainBuzz Pakistan</strong> is an independent digital learning
              platform designed around the educational needs of students in Pakistan.
            </p>
            <p className="m-0">
              We aim to make examination preparation more accessible, organised and convenient by bringing practice
              questions, subject-based learning, quizzes, mock tests and educational resources together in one place.
            </p>
            <p className="m-0">
              Whether you are preparing for Matric, Intermediate or a competitive examination, BrainBuzz Pakistan aims to
              support your learning journey through structured practice and accessible educational content.
            </p>
            <p className="m-0 font-bold text-[var(--ink)]">Our focus is simple:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Make learning easier to access.</li>
              <li>Encourage regular practice and revision.</li>
              <li>Help students identify their strengths and weaknesses.</li>
              <li>Support preparation across different examination boards.</li>
              <li>Provide educational content in English and Urdu.</li>
              <li>Encourage independent learning and academic honesty.</li>
            </ul>
            <p className="m-0">
              We believe that consistent practice, clear explanations and a disciplined learning routine can help students
              become more confident and better prepared.
            </p>
          </div>

          {/* 2. Our Mission & 3. Our Vision */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div
              id="about-section-2"
              className="bb-card a space-y-3 scroll-mt-24"
              style={{ '--c': '#ff6a3d' } as React.CSSProperties}
            >
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
                <Target className="w-4 h-4" />
                <span>Purpose & Direction</span>
              </div>
              <h2 className="text-xl font-extrabold text-[var(--ink)] m-0">2. Our Mission</h2>
              <p className="m-0">
                Our mission is to make quality educational practice and examination preparation more accessible to
                students across Pakistan.
              </p>
              <p className="m-0">
                We aim to develop a learning environment where students can practise questions, understand concepts,
                review their performance and prepare according to their class, examination board, group and subject.
              </p>
              <p className="m-0">
                We want to help students move beyond memorising answers and develop a stronger understanding of what
                they study.
              </p>
            </div>

            <div
              id="about-section-3"
              className="bb-card a space-y-3 scroll-mt-24"
              style={{ '--c': '#0fb5a8' } as React.CSSProperties}
            >
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--te)]">
                <Compass className="w-4 h-4" />
                <span>Long-Term Outlook</span>
              </div>
              <h2 className="text-xl font-extrabold text-[var(--ink)] m-0">3. Our Vision</h2>
              <p className="m-0">
                Our vision is to build a reliable, student-friendly digital educational platform that supports learners
                from school-level examinations to competitive career tests.
              </p>
              <p className="m-0">
                We strive to grow steadily by expanding question coverage, refining academic accuracy, supporting
                bilingual learning in English and Urdu and offering technology-enabled study tools that help students
                learn independently with confidence.
              </p>
            </div>
          </div>

          {/* 4. Our Educational Services */}
          <div id="about-section-4" className="bb-panel a space-y-4 scroll-mt-24">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
                <BookOpen className="w-4 h-4" />
                <span>Platform Capabilities</span>
              </div>
              <h2 className="text-xl font-extrabold text-[var(--ink)] m-0">4. Our Educational Services</h2>
              <p className="m-0">
                BrainBuzz Pakistan brings together focused study and assessment tools for students across multiple classes
                and examination tracks. Content availability expands as question banks and resources are published.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {EDUCATIONAL_SERVICES.map((srv) => (
                <div
                  key={srv.code}
                  className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-[var(--ink)] m-0">
                      {srv.code} {srv.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--mut)] m-0 leading-relaxed">{srv.desc}</p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    {srv.links ? (
                      srv.links.map((lnk) => (
                        <a
                          key={lnk.path}
                          href={toHref(lnk.path)}
                          onClick={goTo(lnk.path, lnk.route)}
                          className="text-xs font-bold text-[var(--co)] underline"
                        >
                          {lnk.label} →
                        </a>
                      ))
                    ) : (
                      srv.path &&
                      srv.route &&
                      srv.linkLabel && (
                        <a
                          href={toHref(srv.path)}
                          onClick={goTo(srv.path, srv.route)}
                          className="text-xs font-bold text-[var(--co)] underline"
                        >
                          {srv.linkLabel} →
                        </a>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Our Question Collection and Learning Structure */}
          <div id="about-section-5" className="bb-panel a space-y-4 scroll-mt-24">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--te)]">
              <Layers className="w-4 h-4" />
              <span>Academic Hierarchy</span>
            </div>
            <h2 className="text-xl font-extrabold text-[var(--ink)] m-0">
              5. Our Question Collection and Learning Structure
            </h2>
            <p className="m-0">
              To keep preparation focused and easy to navigate, questions and study materials on BrainBuzz Pakistan are
              organised along a clear six-step academic hierarchy:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {[
                { step: '1', label: 'Board Category' },
                { step: '2', label: 'Examination Board' },
                { step: '3', label: 'Class' },
                { step: '4', label: 'Group' },
                { step: '5', label: 'Subject' },
                { step: '6', label: 'Chapter / Topic' },
              ].map((node) => (
                <div
                  key={node.step}
                  className="p-3 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] text-center space-y-1"
                >
                  <span className="inline-block text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--ln)] text-[var(--co)]">
                    Step {node.step}
                  </span>
                  <div className="text-xs sm:text-sm font-extrabold text-[var(--ink)]">{node.label}</div>
                </div>
              ))}
            </div>
            <p className="m-0">
              This structured flow helps students select their exact class, board and subject within seconds and practise
              the chapters most relevant to their upcoming examinations.
            </p>
          </div>

          {/* 6. Who Can Use BrainBuzz Pakistan? */}
          <div id="about-section-6" className="bb-panel a space-y-4 scroll-mt-24">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
              <Users className="w-4 h-4" />
              <span>Learning Community</span>
            </div>
            <h2 className="text-xl font-extrabold text-[var(--ink)] m-0">
              6. Who Can Use BrainBuzz Pakistan?
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan is built for learners, families and educators looking for organised, accessible digital
              examination preparation:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  title: 'Students',
                  desc: 'Learners building daily study habits and checking topic understanding through regular self-testing.',
                },
                {
                  title: 'Matric Students',
                  desc: 'Class 9 and Class 10 students preparing objective sections, chapter MCQs and board practice tests.',
                },
                {
                  title: 'Intermediate Students',
                  desc: 'First Year (Class 11) and Second Year (Class 12) students revising core science, commerce and humanities subjects.',
                },
                {
                  title: 'Competitive Examination Candidates',
                  desc: 'Applicants preparing for CSS, NTS, MDCAT and general-knowledge tests who benefit from timed MCQ drills.',
                },
                {
                  title: 'Parents and Guardians',
                  desc: 'Families seeking a structured, privacy-respecting study resource to support supervised learning at home.',
                },
                {
                  title: 'Teachers and Educators',
                  desc: 'Subject specialists and mentors who use structured chapter questions and study guides to reinforce classroom lessons.',
                },
              ].map((aud) => (
                <div
                  key={aud.title}
                  className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5"
                >
                  <h3 className="text-sm font-extrabold text-[var(--ink)] m-0">{aud.title}</h3>
                  <p className="text-xs sm:text-sm text-[var(--mut)] m-0">{aud.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 7. Free and Paid Learning Access */}
          <div id="about-section-7" className="bb-panel a space-y-4 scroll-mt-24">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
              <Sparkles className="w-4 h-4" />
              <span>Access & Pricing Model</span>
            </div>
            <h2 className="text-xl font-extrabold text-[var(--ink)] m-0">7. Free and Paid Learning Access</h2>
            <p className="m-0">
              BrainBuzz Pakistan aims to keep foundational practice accessible while sustaining continuous content
              development and platform reliability through transparent, affordable class access.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-2.5">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--te)]">
                  Free Learning Access
                </div>
                <h3 className="text-base font-extrabold text-[var(--ink)] m-0">Open Practice & Discovery</h3>
                <p className="m-0 text-xs sm:text-sm">
                  Students may explore free educational content, sample MCQ practice, educational blog articles and
                  selected platform features subject to published usage limits.
                </p>
                <a
                  href={toHref('/mcqs/')}
                  onClick={goTo('/mcqs/', 'mcqs')}
                  className="inline-block text-xs font-bold text-[var(--te)] underline"
                >
                  Start Free MCQ Practice →
                </a>
              </div>

              <div className="p-5 rounded-2xl border-2 border-[var(--co)] bg-[var(--surface-soft)] space-y-2.5">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
                  Paid Class Access
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-base font-extrabold text-[var(--ink)] m-0">Extended Class Package</h3>
                  <span className="text-lg font-extrabold text-[var(--co)]">PKR 299</span>
                </div>
                <p className="m-0 text-xs sm:text-sm">
                  The published paid package rate is <strong className="text-[var(--ink)]">PKR 299</strong> per
                  selected class for <strong className="text-[var(--ink)]">one examination season</strong>. Each
                  package applies to one selected class—another class requires a separate package purchase.
                </p>
                <div className="flex flex-wrap gap-4 pt-1">
                  <a
                    href={toHref('/classes/')}
                    onClick={goTo('/classes/', 'classes')}
                    className="text-xs font-bold text-[var(--co)] underline"
                  >
                    Browse Classes →
                  </a>
                  <a
                    href={toHref('/terms-of-service/')}
                    onClick={goTo('/terms-of-service/', 'terms')}
                    className="text-xs font-bold text-[var(--ink)] underline"
                  >
                    Read Terms of Service →
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* 8, 9, 10, 11 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div id="about-section-8" className="bb-panel a space-y-2.5 scroll-mt-24">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--te)]">
                <CheckCircle2 className="w-4 h-4" />
                <span>Academic Standards</span>
              </div>
              <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
                8. Our Commitment to Educational Quality
              </h2>
              <p className="m-0">
                We are committed to presenting questions, answer keys and study explanations clearly and accurately.
                Questions and resources are reviewed and updated on an ongoing basis, and students or teachers can
                report any question or explanation that needs verification through our support channels.
              </p>
              <p className="m-0">
                While BrainBuzz Pakistan supports dedicated exam preparation, practice scores serve as self-assessment
                indicators and students should always cross-check official board syllabi and examination schedules.
              </p>
            </div>

            <div id="about-section-9" className="bb-panel a space-y-2.5 scroll-mt-24">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
                <Cpu className="w-4 h-4" />
                <span>Digital Platform Design</span>
              </div>
              <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
                9. Technology and Student Experience
              </h2>
              <p className="m-0">
                BrainBuzz Pakistan is engineered for responsive performance across smartphones, tablets and desktop
                computers, with clean English (LTR) and Urdu (RTL) layout support and dark/light viewing options.
              </p>
              <p className="m-0">
                Interactive quiz timers, instant grading, progress tracking and clear chapter filters are designed to
                keep students focused on learning without unnecessary technical complexity.
              </p>
            </div>

            <div id="about-section-10" className="bb-panel a space-y-2.5 scroll-mt-24">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--te)]">
                <ShieldCheck className="w-4 h-4" />
                <span>Governance & Protection</span>
              </div>
              <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
                10. Student Privacy and Online Safety
              </h2>
              <p className="m-0">
                Protecting student information and maintaining a safe, respectful learning space are central to our
                platform standards. Clear rules govern account safety, academic honesty and responsible data handling.
              </p>
              <p className="m-0">
                You can review our full policies anytime:
              </p>
              <div className="flex flex-wrap gap-3 text-xs font-bold pt-1">
                <a
                  href={toHref('/privacy-policy/')}
                  onClick={goTo('/privacy-policy/', 'privacy')}
                  className="text-[var(--co)] underline"
                >
                  Privacy Policy
                </a>
                <a
                  href={toHref('/terms-of-service/')}
                  onClick={goTo('/terms-of-service/', 'terms')}
                  className="text-[var(--co)] underline"
                >
                  Terms of Service
                </a>
                <a
                  href={toHref('/cookies-policy/')}
                  onClick={goTo('/cookies-policy/', 'cookies')}
                  className="text-[var(--co)] underline"
                >
                  Cookies Policy
                </a>
                <a
                  href={toHref('/student-code-of-conduct/')}
                  onClick={goTo('/student-code-of-conduct/', 'code-of-conduct')}
                  className="text-[var(--co)] underline"
                >
                  Student Code of Conduct
                </a>
              </div>
            </div>

            <div id="about-section-11" className="bb-panel a space-y-2.5 scroll-mt-24">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--ink)]">
                <Globe className="w-4 h-4" />
                <span>Independence Disclosure</span>
              </div>
              <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
                11. Independent Educational Platform
              </h2>
              <p className="m-0">
                BrainBuzz Pakistan is an independent private educational platform developed and operated by{' '}
                <strong className="text-[var(--ink)]">Orion Fx</strong>.
              </p>
              <p className="m-0">
                We do not claim official affiliation with, endorsement by, or representation of any government ministry,
                public examination board, university or testing body. Official timetables, registration rules and exam
                announcements should always be confirmed directly with the respective authority.
              </p>
            </div>
          </div>

          {/* 12. Why Choose BrainBuzz Pakistan? */}
          <div id="about-section-12" className="bb-panel a space-y-4 scroll-mt-24">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
              <Award className="w-4 h-4" />
              <span>Student Benefits</span>
            </div>
            <h2 className="text-xl font-extrabold text-[var(--ink)] m-0">12. Why Choose BrainBuzz Pakistan?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {WHY_CHOOSE_ITEMS.map((item) => (
                <div
                  key={item.title}
                  className="bb-card space-y-2"
                  style={{ '--c': item.color } as React.CSSProperties}
                >
                  <h3 className="text-base font-extrabold text-[var(--ink)] m-0">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-[var(--mut)] m-0 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 13. Our Future Goals & 14. Our Developer and Operator */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div id="about-section-13" className="bb-panel a space-y-3 scroll-mt-24">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--te)]">
                <Rocket className="w-4 h-4" />
                <span>Looking Ahead</span>
              </div>
              <h2 className="text-xl font-extrabold text-[var(--ink)] m-0">13. Our Future Goals</h2>
              <p className="m-0">
                BrainBuzz Pakistan is an evolving learning platform. Our roadmap focuses on steady, practical
                improvements that directly help students prepare better:
              </p>
              <ul className="list-disc ps-5 m-0 space-y-1">
                <li>Expanding verified MCQ banks across Sindh, Federal, Punjab, O &amp; A Level and AKU-EB categories.</li>
                <li>Increasing bilingual English and Urdu study materials and chapter explanations.</li>
                <li>Strengthening past-paper archives, topic drills and timed mock-test simulations.</li>
                <li>Growing competitive-exam coverage including CSS, NTS and MDCAT practice tracks.</li>
                <li>Refining performance review tools so students can track improvement across subjects.</li>
              </ul>
            </div>

            <div id="about-section-14" className="bb-panel a space-y-3 scroll-mt-24">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
                <FileText className="w-4 h-4" />
                <span>Operator Details</span>
              </div>
              <h2 className="text-xl font-extrabold text-[var(--ink)] m-0">14. Our Developer and Operator</h2>
              <p className="m-0">
                BrainBuzz Pakistan is designed, built and operated by{' '}
                <strong className="text-[var(--ink)]">Orion Fx</strong>.
              </p>
              <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-2 text-xs sm:text-sm">
                <div>
                  <strong className="text-[var(--ink)]">Platform:</strong> BrainBuzz Pakistan
                </div>
                <div>
                  <strong className="text-[var(--ink)]">Developer / Operator:</strong> Orion Fx
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <strong className="text-[var(--ink)]">Official Website:</strong>
                  <a
                    href="https://brainbuzzpakistan.site.je/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--co)] font-bold underline break-all"
                  >
                    https://brainbuzzpakistan.site.je/
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <strong className="text-[var(--ink)]">Contact Email:</strong>
                  <a
                    href="mailto:info@orionfx.net"
                    className="inline-flex items-center gap-1 text-[var(--co)] font-bold underline"
                  >
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    info@orionfx.net
                  </a>
                </div>
              </div>
              <p className="m-0">
                For feedback, content corrections, student support or partnership questions, visit our{' '}
                <a
                  href={toHref('/contact/')}
                  onClick={goTo('/contact/', 'contact')}
                  className="text-[var(--co)] font-bold underline"
                >
                  Contact page
                </a>
                .
              </p>
            </div>
          </div>

          {/* 15. Get Started with BrainBuzz Pakistan */}
          <div
            id="about-section-15"
            className="bb-panel a space-y-4 scroll-mt-24 border border-[var(--ln)]"
          >
            <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
              Learn. Practise. Improve. Prepare for Your Future.
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--ink)] m-0">
              15. Get Started with BrainBuzz Pakistan
            </h2>
            <p className="m-0 max-w-3xl">
              Begin by selecting your board, class or subject, practising chapter-wise MCQs or testing your speed with a
              timed quiz. Consistent practice builds familiarity, confidence and stronger exam readiness.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={toHref('/mcqs/')}
                onClick={goTo('/mcqs/', 'mcqs')}
                className="bb-btn sm no-underline"
              >
                Explore MCQs
              </a>
              <a
                href={toHref('/classes/')}
                onClick={goTo('/classes/', 'classes')}
                className="bb-btn te sm no-underline"
              >
                Browse Classes 9–12
              </a>
              <a
                href={toHref('/quiz/')}
                onClick={goTo('/quiz/', 'quiz')}
                className="bb-btn gh sm no-underline"
              >
                Start a Practice Quiz
              </a>
              <a
                href={toHref('/contact/')}
                onClick={goTo('/contact/', 'contact')}
                className="bb-btn gh sm no-underline"
              >
                Contact Support
              </a>
            </div>
          </div>

          {/* Frequently Asked Questions About BrainBuzz Pakistan (16 Visible FAQs) */}
          <div id="about-faqs" className="bb-panel a space-y-4 scroll-mt-24">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--te)]">
                <HelpCircle className="w-4 h-4" />
                <span>Common Questions</span>
              </div>
              <h2 className="text-xl font-extrabold text-[var(--ink)] m-0">
                Frequently Asked Questions About BrainBuzz Pakistan
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5">
                <h3 className="text-sm font-extrabold text-[var(--ink)] m-0">1. What is BrainBuzz Pakistan?</h3>
                <p className="text-xs sm:text-sm text-[var(--mut)] m-0">
                  BrainBuzz Pakistan is an independent online educational platform that provides MCQ practice, quizzes,
                  mock tests and examination-preparation resources for students in Pakistan.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5">
                <h3 className="text-sm font-extrabold text-[var(--ink)] m-0">2. Who operates BrainBuzz Pakistan?</h3>
                <p className="text-xs sm:text-sm text-[var(--mut)] m-0">
                  BrainBuzz Pakistan is developed and operated by <strong className="text-[var(--ink)]">Orion Fx</strong>.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5">
                <h3 className="text-sm font-extrabold text-[var(--ink)] m-0">
                  3. Which students can use BrainBuzz Pakistan?
                </h3>
                <p className="text-xs sm:text-sm text-[var(--mut)] m-0">
                  The platform is designed for Matric, Intermediate and competitive-examination students, subject to the
                  availability of relevant educational content.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5">
                <h3 className="text-sm font-extrabold text-[var(--ink)] m-0">
                  4. Does BrainBuzz Pakistan provide Class 9 and Class 10 MCQs?
                </h3>
                <p className="text-xs sm:text-sm text-[var(--mut)] m-0">
                  Yes. The platform&apos;s academic structure includes{' '}
                  <a
                    href={toHref('/classes/class-9/')}
                    onClick={goTo('/classes/class-9/', 'classes')}
                    className="text-[var(--co)] font-bold underline"
                  >
                    Class 9
                  </a>{' '}
                  and{' '}
                  <a
                    href={toHref('/classes/class-10/')}
                    onClick={goTo('/classes/class-10/', 'classes')}
                    className="text-[var(--co)] font-bold underline"
                  >
                    Class 10
                  </a>{' '}
                  MCQ preparation, with content availability depending on the published question collection.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5">
                <h3 className="text-sm font-extrabold text-[var(--ink)] m-0">
                  5. Does BrainBuzz Pakistan provide First Year and Second Year MCQs?
                </h3>
                <p className="text-xs sm:text-sm text-[var(--mut)] m-0">
                  Yes.{' '}
                  <a
                    href={toHref('/classes/first-year/')}
                    onClick={goTo('/classes/first-year/', 'classes')}
                    className="text-[var(--co)] font-bold underline"
                  >
                    First Year (Class 11)
                  </a>{' '}
                  and{' '}
                  <a
                    href={toHref('/classes/second-year/')}
                    onClick={goTo('/classes/second-year/', 'classes')}
                    className="text-[var(--co)] font-bold underline"
                  >
                    Second Year (Class 12)
                  </a>{' '}
                  are included in the platform&apos;s academic coverage structure. Students can explore the subjects and
                  questions currently published.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5">
                <h3 className="text-sm font-extrabold text-[var(--ink)] m-0">
                  6. Which examination boards does BrainBuzz Pakistan support?
                </h3>
                <p className="text-xs sm:text-sm text-[var(--mut)] m-0">
                  The initial academic focus is on Sindh examination boards. The wider platform structure also includes
                  categories for Federal Board, Punjab Board, O &amp; A Level, Aga Khan University and competitive
                  examinations on our{' '}
                  <a
                    href={toHref('/boards/')}
                    onClick={goTo('/boards/', 'boards')}
                    className="text-[var(--co)] font-bold underline"
                  >
                    Boards page
                  </a>
                  . Actual question availability varies by category.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5">
                <h3 className="text-sm font-extrabold text-[var(--ink)] m-0">
                  7. Does BrainBuzz Pakistan provide English and Urdu MCQs?
                </h3>
                <p className="text-xs sm:text-sm text-[var(--mut)] m-0">
                  The platform is designed to support English and Urdu educational content, depending on the availability
                  of questions in each subject and category.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5">
                <h3 className="text-sm font-extrabold text-[var(--ink)] m-0">
                  8. Can students practise subject-wise and chapter-wise MCQs?
                </h3>
                <p className="text-xs sm:text-sm text-[var(--mut)] m-0">
                  Yes. The question structure supports subject, chapter and topic-based organisation where the relevant
                  content is available across our{' '}
                  <a
                    href={toHref('/subjects/')}
                    onClick={goTo('/subjects/', 'subjects')}
                    className="text-[var(--co)] font-bold underline"
                  >
                    Subjects library
                  </a>
                  .
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5">
                <h3 className="text-sm font-extrabold text-[var(--ink)] m-0">
                  9. Does BrainBuzz Pakistan offer mock tests?
                </h3>
                <p className="text-xs sm:text-sm text-[var(--mut)] m-0">
                  <a
                    href={toHref('/mock/')}
                    onClick={goTo('/mock/', 'mock')}
                    className="text-[var(--co)] font-bold underline"
                  >
                    Mock tests
                  </a>{' '}
                  and{' '}
                  <a
                    href={toHref('/quiz/')}
                    onClick={goTo('/quiz/', 'quiz')}
                    className="text-[var(--co)] font-bold underline"
                  >
                    quizzes
                  </a>{' '}
                  form part of the platform&apos;s educational services. Their availability depends on the published
                  examination and package coverage.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5">
                <h3 className="text-sm font-extrabold text-[var(--ink)] m-0">10. Is BrainBuzz Pakistan free?</h3>
                <p className="text-xs sm:text-sm text-[var(--mut)] m-0">
                  BrainBuzz Pakistan may provide free access with certain usage limits. Extended access is offered
                  through paid class packages where available.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5">
                <h3 className="text-sm font-extrabold text-[var(--ink)] m-0">
                  11. How much does paid class access cost?
                </h3>
                <p className="text-xs sm:text-sm text-[var(--mut)] m-0">
                  The published package price is <strong className="text-[var(--ink)]">PKR 299</strong> per selected
                  class for one examination season. Students should check the purchase page and{' '}
                  <a
                    href={toHref('/terms-of-service/')}
                    onClick={goTo('/terms-of-service/', 'terms')}
                    className="text-[var(--co)] font-bold underline"
                  >
                    Terms of Service
                  </a>{' '}
                  for current package details and conditions.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5">
                <h3 className="text-sm font-extrabold text-[var(--ink)] m-0">
                  12. Does one paid package cover multiple classes?
                </h3>
                <p className="text-xs sm:text-sm text-[var(--mut)] m-0">
                  No. The package is based on one selected class. A separate purchase is required for another class.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5">
                <h3 className="text-sm font-extrabold text-[var(--ink)] m-0">
                  13. Does BrainBuzz Pakistan guarantee examination success?
                </h3>
                <p className="text-xs sm:text-sm text-[var(--mut)] m-0">
                  No. The platform supports preparation and learning but does not guarantee marks, grades, admission or
                  examination success.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5">
                <h3 className="text-sm font-extrabold text-[var(--ink)] m-0">
                  14. Is BrainBuzz Pakistan affiliated with an examination board?
                </h3>
                <p className="text-xs sm:text-sm text-[var(--mut)] m-0">
                  No. BrainBuzz Pakistan is an independent educational platform operated by Orion Fx and does not claim
                  official examination-board affiliation.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5">
                <h3 className="text-sm font-extrabold text-[var(--ink)] m-0">
                  15. How can I contact BrainBuzz Pakistan?
                </h3>
                <p className="text-xs sm:text-sm text-[var(--mut)] m-0">
                  You can contact the platform at{' '}
                  <a href="mailto:info@orionfx.net" className="text-[var(--co)] font-bold underline">
                    info@orionfx.net
                  </a>{' '}
                  or visit our{' '}
                  <a
                    href={toHref('/contact/')}
                    onClick={goTo('/contact/', 'contact')}
                    className="text-[var(--co)] font-bold underline"
                  >
                    Contact page
                  </a>
                  .
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5">
                <h3 className="text-sm font-extrabold text-[var(--ink)] m-0">
                  16. Where can I read the platform&apos;s policies?
                </h3>
                <p className="text-xs sm:text-sm text-[var(--mut)] m-0">
                  Visit the{' '}
                  <a
                    href={toHref('/privacy-policy/')}
                    onClick={goTo('/privacy-policy/', 'privacy')}
                    className="text-[var(--co)] font-bold underline"
                  >
                    Privacy Policy
                  </a>
                  ,{' '}
                  <a
                    href={toHref('/terms-of-service/')}
                    onClick={goTo('/terms-of-service/', 'terms')}
                    className="text-[var(--co)] font-bold underline"
                  >
                    Terms of Service
                  </a>
                  ,{' '}
                  <a
                    href={toHref('/cookies-policy/')}
                    onClick={goTo('/cookies-policy/', 'cookies')}
                    className="text-[var(--co)] font-bold underline"
                  >
                    Cookies Policy
                  </a>{' '}
                  and{' '}
                  <a
                    href={toHref('/student-code-of-conduct/')}
                    onClick={goTo('/student-code-of-conduct/', 'code-of-conduct')}
                    className="text-[var(--co)] font-bold underline"
                  >
                    Student Code of Conduct
                  </a>{' '}
                  pages anytime.
                </p>
              </div>
            </div>
          </div>

          {/* Closing Statement */}
          <div className="text-center py-2">
            <p className="text-sm sm:text-base font-extrabold text-[var(--ink)] m-0">
              BrainBuzz Pakistan – Learn, Practise and Prepare with Confidence.
            </p>
          </div>
        </article>
      </div>
    </section>
  );
};
