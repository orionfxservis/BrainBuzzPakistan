import React, { useState } from 'react';
import { AlertTriangle, Cookie, FileText, Scale, ShieldCheck, Trash2 } from 'lucide-react';
import { PageBanner } from '../components/ui/PlatformUI';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { assetUrl } from '../lib/router';
import type { PageRoute } from '../types';

interface LegalPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const PrivacyPolicyPage: React.FC<LegalPageProps> = ({ onNavigate }) => {
  const { t } = useLanguage();
  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-6 text-start">
      <div className="max-w-[960px] mx-auto space-y-6">
        <PageBanner
          eyebrow={t('Legal & Privacy', 'قانونی اور رازداری')}
          eyebrowColor="var(--te)"
          icon={<ShieldCheck className="w-4 h-4" />}
          title={t('Privacy Policy – BrainBuzz Pakistan', 'پرائیویسی پالیسی – BrainBuzz Pakistan')}
          description={t(
            'Effective Date: 12 December 2026 · Last Updated: 12 December 2026 · Designed & Developed By: Orion Fx',
            'موثر تاریخ: 12 دسمبر 2026 · آخری اپڈیٹ: 12 دسمبر 2026 · ڈیزائن و تیاری: Orion Fx'
          )}
        />

        <div className="bb-panel a grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs sm:text-sm text-[var(--mut)]">
          <div>
            <strong className="text-[var(--ink)]">{t('Effective Date:', 'موثر تاریخ:')}</strong>{' '}
            {t('12 December 2026', '12 دسمبر 2026')}
          </div>
          <div>
            <strong className="text-[var(--ink)]">{t('Last Updated:', 'آخری اپڈیٹ:')}</strong>{' '}
            {t('12 December 2026', '12 دسمبر 2026')}
          </div>
          <div>
            <strong className="text-[var(--ink)]">{t('Platform:', 'پلیٹ فارم:')}</strong> BrainBuzz Pakistan
          </div>
          <div className="sm:col-span-2">
            <strong className="text-[var(--ink)]">{t('Website:', 'ویب سائٹ:')}</strong>{' '}
            <a
              href="https://orionfxservis.github.io/BrainBuzzPakistan/"
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="text-[var(--co)] font-bold underline break-all"
            >
              https://orionfxservis.github.io/BrainBuzzPakistan/
            </a>
          </div>
          <div>
            <strong className="text-[var(--ink)]">{t('Designed & Developed By:', 'ڈیزائن و تیاری:')}</strong> Orion Fx
          </div>
        </div>

        <article dir="ltr" className="bb-panel a space-y-7 text-sm text-[var(--mut)] leading-relaxed text-left">
          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">1. Introduction</h2>
            <p className="m-0">
              Welcome to <strong className="text-[var(--ink)]">BrainBuzz Pakistan</strong>, an online educational and
              examination preparation platform designed to help students across Pakistan improve their academic
              knowledge, practise multiple-choice questions (MCQs), prepare for examinations, and develop their learning
              skills.
            </p>
            <p className="m-0">BrainBuzz Pakistan provides educational resources and services, including:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Board-wise and class-wise examination preparation.</li>
              <li>Online MCQ practice and question banks.</li>
              <li>Subject-wise and chapter-wise learning.</li>
              <li>Matric and Intermediate examination preparation.</li>
              <li>O-Level, AS-Level and A2-Level preparation.</li>
              <li>Online quizzes and mock examinations.</li>
              <li>Past papers and study resources.</li>
              <li>CSS, FPSC, PPSC, SPSC, NTS and other competitive examination preparation.</li>
              <li>MDCAT and other entry-test preparation.</li>
              <li>Student dashboards and academic performance tracking.</li>
              <li>Teacher and administrator content management facilities.</li>
            </ul>
            <p className="m-0">
              This Privacy Policy explains how BrainBuzz Pakistan collects, uses, stores, protects, and manages personal
              information when visitors, students, teachers, and other authorized users access or use our website.
            </p>
            <p className="m-0">
              Our objective is to provide a safe, transparent, responsible, and trustworthy educational environment.
            </p>
            <p className="m-0 font-bold text-[var(--ink)]">
              Your privacy matters. Your academic information deserves protection.
            </p>
            <p className="m-0">
              By accessing or using BrainBuzz Pakistan, you acknowledge that you have read this Privacy Policy. Where
              applicable, we will seek the required consent before collecting or processing information.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">2. Who We Are</h2>
            <p className="m-0">
              BrainBuzz Pakistan is an educational web platform designed and developed by{' '}
              <strong className="text-[var(--ink)]">Orion Fx</strong>.
            </p>
            <div className="overflow-x-auto rounded-2xl border border-[var(--ln)]">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[var(--surface-soft)] text-[var(--ink)]">
                    <th className="px-4 py-2.5 font-extrabold border-b border-[var(--ln)]">Information</th>
                    <th className="px-4 py-2.5 font-extrabold border-b border-[var(--ln)]">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Platform Name', 'BrainBuzz Pakistan'],
                    ['Website', 'https://orionfxservis.github.io/BrainBuzzPakistan/'],
                    ['Developer', 'Orion Fx'],
                    ['Platform Category', 'Online Education and Examination Preparation'],
                    ['Primary Audience', 'Students, teachers and examination candidates'],
                    ['Main Operating Market', 'Pakistan'],
                    ['Languages', 'English and Urdu'],
                    ['Hosting Platform', 'GitHub Pages'],
                    ['Authentication and Cloud Services', 'Firebase / Google services'],
                  ].map(([k, v]) => (
                    <tr key={k} className="border-b border-[var(--ln)] last:border-b-0">
                      <td className="px-4 py-2.5 font-bold text-[var(--ink)]">{k}</td>
                      <td className="px-4 py-2.5">
                        {v.startsWith('https://') ? (
                          <a
                            href={v}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[var(--co)] font-bold underline break-all"
                          >
                            {v}
                          </a>
                        ) : (
                          v
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="m-0">
              In this policy, the terms &ldquo;BrainBuzz Pakistan&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;, and
              &ldquo;us&rdquo; refer to the BrainBuzz Pakistan platform and its operator, Orion Fx.
            </p>
            <p className="m-0">
              The terms &ldquo;you&rdquo;, &ldquo;your&rdquo;, &ldquo;student&rdquo;, or &ldquo;user&rdquo; refer to
              any person visiting, registering for, or using our website and services.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">3. Information We Collect</h2>
            <p className="m-0">
              We collect only the information reasonably required to operate, maintain, improve, and secure our
              educational services. Depending on how you use the platform, the following categories of information may be
              processed.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">3.1 Account and Registration Information</h3>
            <p className="m-0">When you register or sign in, we may collect:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Student&apos;s display name.</li>
              <li>Email address.</li>
              <li>Authentication identifier.</li>
              <li>Google account information made available through Google Sign-In.</li>
              <li>Profile information.</li>
              <li>Account role, such as Student, Teacher, or Administrator.</li>
              <li>Account creation and login-related information.</li>
            </ul>
            <p className="m-0">
              We do not request your Google account password. Authentication is handled through the relevant
              authentication provider.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">
              3.2 Academic and Educational Information
            </h3>
            <p className="m-0">To provide personalized examination preparation, we may collect:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Examination board.</li>
              <li>Class or grade.</li>
              <li>Academic group.</li>
              <li>Selected subjects.</li>
              <li>Preferred language.</li>
              <li>Quiz attempts and results.</li>
              <li>Correct and incorrect answers.</li>
              <li>Marks and percentages.</li>
              <li>Practice history.</li>
              <li>Mock examination performance.</li>
              <li>Saved MCQs and bookmarks.</li>
              <li>Daily challenge activity.</li>
              <li>Study progress and achievements.</li>
            </ul>
            <p className="m-0">
              This information helps us provide relevant educational content and display academic progress through the
              student dashboard.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">3.3 Parent or Guardian Information</h3>
            <p className="m-0">
              Where a student chooses to use parent or guardian notification features, we may collect:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Parent or guardian name.</li>
              <li>Parent or guardian email address.</li>
              <li>Notification preferences.</li>
            </ul>
            <p className="m-0">
              This information is used only for the relevant account, safety, and academic notification purposes. Parents
              and guardians should provide accurate contact information and should not submit another person&apos;s
              details without appropriate permission.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">
              3.4 Teacher and Administrator Information
            </h3>
            <p className="m-0">For authorized teachers and administrators, we may collect:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Name and email address.</li>
              <li>Account role and permissions.</li>
              <li>Assigned examination boards.</li>
              <li>Assigned academic standards or classes.</li>
              <li>Content management activity.</li>
              <li>Assessment and grading activity.</li>
              <li>Administrative access records.</li>
            </ul>
            <p className="m-0">
              This information is used to manage educational content and control access to restricted platform
              functions.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">3.5 Technical and Usage Information</h3>
            <p className="m-0">
              When you access our website, technical information may be processed by the hosting platform, authentication
              provider, or other infrastructure services. Depending on the services enabled, this may include:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>IP address.</li>
              <li>Browser type and version.</li>
              <li>Device and operating system information.</li>
              <li>Approximate location derived from technical information.</li>
              <li>Website access and request logs.</li>
              <li>Error reports.</li>
              <li>Security-related activity.</li>
              <li>Basic usage and performance information.</li>
            </ul>
            <p className="m-0">
              We use relevant technical information to maintain website functionality, identify errors, prevent abuse,
              and protect our services.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">3.6 Messages and Support Information</h3>
            <p className="m-0">If you contact us through the website or another support channel, we may receive:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Your name.</li>
              <li>Email address.</li>
              <li>Message content.</li>
              <li>Subject or inquiry category.</li>
              <li>Information you voluntarily provide.</li>
            </ul>
            <p className="m-0">
              Please avoid sending passwords, financial account details, identity documents, or other sensitive
              information through ordinary contact messages.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">4. How We Use Your Information</h2>
            <p className="m-0">
              BrainBuzz Pakistan uses collected information for legitimate educational, operational, and security
              purposes. Our purposes include:
            </p>
            <ol className="list-decimal ps-5 m-0 space-y-1">
              <li>Creating and maintaining student accounts.</li>
              <li>Authenticating users securely.</li>
              <li>Providing access to relevant educational content.</li>
              <li>Displaying board-wise, class-wise, and subject-wise learning materials.</li>
              <li>Recording quiz attempts and calculating results.</li>
              <li>Generating student performance summaries.</li>
              <li>Saving bookmarks and learning preferences.</li>
              <li>Maintaining daily challenges, study streaks, and leaderboard functionality.</li>
              <li>Providing teacher and administrator facilities.</li>
              <li>Sending requested parent or guardian academic notifications.</li>
              <li>Responding to support requests.</li>
              <li>Maintaining website performance and reliability.</li>
              <li>Detecting suspicious activity and unauthorized access.</li>
              <li>Preventing misuse, fraud, harassment, and attempts to compromise the platform.</li>
              <li>Improving the quality and relevance of our educational services.</li>
            </ol>
            <p className="m-0">
              We do not intend to use students&apos; personal information for unrelated purposes without an appropriate
              explanation and, where required, consent.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              5. Student Privacy and Protection of Minors
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan is designed for school, college, and competitive examination students. Some users may be
              under the age of 18. We recognize that students, particularly children and teenagers, require additional
              privacy and safety considerations.
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Students should provide only the information necessary to use the platform.</li>
              <li>Students should not share passwords or authentication credentials.</li>
              <li>Students should not publish private contact details in public-facing areas.</li>
              <li>Parent or guardian details should be provided only with appropriate permission.</li>
              <li>We do not intend to request unnecessary sensitive personal information from students.</li>
              <li>We do not knowingly use student academic information for unrelated commercial advertising.</li>
              <li>We do not intend to sell student information or student academic records.</li>
              <li>Access to student information should be restricted according to authorized account permissions.</li>
            </ul>
            <p className="m-0">
              Where a student is under 18, a parent or legal guardian should review this Privacy Policy and assist with
              registration and account use where appropriate. Parents and guardians may contact us regarding a
              child&apos;s account, personal information, or privacy concerns. We reserve the right to restrict, suspend,
              or investigate accounts where necessary to protect students, prevent misuse, or comply with applicable
              legal requirements.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              6. Student Academic Records and Confidentiality
            </h2>
            <p className="m-0">
              Student academic information is personal and should be treated responsibly. BrainBuzz Pakistan may maintain
              records of:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>MCQ practice attempts.</li>
              <li>Quiz results.</li>
              <li>Mock examination scores.</li>
              <li>Correct and incorrect responses.</li>
              <li>Subject-wise performance.</li>
              <li>Completed assessments.</li>
              <li>Study progress.</li>
              <li>Bookmarked questions.</li>
              <li>Daily challenge activity.</li>
            </ul>
            <p className="m-0">We use these records to provide personalized learning facilities and performance reports.</p>
            <p className="m-0">
              <strong className="text-[var(--ink)]">
                We do not claim ownership of a student&apos;s personal academic identity or private educational records.
              </strong>{' '}
              Students retain their rights in their personal information, subject to applicable law and the legitimate
              operation of the platform. Students must not attempt to access another student&apos;s account, results,
              bookmarks, profile, or private records.
            </p>
            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">Public Leaderboard Information</h3>
            <p className="m-0">
              Where leaderboard functionality is enabled, limited information such as a student&apos;s display name,
              points, rank, and achievement statistics may be visible to other visitors. We encourage students to use an
              appropriate display name rather than publishing their full legal name or other identifying information.
              Private email addresses, passwords, parent contact information, and private account details must not be
              displayed publicly.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              7. Cookies, Local Storage and Website Preferences
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan may use browser storage technologies and similar mechanisms to maintain essential
              website functionality:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Remember theme preferences.</li>
              <li>Remember language preferences.</li>
              <li>Maintain navigation or interface settings.</li>
              <li>Support authentication sessions through the relevant provider.</li>
              <li>Improve website performance and usability.</li>
            </ul>
            <p className="m-0">
              Third-party services may also use their own technologies according to their respective privacy policies.
              You may manage cookies and browser storage through your browser settings; however, disabling essential
              storage or authentication technologies may affect certain website functions. We do not claim to use
              advertising cookies or behavioral advertising trackers unless such services are separately introduced and
              disclosed.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              8. Firebase, Google and Third-Party Services
            </h2>
            <p className="m-0">BrainBuzz Pakistan uses third-party technology providers to support its functionality.</p>
            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">8.1 Firebase Authentication</h3>
            <p className="m-0">
              Firebase Authentication is used to support user registration and sign-in, including Google authentication.
              Google and Firebase process relevant authentication information according to their own terms and privacy
              policies.
            </p>
            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">8.2 Google Services</h3>
            <p className="m-0">
              Where Google Sign-In is used, Google may process account information necessary to authenticate the user.
              Google Privacy Policy:{' '}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--co)] font-bold underline break-all"
              >
                https://policies.google.com/privacy
              </a>
            </p>
            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">8.3 Google Firebase</h3>
            <p className="m-0">
              Cloud Firestore and Firebase Storage are used for application data and uploaded educational resources,
              according to the features enabled. Firebase Privacy Information:{' '}
              <a
                href="https://firebase.google.com/support/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--co)] font-bold underline break-all"
              >
                https://firebase.google.com/support/privacy
              </a>
            </p>
            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">8.4 GitHub Pages</h3>
            <p className="m-0">
              Our website is hosted through GitHub Pages. GitHub may process technical information, such as website
              access requests and server logs, according to its own policies. GitHub Privacy Statement:{' '}
              <a
                href="https://docs.github.com/en/site-policy/privacy-policies/github-privacy-statement"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--co)] font-bold underline break-all"
              >
                https://docs.github.com/en/site-policy/privacy-policies/github-privacy-statement
              </a>
            </p>
            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">8.5 Other Service Providers</h3>
            <p className="m-0">
              If additional services are introduced, such as email delivery, payment processing, analytics, or AI-powered
              educational tools, relevant information may be processed by those providers where necessary. We aim to use
              reputable service providers and limit information shared with them to what is reasonably necessary for the
              relevant service. Third-party providers operate under their own terms and privacy policies. BrainBuzz
              Pakistan does not control every aspect of their independent data processing.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">9. Data Storage and Security</h2>
            <p className="m-0">
              We take reasonable technical and organizational measures to protect information against unauthorized
              access, misuse, alteration, disclosure, and loss:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Firebase Authentication for account access.</li>
              <li>Firestore security rules for database access control.</li>
              <li>Role-based access restrictions.</li>
              <li>Restricted administrator and teacher privileges.</li>
              <li>Secure HTTPS website access where supported by the hosting environment.</li>
              <li>Controlled access to educational and uploaded content.</li>
              <li>Protection of administrative functions.</li>
              <li>Review of suspicious activity and unauthorized access.</li>
              <li>Appropriate handling of application credentials and configuration.</li>
              <li>Regular review and improvement of application security.</li>
            </ul>
            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">Access Control</h3>
            <p className="m-0">
              Student records should be accessible only to the student and authorized systems or personnel where required
              for legitimate platform operations. Teachers should access only the educational management functions and
              records permitted by their assigned responsibilities. Administrator access should be restricted to
              authorized personnel.
            </p>
            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">No Absolute Security Guarantee</h3>
            <p className="m-0">
              Although we take reasonable precautions, no website, cloud platform, internet connection, or electronic
              storage system can be guaranteed to be completely secure. If a security incident affects user information,
              we will assess the incident and take appropriate action in accordance with applicable legal obligations and
              operational requirements.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">10. Data Sharing and Disclosure</h2>
            <p className="m-0">
              We respect the confidentiality of student and user information.{' '}
              <strong className="text-[var(--ink)]">
                BrainBuzz Pakistan does not sell, rent, or trade students&apos; personal information or private academic
                records to third parties for their independent marketing purposes.
              </strong>
            </p>
            <p className="m-0">
              Information may be shared only where reasonably necessary in the following circumstances:
            </p>
            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">10.1 Service Providers</h3>
            <p className="m-0">
              Information may be processed by trusted service providers that help us operate authentication, hosting,
              cloud storage, email delivery, or other platform functions.
            </p>
            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">10.2 Authorized Platform Personnel</h3>
            <p className="m-0">
              Authorized administrators and teachers may access limited information required to perform their assigned
              educational or administrative responsibilities.
            </p>
            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">10.3 Parent or Guardian Notifications</h3>
            <p className="m-0">
              Where a student has enabled or requested parent notification features, relevant assessment information may
              be sent to the parent or guardian contact provided for that purpose.
            </p>
            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">10.4 Legal Requirements</h3>
            <p className="m-0">
              We may disclose relevant information where required by applicable law, a valid legal process, or a lawful
              request from an authorized government or regulatory authority.
            </p>
            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">10.5 Security and Protection</h3>
            <p className="m-0">We may investigate or disclose relevant information when reasonably necessary to:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Protect students and other users.</li>
              <li>Investigate fraud or abuse.</li>
              <li>Prevent unauthorized access.</li>
              <li>Enforce our Terms of Service.</li>
              <li>Protect the platform, its intellectual property, and its systems.</li>
              <li>Address a credible security or safety concern.</li>
            </ul>
            <p className="m-0">We aim to limit disclosures to information relevant to the specific purpose.</p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">11. Data Retention and Deletion</h2>
            <p className="m-0">
              We retain information only for as long as reasonably necessary for the purposes described in this Privacy
              Policy, subject to legal, security, and legitimate operational requirements (including active account
              information, academic records, support messages, security logs, and administrative accountability records).
            </p>
            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">Account Deletion</h3>
            <p className="m-0">
              Users may request deletion of their BrainBuzz Pakistan account through the{' '}
              <button
                type="button"
                onClick={() => onNavigate('delete-account')}
                className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              >
                Delete My Account
              </button>{' '}
              facility or by contacting the platform operator. Account deletion may involve removing or anonymizing
              student profile information, account-linked academic records, bookmarks, associated preferences, and other
              eligible account-linked information. Some information may be retained where reasonably necessary for
              security investigations, legal obligations, dispute resolution, or protection of the platform and other
              users. Deletion from active systems may not immediately remove every backup or technical record, and
              does not necessarily remove information already lawfully shared with an independent third-party service
              under that service&apos;s own policies.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">12. Your Privacy Rights</h2>
            <p className="m-0">Subject to applicable law and technical limitations, users may contact us to:</p>
            <ol className="list-decimal ps-5 m-0 space-y-1">
              <li>Request information about personal information associated with their account.</li>
              <li>Request correction of inaccurate profile information.</li>
              <li>Request deletion of eligible personal information.</li>
              <li>Withdraw optional permissions or preferences where applicable.</li>
              <li>Request clarification about how information is used.</li>
              <li>Raise concerns about unauthorized disclosure or misuse.</li>
              <li>Request assistance with account access and privacy-related issues.</li>
            </ol>
            <p className="m-0">
              Parents and legal guardians may also contact us regarding appropriate privacy concerns relating to a
              minor&apos;s account. We may request reasonable verification before acting on a request to protect accounts
              from unauthorized access or fraudulent deletion requests.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">13. Acceptable Use and Platform Protection</h2>
            <p className="m-0">
              BrainBuzz Pakistan is provided for educational and legitimate examination preparation purposes. Users must
              not attempt to access another person&apos;s account, misuse private information, bypass authentication or
              security rules, interfere with infrastructure, upload malicious files, overload or scrape content in bulk,
              redistribute restricted materials without permission, impersonate staff or users, harass others, or
              manipulate quiz results and leaderboards. Further rules are explained in our{' '}
              <button
                type="button"
                onClick={() => onNavigate('terms')}
                className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              >
                Terms of Service
              </button>
              .
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              14. Intellectual Property and Educational Content
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan&apos;s original platform design, branding, website layout, software structure, original
              educational materials, question explanations, and other original content are designed and developed by{' '}
              <strong className="text-[var(--ink)]">Orion Fx</strong> and protected by applicable intellectual property
              laws. Users may access content for personal learning only and must not copy, sell, redistribute, reverse
              engineer, remove copyright notices, or misrepresent BrainBuzz Pakistan&apos;s original content as their
              own work. Third-party textbooks, examination materials, logos, and referenced content remain the property
              of their respective owners.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              15. Educational Accuracy and Examination Disclaimer
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan provides educational practice resources to support learning and examination preparation.
              We do not guarantee that every question will appear in an actual examination or guarantee examination
              results, admission, employment, or academic success. Students should consult their respective examination
              boards and official academic institutions for authoritative examination information. BrainBuzz Pakistan is
              an independent educational platform and should not be interpreted as an official website of any examination
              board, university, or government authority unless a formal affiliation is expressly stated.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">16. External Websites and Links</h2>
            <p className="m-0">
              Our website may contain links to external educational institutions, examination boards, service providers
              (such as Google, Firebase, and GitHub), and other websites. When you visit an external website, its own
              privacy policy and terms apply, and we are not responsible for their independent practices or content.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">17. International Data Processing</h2>
            <p className="m-0">
              Some third-party technology providers may process or store information on servers located outside
              Pakistan, subject to the laws and security practices applicable to those service providers. Users should
              review the privacy information of Google, Firebase, GitHub, and other relevant service providers.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">18. Changes to This Privacy Policy</h2>
            <p className="m-0">
              We may update this Privacy Policy when necessary to reflect new features, authentication updates, new
              educational services, security improvements, integrations, or regulatory requirements. The &ldquo;Last
              Updated&rdquo; date indicates the latest revision. Continued use of the website constitutes
              acknowledgment of the updated policy to the extent permitted by applicable law.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              19. Applicable Law and Dispute Resolution
            </h2>
            <p className="m-0">
              This Privacy Policy is intended to operate in accordance with the applicable laws of Pakistan, respecting
              relevant constitutional privacy protections and electronic-crime legislation. Any dispute concerning this
              Privacy Policy should first be brought to our attention so we can attempt to resolve it responsibly.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              20. Contact Us – Privacy and Data Protection
            </h2>
            <p className="m-0">
              If you have questions, concerns, complaints, or requests relating to personal information, student or
              parent/guardian privacy, data correction, account deletion, unauthorized access, or policy interpretation,
              please contact BrainBuzz Pakistan through the website&apos;s{' '}
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              >
                Contact section
              </button>{' '}
              or the official project support channel.
            </p>
            <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1">
              <div>
                <strong className="text-[var(--ink)]">Platform:</strong> BrainBuzz Pakistan
              </div>
              <div>
                <strong className="text-[var(--ink)]">Developer:</strong> Orion Fx
              </div>
              <div>
                <strong className="text-[var(--ink)]">Website:</strong>{' '}
                <a
                  href="https://orionfxservis.github.io/BrainBuzzPakistan/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--co)] font-bold underline break-all"
                >
                  https://orionfxservis.github.io/BrainBuzzPakistan/
                </a>
              </div>
              <div>
                <strong className="text-[var(--ink)]">GitHub Repository:</strong>{' '}
                <a
                  href="https://github.com/orionfxservis/BrainBuzzPakistan"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--co)] font-bold underline break-all"
                >
                  https://github.com/orionfxservis/BrainBuzzPakistan
                </a>
              </div>
            </div>
            <p className="m-0">
              Please do not include passwords, authentication codes, or unnecessary sensitive information in your support
              request.
            </p>
          </div>

          <hr className="border-0 border-t border-[var(--ln)] my-2" />

          <div className="space-y-3">
            <h2 className="text-xl font-extrabold text-[var(--ink)] m-0">
              Frequently Asked Questions – BrainBuzz Pakistan Privacy Policy
            </h2>
            {[
              [
                '1. Does BrainBuzz Pakistan protect student personal information?',
                'Yes. BrainBuzz Pakistan aims to protect student account details, academic records, bookmarks, and profile information through authentication, access restrictions, and reasonable security measures.',
              ],
              [
                '2. Does BrainBuzz Pakistan sell student data?',
                'No. BrainBuzz Pakistan does not sell, rent, or trade student personal information or private academic records to third parties for their independent marketing purposes.',
              ],
              [
                '3. What student information does BrainBuzz Pakistan collect?',
                "Depending on the features used, information may include a student's name, email address, examination board, class, selected subjects, quiz results, bookmarks, learning progress, and account preferences.",
              ],
              [
                "4. Can parents or guardians request information about a child's account?",
                "Parents and legal guardians may contact the platform regarding appropriate privacy concerns involving a minor's account. We may request verification before sharing or changing account information.",
              ],
              [
                '5. Can a student delete their BrainBuzz Pakistan account?',
                'Users may request account deletion through the account deletion facility or by contacting the platform. Eligible account-linked information will be handled according to the deletion process and applicable retention requirements.',
              ],
              [
                '6. Does BrainBuzz Pakistan share information with Google or Firebase?',
                'Google and Firebase may process information required for authentication, cloud storage, and application functionality. Their respective privacy policies explain their independent data practices.',
              ],
              [
                '7. Is student quiz performance publicly visible?',
                'Private academic records are not intended to be publicly displayed. Where leaderboard functionality is enabled, limited information such as display names, points, and rankings may be visible.',
              ],
              [
                '8. How does BrainBuzz Pakistan protect students under 18?',
                'The platform aims to minimize unnecessary personal information, restrict access to private records, discourage disclosure of personal contact information, and provide a way for parents or guardians to raise privacy concerns.',
              ],
              [
                '9. Is BrainBuzz Pakistan an official examination board website?',
                'No. BrainBuzz Pakistan is an independent educational platform designed to support examination preparation. Students should consult their official examination boards for official notices, syllabi, dates, and results.',
              ],
              [
                '10. Who developed BrainBuzz Pakistan?',
                'BrainBuzz Pakistan is designed and developed by Orion Fx. The platform provides bilingual educational and examination preparation resources for students in Pakistan.',
              ],
            ].map(([q, a]) => (
              <div key={q} className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)]">
                <h3 className="text-sm sm:text-base font-extrabold text-[var(--ink)] m-0 mb-1">{q}</h3>
                <p className="m-0 text-xs sm:text-sm">{a}</p>
              </div>
            ))}
          </div>

          <hr className="border-0 border-t border-[var(--ln)] my-2" />

          <div className="p-5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-2">
            <strong className="text-[var(--ink)] block">Privacy Commitment</strong>
            <p className="m-0">
              BrainBuzz Pakistan is committed to building a responsible educational platform where students can learn,
              practise, and improve their academic performance while their personal information and privacy are treated
              with care.
            </p>
            <p className="m-0 font-bold text-[var(--ink)]">
              BrainBuzz Pakistan – Learn Smart. Practice More. Achieve Higher.
            </p>
            <p className="m-0 font-bold text-[var(--ink)]">Designed &amp; Developed by Orion Fx.</p>
          </div>
        </article>
      </div>
    </section>
  );
};

export const TermsOfServicePage: React.FC<LegalPageProps> = ({ onNavigate }) => {
  const { t } = useLanguage();
  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-6 text-start">
      <div className="max-w-[960px] mx-auto space-y-6">
        <PageBanner
          eyebrow={t('Platform Terms', 'پلیٹ فارم کی شرائط')}
          eyebrowColor="var(--co)"
          icon={<FileText className="w-4 h-4" />}
          title={t('Terms of Service – BrainBuzz Pakistan', 'شرائطِ خدمت – BrainBuzz Pakistan')}
          description={t(
            'Effective Date: 12 December 2026 · Last Updated: 12 December 2026 · Operated By: Orion Fx',
            'موثر تاریخ: 12 دسمبر 2026 · آخری اپڈیٹ: 12 دسمبر 2026 · منتظم: Orion Fx'
          )}
        />

        <div className="bb-panel a grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm text-[var(--mut)]">
          <div>
            <strong className="text-[var(--ink)]">{t('Effective Date:', 'موثر تاریخ:')}</strong>{' '}
            {t('12 December 2026', '12 دسمبر 2026')}
          </div>
          <div>
            <strong className="text-[var(--ink)]">{t('Last Updated:', 'آخری اپڈیٹ:')}</strong>{' '}
            {t('12 December 2026', '12 دسمبر 2026')}
          </div>
          <div>
            <strong className="text-[var(--ink)]">{t('Operated By:', 'منتظم:')}</strong> Orion Fx
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <strong className="text-[var(--ink)]">{t('Website:', 'ویب سائٹ:')}</strong>{' '}
            <a
              href="https://orionfxservis.github.io/BrainBuzzPakistan/"
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="text-[var(--co)] font-bold underline break-all"
            >
              https://orionfxservis.github.io/BrainBuzzPakistan/
            </a>
          </div>
        </div>

        <article dir="ltr" className="bb-panel a space-y-7 text-sm text-[var(--mut)] leading-relaxed text-left">
          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">1. Introduction and Acceptance</h2>
            <p className="m-0">
              Welcome to <strong className="text-[var(--ink)]">BrainBuzz Pakistan</strong>, an online educational and
              examination-preparation platform designed to help students learn, practise and improve their academic
              knowledge.
            </p>
            <p className="m-0">
              These Terms of Service (&ldquo;Terms&rdquo;) govern your access to and use of the BrainBuzz Pakistan
              website, accounts, educational materials, MCQs, quizzes, mock tests, study resources, progress-tracking
              features and other services made available through the platform.
            </p>
            <p className="m-0">
              By visiting the website, creating an account, accessing educational materials or purchasing any paid
              service, you acknowledge that you have read and understood these Terms and agree to follow them.
            </p>
            <p className="m-0">If you do not agree with these Terms, please discontinue using the platform.</p>
            <p className="m-0">
              Where a parent or legal guardian is required to provide consent for a minor, that consent must be obtained
              before the relevant account or service is used.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">2. About BrainBuzz Pakistan</h2>
            <p className="m-0">
              BrainBuzz Pakistan is an independent online learning and examination-preparation platform operated by{' '}
              <strong className="text-[var(--ink)]">Orion Fx</strong>.
            </p>
            <p className="m-0">
              The platform aims to provide students with convenient access to educational resources, including:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Class-wise and grade-wise educational materials.</li>
              <li>Examination board and syllabus-related learning resources.</li>
              <li>Multiple-choice questions (MCQs).</li>
              <li>Practice questions with answers and explanations.</li>
              <li>Subject-wise and chapter-wise practice.</li>
              <li>Online quizzes and mock examinations.</li>
              <li>Past-paper and study-resource sections, where available.</li>
              <li>Competitive examination preparation resources.</li>
              <li>Daily challenges and practice activities.</li>
              <li>Student dashboards and learning progress features.</li>
              <li>Leaderboards and achievement features, where available.</li>
              <li>Educational updates and announcements.</li>
            </ul>
            <p className="m-0">
              The availability of individual features may vary according to the platform&apos;s development, account
              type, subscription status and technical availability.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">3. Eligibility and Student Accounts</h2>
            <p className="m-0">
              BrainBuzz Pakistan is intended for school, college and examination-preparation students, as well as other
              individuals interested in educational learning.
            </p>
            <p className="m-0">When registering or using an account, you agree that:</p>
            <ol className="list-decimal ps-5 m-0 space-y-1">
              <li>The information you provide is accurate and not misleading.</li>
              <li>You will not impersonate another person.</li>
              <li>You will maintain the confidentiality of your login credentials.</li>
              <li>
                You will not share your account in a way that violates the applicable account or subscription conditions.
              </li>
              <li>You will notify the platform if you suspect unauthorized access to your account.</li>
              <li>You will use the platform for lawful educational purposes.</li>
            </ol>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">3.1 Students Under 18</h3>
            <p className="m-0">
              Students under 18 years of age should use the platform with the knowledge and involvement of a parent or
              legal guardian. Where required, a parent or legal guardian must review and approve the relevant terms,
              privacy information and paid-service arrangements. Parents and guardians are encouraged to supervise the
              use of online educational services by younger students.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">3.2 Account Security</h3>
            <p className="m-0">
              You are responsible for activities performed through your account, except where unauthorized activity
              results from circumstances attributable to the platform. BrainBuzz Pakistan may request reasonable
              verification where necessary to protect accounts, prevent fraud or investigate misuse.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">4. Educational Services</h2>
            <p className="m-0">
              BrainBuzz Pakistan provides digital learning and practice services. Depending on availability, these may
              include the following:
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">4.1 Class and Board-Based Learning</h3>
            <p className="m-0">Students may browse educational content according to available:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Educational boards.</li>
              <li>Classes and grades.</li>
              <li>Student groups.</li>
              <li>Subjects.</li>
              <li>Chapters and topics.</li>
              <li>Examination categories.</li>
            </ul>
            <p className="m-0">
              The availability of a particular board, class, group or subject does not mean that BrainBuzz Pakistan is
              officially affiliated with or endorsed by that educational board.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">4.2 MCQs and Practice Questions</h3>
            <p className="m-0">The platform may provide multiple-choice questions with:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Question statements.</li>
              <li>Multiple answer options.</li>
              <li>Correct answers.</li>
              <li>Explanations.</li>
              <li>Difficulty levels.</li>
              <li>Subject and chapter classifications.</li>
              <li>English and Urdu language support, where available.</li>
              <li>Bookmarking and practice features, where available.</li>
            </ul>
            <p className="m-0">
              Students must use these materials for personal educational practice and must not reproduce, redistribute,
              sell or commercially exploit them without written permission.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">4.3 Quizzes and Mock Tests</h3>
            <p className="m-0">
              BrainBuzz Pakistan may provide quizzes, timed assessments, mock tests and other practice activities.
              Results from these activities are intended to help students understand their preparation and identify areas
              for improvement. Unless expressly stated otherwise, platform quizzes and mock tests are practice tools and
              are not official examinations, board assessments or recognized qualifications.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">4.4 Study Resources and Past Papers</h3>
            <p className="m-0">
              The platform may provide study notes, solved questions, past-paper references and other educational
              resources. The platform does not guarantee that every resource is complete, current, error-free or
              officially approved by an examination authority. Users should verify important academic information
              against the relevant official syllabus, textbook, examination board or educational institution.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">
              4.5 Competitive Examination Preparation
            </h3>
            <p className="m-0">
              BrainBuzz Pakistan may provide preparation material for competitive examinations and related subjects. The
              platform does not represent any examination authority, recruitment agency, government department or testing
              organization unless an explicit written authorization is published. Using BrainBuzz Pakistan does not
              guarantee selection, admission, employment, examination success or a particular score.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">5. Free and Paid Services</h2>
            <p className="m-0">
              BrainBuzz Pakistan may provide both free and paid educational services. The platform may change, introduce
              or discontinue particular services, subject to applicable obligations and any valid paid subscription
              already purchased.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">5.1 Free Access</h3>
            <p className="m-0">
              Free users may access those learning materials and features that are expressly made available without
              payment. Free access may have usage limits, content restrictions or other reasonable conditions.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">5.2 Paid MCQ Access</h3>
            <p className="m-0">
              Where the paid MCQ subscription is offered, the proposed pricing model is:{' '}
              <strong className="text-[var(--ink)]">PKR 299 per class per examination season.</strong>
            </p>
            <p className="m-0">
              A qualifying paid subscription is intended to provide access to the covered MCQ practice materials for
              the purchased class, including available subjects and supported languages during the relevant examination
              season. The exact features, class coverage, validity period and other conditions will be displayed before
              purchase. A subscription for one class does not automatically provide paid access to other classes or
              unrelated premium services.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">5.3 Payment and Subscription Conditions</h3>
            <p className="m-0">
              Before making a payment, users should review the displayed price, covered services, validity and payment
              instructions. Where a payment method is offered:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Payments must be made through the payment channels officially displayed by BrainBuzz Pakistan.</li>
              <li>Users must provide accurate payment information.</li>
              <li>Payment confirmation may be required before paid access is activated.</li>
              <li>Users should retain transaction receipts or reference numbers.</li>
              <li>A subscription is personal to the purchasing account unless otherwise stated.</li>
              <li>Users must not attempt to bypass payment verification or obtain paid access without authorization.</li>
            </ul>
            <p className="m-0">
              Do not send payment to an individual or account that has not been officially identified by BrainBuzz
              Pakistan.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">5.4 Renewal and Expiry</h3>
            <p className="m-0">
              A paid subscription will remain valid for the period displayed at the time of purchase. Unless an automatic
              renewal arrangement is clearly disclosed and expressly accepted, a subscription will not be treated as
              automatically renewable. Access may expire when the purchased examination season or subscription validity
              ends.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">5.5 Refunds and Payment Disputes</h3>
            <p className="m-0">
              Before purchasing, please check the subscription details carefully. If you experience a duplicate payment,
              incorrect charge, failed activation after a successful payment or another genuine payment issue, contact
              the platform with the transaction reference. Refund requests will be reviewed individually, taking into
              account the nature of the issue, whether the service was activated or used, the displayed purchase
              conditions and applicable consumer-protection requirements. Nothing in these Terms is intended to remove
              any consumer right that cannot lawfully be excluded. BrainBuzz Pakistan will not knowingly refuse to
              investigate a genuine payment error merely because a subscription has been purchased.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              6. Student Responsibilities and Acceptable Use
            </h2>
            <p className="m-0">All users must use BrainBuzz Pakistan responsibly and respectfully. You must not:</p>
            <ol className="list-decimal ps-5 m-0 space-y-1">
              <li>Use the platform for unlawful, fraudulent or misleading activities.</li>
              <li>Create fake accounts or impersonate students, teachers or other individuals.</li>
              <li>Attempt to access another user&apos;s account or private information.</li>
              <li>Share, sell, distribute or commercially exploit protected platform content without authorization.</li>
              <li>
                Copy questions or educational databases in bulk for another website, application or commercial service.
              </li>
              <li>
                Use automated scripts, bots, scraping tools or similar methods to extract platform content without
                written permission.
              </li>
              <li>Attempt to bypass subscriptions, payment verification or access restrictions.</li>
              <li>Upload malicious files, harmful code or content intended to damage the platform.</li>
              <li>Interfere with the website, servers, databases, authentication systems or security controls.</li>
              <li>Manipulate quiz results, scores, achievements or leaderboard rankings.</li>
              <li>
                Publish abusive, threatening, defamatory, discriminatory or unlawful content through any available
                platform feature.
              </li>
              <li>Use another person&apos;s personal information without appropriate permission.</li>
              <li>Misuse support, feedback or complaint channels.</li>
              <li>Attempt to reverse-engineer, disrupt or compromise the platform&apos;s software or infrastructure.</li>
            </ol>
            <p className="m-0">
              Users must not engage in conduct that harms other students, compromises platform security or interferes
              with the educational experience of others.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">7. Academic Integrity and Fair Practice</h2>
            <p className="m-0">
              BrainBuzz Pakistan encourages honest learning and independent practice. Students must not use the platform
              to:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Cheat in an official examination.</li>
              <li>Misrepresent practice results as official examination results.</li>
              <li>Manipulate scores or rankings.</li>
              <li>Share answers during an assessment where doing so violates its stated rules.</li>
              <li>Mislead teachers, parents, institutions or other users about their academic performance.</li>
            </ul>
            <p className="m-0">
              Practice results should be treated as learning indicators rather than official academic records.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">8. Accuracy and Educational Disclaimer</h2>
            <p className="m-0">
              BrainBuzz Pakistan makes reasonable efforts to provide useful educational content. However, educational
              materials may contain errors, omissions, outdated information or differences in interpretation.
              Examination boards may revise syllabi, textbooks, marking schemes, paper patterns and examination
              schedules. Accordingly:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>We do not guarantee that every question will appear in an actual examination.</li>
              <li>We do not guarantee that practice material covers the entire official syllabus.</li>
              <li>We do not guarantee examination success, admission, grades or employment.</li>
              <li>Students should consult official educational sources for final examination requirements.</li>
              <li>Users are responsible for verifying critical academic information.</li>
            </ul>
            <p className="m-0">
              BrainBuzz Pakistan is a supplementary learning resource and should not be treated as a replacement for
              formal education, qualified teachers or official examination instructions.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              9. User Content, Feedback and Submissions
            </h2>
            <p className="m-0">
              If the platform allows you to submit feedback, suggestions, questions, reports or other content, you
              remain responsible for the material you submit. You must not submit content that:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Violates another person&apos;s intellectual property rights.</li>
              <li>Contains private information without appropriate permission.</li>
              <li>Is unlawful, abusive, threatening or deceptive.</li>
              <li>Contains malicious software or harmful links.</li>
              <li>Is intended to disrupt platform operations.</li>
            </ul>
            <p className="m-0">
              By submitting feedback or suggestions, you grant Orion Fx permission to review and use that material to
              improve the platform, without transferring ownership of your personal information or unrelated intellectual
              property. We may remove or restrict submitted content that violates these Terms or creates a reasonable
              security, legal or operational concern.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              10. Intellectual Property and Ownership
            </h2>
            <p className="m-0">
              Unless otherwise stated, the BrainBuzz Pakistan platform, including its original design, branding, logo,
              website layout, user interface, software, code, databases, original question collections, explanations,
              graphics, text and other proprietary materials, is owned by or licensed to{' '}
              <strong className="text-[var(--ink)]">Orion Fx</strong>. All applicable intellectual property rights are
              reserved.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">10.1 Permitted Personal Use</h3>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Browse available educational materials.</li>
              <li>Practise questions for personal learning.</li>
              <li>Use permitted platform features through their own accounts.</li>
              <li>Refer to publicly available educational information for study purposes.</li>
            </ul>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">10.2 Restricted Use</h3>
            <p className="m-0">Without prior written authorization, users may not:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Republish platform content on another website or application.</li>
              <li>Sell or commercially distribute question collections.</li>
              <li>Copy substantial portions of the question database.</li>
              <li>Reproduce the website design or branding.</li>
              <li>Remove copyright or ownership notices.</li>
              <li>Use platform materials to create a competing commercial product.</li>
              <li>Claim ownership of content belonging to Orion Fx or its licensors.</li>
            </ul>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">10.3 Third-Party Educational Materials</h3>
            <p className="m-0">
              Some educational materials may refer to textbooks, examination boards, publishers, institutions or other
              third-party sources. Their names, trademarks and copyrighted works remain the property of their respective
              owners. The presence of a third-party name or reference does not imply endorsement, affiliation or
              ownership by BrainBuzz Pakistan.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              11. Third-Party Services and External Links
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan may rely on third-party services to operate or improve its features, including Firebase
              and Google services (for authentication, hosting-related integrations or data storage), GitHub Pages (for
              website hosting), and other technical, communication, payment or analytics services where introduced.
              External websites and services are governed by their own terms, privacy policies and operational
              conditions. Orion Fx does not control every third-party service and cannot guarantee its uninterrupted
              availability, security or performance. Users should review the applicable third-party terms before using
              those services.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">12. Privacy and Student Information</h2>
            <p className="m-0">
              Your use of BrainBuzz Pakistan is also governed by our{' '}
              <a
                href={assetUrl('pages/policy.html')}
                className="text-[var(--co)] font-bold underline"
              >
                Privacy Policy
              </a>
              , which explains the information we may collect, how it is used, how it may be protected, and the
              circumstances in which it may be shared. We aim to protect student account information, limit access to
              private academic and account records, use reasonable security measures, avoid selling students&apos;
              personal information for independent marketing, and handle account deletion and privacy requests according
              to our stated procedures and applicable requirements. Students and parents should review the Privacy Policy
              before registering.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              13. Parents, Guardians and Educational Supervision
            </h2>
            <p className="m-0">
              Parents and legal guardians are encouraged to take an active role in younger students&apos; online
              learning. Where parent or guardian notification features are available, they may be used to communicate
              relevant learning or account-related information in accordance with the Privacy Policy and the permissions
              provided. BrainBuzz Pakistan does not guarantee that every parent notification, message or progress report
              will be delivered instantly or without technical interruption. Parents and guardians remain responsible for
              appropriate supervision of minors under their care.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              14. Leaderboards, Scores and Achievements
            </h2>
            <p className="m-0">
              Where available, leaderboards, points, scores, badges and achievements are designed to encourage learning
              and participation. These features are not official academic qualifications, do not guarantee admission,
              employment or scholarships, may be affected by technical corrections, moderation or system updates, and may
              be removed or adjusted if manipulation or fraudulent activity is identified. We may correct inaccurate
              scores or rankings where reasonably necessary to maintain fair participation.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">15. Platform Availability and Maintenance</h2>
            <p className="m-0">
              We aim to keep BrainBuzz Pakistan accessible and functional. However, the website may occasionally become
              unavailable because of scheduled maintenance, software updates, hosting or server interruptions,
              third-party service failures, internet connectivity problems, security incidents, or events outside our
              reasonable control. We reserve the right to update, modify, suspend or discontinue any feature where
              reasonably necessary for security, maintenance, improvement or business operations. Where practical, we will
              try to provide advance notice of significant planned changes.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">16. Account Suspension and Termination</h2>
            <p className="m-0">
              Orion Fx may restrict, suspend or terminate an account if there is reasonable evidence of violation of
              these Terms, fraudulent registration or payment activity, unauthorized access or attempted security
              breaches, content theft or unauthorized commercial distribution, cheating, score manipulation or leaderboard
              abuse, harassment, harmful conduct or misuse of platform features, or conduct that creates legal, security
              or operational risks. Where appropriate, users may be given an opportunity to explain or appeal a decision,
              though immediate restrictions may be necessary in cases of serious security risk, suspected fraud, legal
              requirement or risk of harm to other users. Suspension or termination does not automatically cancel any
              lawful payment or refund rights that may apply.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">17. Account Deletion</h2>
            <p className="m-0">
              Users may request deletion of their BrainBuzz Pakistan account through the{' '}
              <button
                type="button"
                onClick={() => onNavigate('delete-account')}
                className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              >
                Delete My Account
              </button>{' '}
              facility or the published support channel. Account deletion may result in the loss of profile
              information, saved questions and bookmarks, personal learning history, quiz and practice records, account
              preferences, and other account-related information. Certain information may need to be retained where
              required for legitimate security, financial, legal or dispute-resolution purposes, subject to the Privacy
              Policy and applicable law. Deleting an account does not automatically guarantee a refund for previously
              purchased services.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">18. Limitation of Liability</h2>
            <p className="m-0">
              To the extent permitted by applicable law, BrainBuzz Pakistan and Orion Fx will not be responsible for
              losses arising from incorrect or incomplete educational information, a student&apos;s examination
              performance or results, changes made by examination boards or educational authorities, temporary website
              or third-party service interruptions, a user&apos;s failure to protect account credentials, unauthorized
              use caused by the user&apos;s own actions or compromised devices, external websites or services outside our
              control, or misuse of educational materials by another user. Nothing in these Terms excludes or limits
              liability where such exclusion or limitation is prohibited by applicable law, including any rights or
              remedies that consumers cannot lawfully waive.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">19. Indemnity</h2>
            <p className="m-0">
              To the extent permitted by law, users may be responsible for losses, claims or reasonable costs directly
              resulting from their unlawful actions, deliberate misuse of the platform or infringement of another
              person&apos;s rights. This section does not make students or parents responsible for ordinary technical
              failures or matters outside their control.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">20. Changes to These Terms</h2>
            <p className="m-0">
              Orion Fx may revise these Terms when necessary to reflect new educational services, changes to
              subscriptions or pricing, new platform features, security improvements, changes in applicable legal
              requirements, or operational and technical updates. The updated version will be published on this page
              with a revised &ldquo;Last Updated&rdquo; date. For material changes affecting existing paid services or
              user rights, we will take reasonable steps to provide notice where appropriate. Continued use of the
              platform after updated Terms become effective constitutes acceptance of the revised Terms where legally
              permitted.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">21. Governing Law and Disputes</h2>
            <p className="m-0">
              These Terms are intended to be interpreted in accordance with the applicable laws of Pakistan. If you have
              a complaint or dispute concerning BrainBuzz Pakistan, please contact us first so that we can attempt to
              resolve the matter through a reasonable support process. Nothing in this section prevents a user from
              exercising any legal right or seeking a remedy before a competent authority or court.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              22. Changes to the Website and Services
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan is an evolving educational platform. New features, examination categories, subjects,
              boards, classes, learning tools and subscription options may be introduced over time. Some announced or
              proposed features may not yet be available. Only features expressly shown as available on the website or
              confirmed through an official platform announcement should be treated as currently operational.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">23. Contact and Support</h2>
            <p className="m-0">
              For questions about these Terms, account issues, payment concerns, educational content or complaints,
              please use the official{' '}
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              >
                contact or support facility
              </button>{' '}
              published on the BrainBuzz Pakistan website.
            </p>
            <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1">
              <div>
                <strong className="text-[var(--ink)]">Platform:</strong> BrainBuzz Pakistan
              </div>
              <div>
                <strong className="text-[var(--ink)]">Developer and Operator:</strong> Orion Fx
              </div>
              <div>
                <strong className="text-[var(--ink)]">Website:</strong>{' '}
                <a
                  href="https://orionfxservis.github.io/BrainBuzzPakistan/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--co)] font-bold underline break-all"
                >
                  https://orionfxservis.github.io/BrainBuzzPakistan/
                </a>
              </div>
              <div>
                <strong className="text-[var(--ink)]">GitHub Repository:</strong>{' '}
                <a
                  href="https://github.com/orionfxservis/BrainBuzzPakistan"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--co)] font-bold underline break-all"
                >
                  https://github.com/orionfxservis/BrainBuzzPakistan
                </a>
              </div>
            </div>
            <p className="m-0">
              Please do not send passwords, verification codes or sensitive payment credentials through public
              communication channels.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">24. Final Agreement</h2>
            <p className="m-0">
              By accessing or using BrainBuzz Pakistan, you acknowledge that you have read and understood these Terms of
              Service and agree to use the platform responsibly. Our goal is to provide a reliable, secure and
              accessible educational environment where students can practise, learn and improve their knowledge.
            </p>
          </div>

          <hr className="border-0 border-t border-[var(--ln)] my-2" />

          <div className="p-5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-2">
            <p className="m-0 font-bold text-[var(--ink)]">
              BrainBuzz Pakistan – Learn Smart. Practice More. Achieve Higher.
            </p>
            <p className="m-0">
              Designed and Developed by <strong className="text-[var(--ink)]">Orion Fx</strong>.
            </p>
          </div>

          <div className="pt-1 flex flex-wrap gap-3">
            <a href={assetUrl('pages/policy.html')} className="bb-btn gh sm no-underline">
              {t('Read Privacy Policy', 'پرائیویسی پالیسی پڑھیں')}
            </a>
            <button type="button" onClick={() => onNavigate('about')} className="bb-btn gh sm">
              {t('About BrainBuzzPakistan', 'BrainBuzzPakistan کا تعارف')}
            </button>
          </div>
        </article>
      </div>
    </section>
  );
};

export const CodeOfConductPage: React.FC<LegalPageProps> = ({ onNavigate }) => {
  const { t } = useLanguage();
  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-6 text-start">
      <div className="max-w-[960px] mx-auto space-y-6">
        <PageBanner
          eyebrow={t('Legal & Policies', 'قوانین اور پالیسیاں')}
          eyebrowColor="var(--te)"
          icon={<Scale className="w-4 h-4" />}
          title={t('Student Code of Conduct – BrainBuzz Pakistan', 'طلباء کا ضابطۂ اخلاق – BrainBuzz Pakistan')}
          description={t(
            'Effective Date: 12 December 2026 · Last Updated: 12 December 2026 · Platform Operator: Orion Fx',
            'موثر تاریخ: 12 دسمبر 2026 · آخری اپڈیٹ: 12 دسمبر 2026 · منتظم: Orion Fx'
          )}
        />

        <div className="bb-panel a grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm text-[var(--mut)]">
          <div>
            <strong className="text-[var(--ink)]">{t('Effective Date:', 'موثر تاریخ:')}</strong>{' '}
            {t('12 December 2026', '12 دسمبر 2026')}
          </div>
          <div>
            <strong className="text-[var(--ink)]">{t('Last Updated:', 'آخری اپڈیٹ:')}</strong>{' '}
            {t('12 December 2026', '12 دسمبر 2026')}
          </div>
          <div>
            <strong className="text-[var(--ink)]">{t('Platform Operator:', 'پلیٹ فارم منتظم:')}</strong> Orion Fx
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <strong className="text-[var(--ink)]">{t('Website:', 'ویب سائٹ:')}</strong>{' '}
            <a
              href="https://orionfxservis.github.io/BrainBuzzPakistan/"
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="text-[var(--co)] font-bold underline break-all"
            >
              https://orionfxservis.github.io/BrainBuzzPakistan/
            </a>
          </div>
        </div>

        <article dir="ltr" className="bb-panel a space-y-7 text-sm text-[var(--mut)] leading-relaxed text-left">
          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">1. Introduction</h2>
            <p className="m-0">
              <strong className="text-[var(--ink)]">BrainBuzz Pakistan</strong> is an online educational and
              examination-preparation platform designed to help students improve their knowledge, practise academic
              questions, prepare for examinations and develop better learning habits.
            </p>
            <p className="m-0">
              This Student Code of Conduct (&ldquo;Code&rdquo;) establishes the standards of behaviour expected from
              everyone using BrainBuzz Pakistan.
            </p>
            <p className="m-0">
              Our objective is to maintain a safe, respectful, fair and productive learning environment for students.
            </p>
            <p className="m-0">Every student is expected to:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Respect other students and platform users.</li>
              <li>Maintain honesty in learning and assessments.</li>
              <li>Use educational resources responsibly.</li>
              <li>Protect their account and personal information.</li>
              <li>Follow platform rules and security requirements.</li>
              <li>Respect the intellectual property rights of Orion Fx and third parties.</li>
              <li>Avoid activities that may harm the platform or other users.</li>
            </ul>
            <p className="m-0">
              By registering for or using BrainBuzz Pakistan, you agree to follow this Code together with the{' '}
              <button
                type="button"
                onClick={() => onNavigate('terms')}
                className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              >
                Terms of Service
              </button>{' '}
              and{' '}
              <a
                href={assetUrl('pages/policy.html')}
                className="text-[var(--co)] font-bold underline"
              >
                Privacy Policy
              </a>
              .
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">2. Scope and Applicability</h2>
            <p className="m-0">This Code applies to all users accessing BrainBuzz Pakistan, including:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>School students.</li>
              <li>College students.</li>
              <li>Intermediate students.</li>
              <li>O-Level and A-Level students.</li>
              <li>Competitive examination candidates.</li>
              <li>Free account holders.</li>
              <li>Paid subscription holders.</li>
              <li>Students participating in quizzes, mock tests and daily challenges.</li>
              <li>Users accessing study resources and educational materials.</li>
            </ul>
            <p className="m-0">It applies to all available platform features, including:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>MCQs and practice questions.</li>
              <li>Online quizzes.</li>
              <li>Mock examinations.</li>
              <li>Daily challenges.</li>
              <li>Leaderboards and achievement features.</li>
              <li>Student dashboards and profiles.</li>
              <li>Bookmarks and saved questions.</li>
              <li>Comments, feedback and support facilities, where available.</li>
              <li>Other educational resources, tools and announcements made available through the platform.</li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">3. Core Values and Expectations</h2>
            <p className="m-0">
              BrainBuzz Pakistan is built on trust, academic honesty and mutual respect. All users are expected to uphold
              the following three pillars across every study session and interaction:
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">
              3.1 Academic Integrity and Honest Learning
            </h3>
            <p className="m-0">
              True learning happens when students test their own understanding honestly. Students should attempt
              questions, practice tests and timed mock exams independently so their scores, analytics and progress
              trackers accurately reflect areas for improvement.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">
              3.2 Respectful Conduct and Student Safety
            </h3>
            <p className="m-0">
              Every learner deserves a welcoming and distraction-free study space. Users must treat fellow students,
              teachers, parents and platform administrators with courtesy and avoid offensive, intimidating or disruptive
              behaviour.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">
              3.3 Responsible Use of Platform Resources
            </h3>
            <p className="m-0">
              Educational materials, server capacity and support channels exist to help students succeed. Users must not
              abuse, overload, scrape or redistribute platform features or resources in ways that harm learning access
              for others.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              4. Account Registration and Identity Honesty
            </h2>
            <p className="m-0">When creating or maintaining a BrainBuzz Pakistan account, students must:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Provide accurate registration information and keep profile details truthful.</li>
              <li>Select an appropriate display name that is respectful and does not impersonate another student, teacher or official authority.</li>
              <li>Avoid creating duplicate, automated or misleading accounts to manipulate rankings or bypass restrictions.</li>
              <li>Ensure that any account used by a minor has appropriate parent or legal guardian awareness and consent where required.</li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              5. Account Security and Credential Protection
            </h2>
            <p className="m-0">Protecting account credentials keeps your study history and personal data safe:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Keep your login password confidential and never share it with friends, classmates or unknown third parties.</li>
              <li>Log out from shared or public devices (such as school computer labs or libraries) after finishing a study session.</li>
              <li>Do not attempt to log into, guess credentials for or access another user&apos;s account.</li>
              <li>Report suspected unauthorized access promptly using the official support channel.</li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              6. Academic Honesty in MCQs, Quizzes and Mock Tests
            </h2>
            <p className="m-0">
              Practice MCQs, chapter quizzes and timed mock exams are designed to prepare students for real board and
              competitive assessments. Students must not:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Use scripts, bots, browser extensions or automated tools to answer quizzes or inflate accuracy statistics.</li>
              <li>Falsify, alter or forge downloadable scorecards, certificates or practice results to mislead teachers, parents or institutions.</li>
              <li>Use BrainBuzz Pakistan during an official school, board or competitive examination where electronic devices or external assistance are prohibited.</li>
              <li>Present informal platform mock scores as official examination board grades or verified credentials.</li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              7. Fair Participation in Leaderboards, Streaks and Daily Challenges
            </h2>
            <p className="m-0">
              Where leaderboards, study streaks, badges and daily challenges are available, they are meant to reward
              genuine effort and consistent revision. Users must not:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Create multiple accounts to boost scores or dominate leaderboard positions.</li>
              <li>Exploit technical bugs, timing glitches or repeat submissions to farm artificial points.</li>
              <li>Coordinate score manipulation or use offensive display names on public rankings.</li>
            </ul>
            <p className="m-0">
              BrainBuzz Pakistan reserves the right to recalculate, adjust or remove scores, streaks and leaderboard
              entries where unfair manipulation is detected.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              8. Respectful Communication, Feedback and Community Behaviour
            </h2>
            <p className="m-0">
              When submitting question error reports, feedback, support messages or interacting with any community
              feature, users must communicate respectfully and constructively. Content must not include profanity,
              personal insults, spam, promotional links, misleading claims or irrelevant distractions.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              9. Zero Tolerance for Harassment, Bullying and Discrimination
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan maintains a strict policy against harassment, cyberbullying, intimidation, hate speech
              and discrimination based on gender, religion, ethnicity, language, region, disability, socioeconomic
              background or academic performance. Any user engaging in abusive or threatening conduct may face immediate
              account restriction or permanent removal.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              10. Protection of Minors and Parental/Guardian Supervision
            </h2>
            <p className="m-0">
              Many BrainBuzz Pakistan users are school and intermediate students under 18 years of age. All users must
              help keep the platform safe for younger learners:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Never request or share private contact information such as personal phone numbers, home addresses or social media handles of minors.</li>
              <li>Do not send inappropriate, mature or unsafe content through any platform channel.</li>
              <li>Parents and legal guardians are encouraged to monitor study activity and configure parent notification preferences responsibly.</li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              11. Privacy and Protection of Personal Information
            </h2>
            <p className="m-0">
              Students must respect the privacy of others and protect their own sensitive information. Never upload or
              transmit another person&apos;s personal details, private academic records, passwords or payment details
              without authorization. Please review our{' '}
              <a
                href={assetUrl('pages/policy.html')}
                className="text-[var(--co)] font-bold underline"
              >
                Privacy Policy
              </a>{' '}
              for full details on how student records and account information are handled.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              12. Respect for Intellectual Property and Educational Content
            </h2>
            <p className="m-0">
              Question banks, explanations, Bilingual Urdu/English translations, study notes, user interface design and
              platform branding belong to <strong className="text-[var(--ink)]">Orion Fx</strong> or respective
              rightsholders. Students may print or save personal scorecards and study privately for examination
              preparation, but must not copy, scrape, republish, resell or redistribute platform materials on other
              websites, apps, messaging groups or commercial publications without prior written permission.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              13. Acceptable Technical Use and System Integrity
            </h2>
            <p className="m-0">To ensure reliable availability for all learners across Pakistan, users must not:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Attempt to bypass authentication, role permissions, rate limits or Firestore security rules.</li>
              <li>Run automated crawlers, scrapers, stress tests or denial-of-service attempts against the platform.</li>
              <li>Upload malicious scripts, deceptive files or exploit code.</li>
              <li>Reverse-engineer, tamper with or disrupt client or server functionality.</li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              14. Paid Access, Subscriptions and Payment Honesty
            </h2>
            <p className="m-0">
              Where paid class-based subscriptions (such as the PKR 299 per class per examination season model) are
              offered, students and parents must:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Complete payments only through officially displayed BrainBuzz Pakistan channels.</li>
              <li>Submit accurate, genuine transaction references and avoid fabricated payment screenshots or chargeback abuse.</li>
              <li>Avoid sharing paid account credentials across unrelated users in violation of subscription terms.</li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              15. Use of Study Resources, Past Papers and Competitive Exam Prep
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan is an independent supplementary platform covering school, college and competitive
              examination preparation. Students must verify official syllabi, examination dates, rules and results
              directly with their school, college, university or official examination board (such as BSEK, BIEK, FBISE,
              BISE boards, AKU-EB or Cambridge International).
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              16. Responsible Reporting of Errors, Bugs and Security Concerns
            </h2>
            <p className="m-0">
              If you notice an incorrect MCQ answer key, a translation error, a broken feature or a potential security
              vulnerability, please report it constructively through the{' '}
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              >
                official BrainBuzz Pakistan contact or support facility
              </button>
              . Do not exploit a technical bug or publicly share sensitive security details in a way that puts student
              accounts at risk.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">17. Prohibited Activities Summary</h2>
            <p className="m-0">In summary, the following actions are strictly prohibited across the platform:</p>
            <ol className="list-decimal ps-5 m-0 space-y-1">
              <li>Cheating, score manipulation or automated quiz solving.</li>
              <li>Creating fake identities or impersonating teachers, students or administrators.</li>
              <li>Harassing, bullying, threatening or discriminating against any user.</li>
              <li>Sharing or harvesting personal data of minors or other students.</li>
              <li>Scraping, copying or commercially redistributing platform MCQs and study content.</li>
              <li>Attempting unauthorized access, bypassing payment checks or disrupting platform security.</li>
              <li>Submitting spam, malicious links or false payment claims.</li>
            </ol>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              18. Monitoring, Review and Fair Investigation
            </h2>
            <p className="m-0">
              Orion Fx may review automated system alerts, reported conduct, unusual quiz submission patterns or support
              complaints to protect platform fairness and student safety. Reviews are conducted reasonably and fairly
              based on available technical and account evidence while respecting user privacy.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              19. Enforcement and Disciplinary Levels
            </h2>
            <p className="m-0">
              Depending on the severity, frequency and impact of a violation, BrainBuzz Pakistan may take proportionate
              corrective action under the following framework:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1.5">
              <li>
                <strong className="text-[var(--ink)]">Level 1 – Informal Reminder or Warning:</strong> Applied for
                minor or accidental first-time issues, reminding the student of expected conduct.
              </li>
              <li>
                <strong className="text-[var(--ink)]">Level 2 – Feature Restriction or Score Adjustment:</strong>{' '}
                Removal of manipulated points, streak resets, leaderboard removal or restriction of specific interactive
                features.
              </li>
              <li>
                <strong className="text-[var(--ink)]">Level 3 – Temporary Account Suspension:</strong> Time-limited
                suspension of account access following repeated violations or verified misconduct.
              </li>
              <li>
                <strong className="text-[var(--ink)]">Level 4 – Extended or Permanent Account Termination:</strong>{' '}
                Permanent closure of an account for severe academic fraud, content theft, harassment or repeated breach
                of platform rules.
              </li>
              <li>
                <strong className="text-[var(--ink)]">Level 5 – Escalation for Serious Misuse or Legal Risk:</strong>{' '}
                Preservation of relevant technical records and escalation to parents, institutions or appropriate legal
                authorities where unlawful conduct, child safety risks or cyberattacks occur.
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              20. Immediate Restrictions for Serious Risks
            </h2>
            <p className="m-0">
              While warnings are used where reasonable, Orion Fx reserves the right to restrict or suspend an account
              immediately without prior notice when there is a credible threat to student safety, minor protection,
              payment integrity, system security or legal compliance.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              21. Student Appeals and Review Process
            </h2>
            <p className="m-0">
              If you believe your account was restricted, a score was adjusted in error or a warning was issued
              unfairly, you (or your parent or legal guardian, if under 18) may request a review. Please contact support
              through the{' '}
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              >
                official BrainBuzz Pakistan contact or support facility
              </button>{' '}
              with your registered display name, approximate date of the action and a clear explanation. Appeals are
              reviewed in good faith and a response will be provided where practical.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              22. Relationship with Terms of Service and Privacy Policy
            </h2>
            <p className="m-0">
              This Student Code of Conduct supplements and forms part of your agreement to use BrainBuzz Pakistan
              alongside our{' '}
              <button
                type="button"
                onClick={() => onNavigate('terms')}
                className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              >
                Terms of Service
              </button>{' '}
              and{' '}
              <a
                href={assetUrl('pages/policy.html')}
                className="text-[var(--co)] font-bold underline"
              >
                Privacy Policy
              </a>
              . In the event of any conflict regarding legal rights or service terms, the Terms of Service will govern.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              23. Account Deletion and Ongoing Obligations
            </h2>
            <p className="m-0">
              Students may choose to permanently remove their account at any time using the{' '}
              <button
                type="button"
                onClick={() => onNavigate('delete-account')}
                className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              >
                Delete My Account
              </button>{' '}
              page. Deleting an account does not excuse prior intellectual property violations, payment fraud or
              security incidents that require ongoing legal or protective review.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              24. Changes and Updates to This Code
            </h2>
            <p className="m-0">
              Orion Fx may update this Student Code of Conduct as new educational features, assessment formats or safety
              standards are introduced. Updates will be posted on this page with an updated &ldquo;Last Updated&rdquo;
              date. Continued use of BrainBuzz Pakistan after updates take effect indicates acceptance of the revised
              Code.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              25. Contact, Support and Reporting Violations
            </h2>
            <p className="m-0">
              To report misconduct, submit an academic correction, appeal an account restriction or ask questions about
              this Code, please reach out through the{' '}
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              >
                official BrainBuzz Pakistan contact or support facility
              </button>
              .
            </p>
            <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1">
              <div>
                <strong className="text-[var(--ink)]">Platform:</strong> BrainBuzz Pakistan
              </div>
              <div>
                <strong className="text-[var(--ink)]">Platform Operator:</strong> Orion Fx
              </div>
              <div>
                <strong className="text-[var(--ink)]">Website:</strong>{' '}
                <a
                  href="https://orionfxservis.github.io/BrainBuzzPakistan/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--co)] font-bold underline break-all"
                >
                  https://orionfxservis.github.io/BrainBuzzPakistan/
                </a>
              </div>
              <div>
                <strong className="text-[var(--ink)]">GitHub Repository:</strong>{' '}
                <a
                  href="https://github.com/orionfxservis/BrainBuzzPakistan"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--co)] font-bold underline break-all"
                >
                  https://github.com/orionfxservis/BrainBuzzPakistan
                </a>
              </div>
            </div>
            <p className="m-0">
              Please never share passwords, verification codes or sensitive personal data in public comments or
              unprotected messages.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">26. Final Acknowledgment</h2>
            <p className="m-0">
              By using BrainBuzz Pakistan, you affirm your commitment to learning honestly, treating fellow students with
              respect, safeguarding your account and upholding the standards set out in this Student Code of Conduct.
            </p>
          </div>

          <hr className="border-0 border-t border-[var(--ln)] my-2" />

          <div className="p-5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-2">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">Our Commitment to Students</h2>
            <p className="m-0">
              BrainBuzz Pakistan is committed to maintaining a safe, respectful, fair and supportive digital study space
              where students across Pakistan can build confidence, track real progress and prepare honestly for academic
              success.
            </p>
            <p className="m-0 font-bold text-[var(--ink)]">Learn Smart. Practice More. Achieve Higher.</p>
            <p className="m-0">
              <strong className="text-[var(--ink)]">BrainBuzz Pakistan — Designed and Developed by Orion Fx.</strong>
            </p>
          </div>

          <div className="pt-1 flex flex-wrap gap-3">
            <button type="button" onClick={() => onNavigate('terms')} className="bb-btn gh sm">
              {t('Read Terms of Service', 'شرائطِ خدمت پڑھیں')}
            </button>
            <a href={assetUrl('pages/policy.html')} className="bb-btn gh sm no-underline">
              {t('Read Privacy Policy', 'پرائیویسی پالیسی پڑھیں')}
            </a>
            <button type="button" onClick={() => onNavigate('contact')} className="bb-btn gh sm">
              {t('Contact Support', 'سپورٹ سے رابطہ کریں')}
            </button>
          </div>
        </article>
      </div>
    </section>
  );
};

export const CookiesPolicyPage: React.FC<LegalPageProps> = ({ onNavigate }) => {
  const { t } = useLanguage();
  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-6 text-start">
      <div className="max-w-[960px] mx-auto space-y-6">
        <PageBanner
          eyebrow={t('Legal & Policies', 'قوانین اور پالیسیاں')}
          eyebrowColor="var(--co)"
          icon={<Cookie className="w-4 h-4" />}
          title={t('Cookies Policy – BrainBuzz Pakistan', 'کوکیز پالیسی – BrainBuzz Pakistan')}
          description={t(
            'Effective Date: 12 December 2026 · Last Updated: 12 December 2026 · Platform Operator: Orion Fx',
            'موثر تاریخ: 12 دسمبر 2026 · آخری اپڈیٹ: 12 دسمبر 2026 · منتظم: Orion Fx'
          )}
        />

        <div className="bb-panel a grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm text-[var(--mut)]">
          <div>
            <strong className="text-[var(--ink)]">{t('Effective Date:', 'موثر تاریخ:')}</strong>{' '}
            {t('12 December 2026', '12 دسمبر 2026')}
          </div>
          <div>
            <strong className="text-[var(--ink)]">{t('Last Updated:', 'آخری اپڈیٹ:')}</strong>{' '}
            {t('12 December 2026', '12 دسمبر 2026')}
          </div>
          <div>
            <strong className="text-[var(--ink)]">{t('Platform Operator:', 'پلیٹ فارم منتظم:')}</strong> Orion Fx
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <strong className="text-[var(--ink)]">{t('Website:', 'ویب سائٹ:')}</strong>{' '}
            <a
              href="https://orionfxservis.github.io/BrainBuzzPakistan/"
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="text-[var(--co)] font-bold underline break-all"
            >
              https://orionfxservis.github.io/BrainBuzzPakistan/
            </a>
          </div>
        </div>

        <article dir="ltr" className="bb-panel a space-y-7 text-sm text-[var(--mut)] leading-relaxed text-left">
          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">1. Introduction</h2>
            <p className="m-0">
              Welcome to <strong className="text-[var(--ink)]">BrainBuzz Pakistan</strong>, an online educational and
              examination-preparation platform operated by Orion Fx.
            </p>
            <p className="m-0">
              This Cookies Policy explains how we use cookies, browser storage and similar technologies when you visit
              or use our website.
            </p>
            <p className="m-0">These technologies may help us:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Keep the website functioning correctly.</li>
              <li>Support student registration and login sessions.</li>
              <li>Remember user preferences.</li>
              <li>Maintain website security.</li>
              <li>Improve website performance.</li>
              <li>Understand how visitors interact with educational content.</li>
              <li>Provide a consistent experience across supported devices.</li>
            </ul>
            <p className="m-0">
              We recognize the importance of student privacy, particularly for younger users. We aim to use only
              technologies that are appropriate for the operation and improvement of our educational platform.
            </p>
            <p className="m-0">
              This policy should be read together with our{' '}
              <a
                href={assetUrl('pages/policy.html')}
                className="text-[var(--co)] font-bold underline"
              >
                Privacy Policy
              </a>{' '}
              and{' '}
              <button
                type="button"
                onClick={() => onNavigate('terms')}
                className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              >
                Terms of Service
              </button>
              .
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">2. What Are Cookies?</h2>
            <p className="m-0">
              Cookies are small text files that websites may store in a visitor&apos;s browser or device.
            </p>
            <p className="m-0">
              They can contain information that helps a website recognize a browser, remember preferences or maintain a
              session.
            </p>
            <p className="m-0">Cookies may be:</p>
            <p className="m-0">
              <strong className="text-[var(--ink)]">Session Cookies:</strong> Temporary cookies that are generally
              removed when the browser session ends.
            </p>
            <p className="m-0">
              <strong className="text-[var(--ink)]">Persistent Cookies:</strong> Cookies that remain on a device for a
              specified period or until manually deleted.
            </p>
            <p className="m-0">
              <strong className="text-[var(--ink)]">First-Party Cookies:</strong> Cookies created by the website being
              visited.
            </p>
            <p className="m-0">
              <strong className="text-[var(--ink)]">Third-Party Cookies:</strong> Cookies or similar technologies
              provided by external services integrated into a website.
            </p>
            <p className="m-0">
              Cookies are only one type of browser storage technology. Websites may also use local storage, session
              storage, authentication tokens, pixels and similar technologies.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              3. Why BrainBuzz Pakistan Uses Cookies and Similar Technologies
            </h2>
            <p className="m-0">
              Depending on the features enabled on the website, BrainBuzz Pakistan may use cookies or similar
              technologies for the following purposes.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">3.1 Essential Website Functionality</h3>
            <p className="m-0">Essential technologies help the website operate properly.</p>
            <p className="m-0">They may support:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Website navigation.</li>
              <li>Authentication and login sessions.</li>
              <li>Secure access to student accounts.</li>
              <li>Session management.</li>
              <li>Form submissions.</li>
              <li>Website security.</li>
              <li>Protection against unauthorized activity.</li>
              <li>Reliable operation of available services.</li>
            </ul>
            <p className="m-0">
              Without certain essential technologies, some website features may not function correctly.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">3.2 Login and Authentication</h3>
            <p className="m-0">BrainBuzz Pakistan uses Firebase Authentication for account-related functionality.</p>
            <p className="m-0">
              Depending on the authentication method and implementation, Firebase or the browser may use cookies, local
              storage or other technologies to maintain authentication state.
            </p>
            <p className="m-0">These technologies may help:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Keep students signed in.</li>
              <li>Maintain authenticated sessions.</li>
              <li>Support secure account access.</li>
              <li>Manage login and logout processes.</li>
              <li>Protect account-related operations.</li>
            </ul>
            <p className="m-0">
              Authentication information must not be shared with other students or unauthorized individuals.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">3.3 Language and Display Preferences</h3>
            <p className="m-0">Where preference storage is implemented, the website may remember settings such as:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>English or Urdu language selection.</li>
              <li>Light or dark display mode.</li>
              <li>Selected interface preferences.</li>
              <li>Other accessibility or display settings.</li>
            </ul>
            <p className="m-0">
              This helps students avoid repeatedly selecting their preferred website settings.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">
              3.4 Performance and Website Improvement
            </h3>
            <p className="m-0">
              If analytics or performance-monitoring tools are enabled, they may collect limited technical information
              about website usage.
            </p>
            <p className="m-0">This may include:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Pages visited.</li>
              <li>Browser type.</li>
              <li>Device category.</li>
              <li>General website interaction information.</li>
              <li>Loading performance.</li>
              <li>Technical errors.</li>
              <li>Referral sources.</li>
            </ul>
            <p className="m-0">
              We may use this information to identify problems, improve navigation and make educational resources easier
              to access.
            </p>
            <p className="m-0">
              Non-essential analytics technologies should only be activated where appropriate consent or another valid
              legal basis exists.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">3.5 Security and Fraud Prevention</h3>
            <p className="m-0">Cookies and similar technologies may help protect BrainBuzz Pakistan against:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Unauthorized account activity.</li>
              <li>Suspicious login attempts.</li>
              <li>Automated abuse.</li>
              <li>Fraudulent activity.</li>
              <li>Session manipulation.</li>
              <li>Certain technical security threats.</li>
            </ul>
            <p className="m-0">
              Security-related information may be processed to protect students, the platform and its educational
              resources.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              4. Types of Cookies and Technologies We May Use
            </h2>
            <p className="m-0">
              The following categories describe technologies that may be used depending on the website&apos;s actual
              configuration.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">A. Strictly Necessary Technologies</h3>
            <p className="m-0">These are required for essential website functions.</p>
            <p className="m-0">Examples include technologies supporting:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Authentication.</li>
              <li>Secure sessions.</li>
              <li>Security controls.</li>
              <li>Basic website operation.</li>
              <li>Essential user-requested features.</li>
            </ul>
            <p className="m-0">
              Where legally permitted, these technologies may operate without optional analytics or marketing consent.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">B. Functional Technologies</h3>
            <p className="m-0">These help remember user preferences and improve convenience.</p>
            <p className="m-0">Examples include:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Language preferences.</li>
              <li>Display settings.</li>
              <li>User interface preferences.</li>
              <li>Saved non-sensitive website settings.</li>
            </ul>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">C. Analytics Technologies</h3>
            <p className="m-0">Where enabled, analytics technologies help us understand how visitors use BrainBuzz Pakistan.</p>
            <p className="m-0">They may help us identify:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Popular educational sections.</li>
              <li>Navigation difficulties.</li>
              <li>Technical problems.</li>
              <li>General visitor trends.</li>
              <li>Opportunities to improve the website.</li>
            </ul>
            <p className="m-0">
              Analytics data should be collected and retained according to the relevant service configuration and Privacy
              Policy.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">
              D. Advertising and Marketing Technologies
            </h3>
            <p className="m-0">
              BrainBuzz Pakistan may introduce advertising or promotional integrations in the future.
            </p>
            <p className="m-0">
              If advertising cookies, tracking pixels or similar marketing technologies are introduced, we will provide
              appropriate information and obtain consent where required before activating non-essential tracking
              technologies.
            </p>
            <p className="m-0">We do not promise or imply that advertising cookies are currently active.</p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">5. Third-Party Services</h2>
            <p className="m-0">
              BrainBuzz Pakistan may use third-party technology providers to operate certain website features.
            </p>
            <p className="m-0">Depending on the active integrations, these may include:</p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">5.1 Firebase and Google</h3>
            <p className="m-0">Firebase and Google services may support:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>User authentication.</li>
              <li>Account management.</li>
              <li>Data storage.</li>
              <li>Website-related technical services.</li>
              <li>Security and application functionality.</li>
            </ul>
            <p className="m-0">
              These services may use cookies or other browser storage technologies depending on their configuration.
            </p>
            <p className="m-0">For more information, please review:</p>
            <div className="space-y-1">
              <div>
                <strong className="text-[var(--ink)]">Google Privacy Policy:</strong>{' '}
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--co)] font-bold underline break-all"
                >
                  https://policies.google.com/privacy
                </a>
              </div>
              <div>
                <strong className="text-[var(--ink)]">Firebase Documentation:</strong>{' '}
                <a
                  href="https://firebase.google.com/docs"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--co)] font-bold underline break-all"
                >
                  https://firebase.google.com/docs
                </a>
              </div>
            </div>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">5.2 GitHub Pages</h3>
            <p className="m-0">Our website is hosted through GitHub Pages.</p>
            <p className="m-0">
              GitHub and its infrastructure may process technical information required to deliver website content,
              maintain service availability and protect its systems.
            </p>
            <p className="m-0">
              For more information:{' '}
              <strong className="text-[var(--ink)]">GitHub Privacy Statement:</strong>{' '}
              <a
                href="https://docs.github.com/en/site-policy/privacy-policies/github-privacy-statement"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--co)] font-bold underline break-all"
              >
                https://docs.github.com/en/site-policy/privacy-policies/github-privacy-statement
              </a>
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">5.3 Other Third-Party Services</h3>
            <p className="m-0">
              If we introduce additional integrations, such as analytics, payment services, communication tools or
              advertising providers, those services may use their own cookies and similar technologies.
            </p>
            <p className="m-0">
              Their processing activities are subject to their respective privacy policies and service conditions.
            </p>
            <p className="m-0">
              We do not control all third-party technologies and cannot guarantee their independent practices.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">6. Cookies and Student Privacy</h2>
            <p className="m-0">Student privacy is an important consideration for BrainBuzz Pakistan.</p>
            <p className="m-0">We aim to:</p>
            <ol className="list-decimal ps-5 m-0 space-y-1">
              <li>Avoid unnecessary tracking of students.</li>
              <li>Use essential technologies only where needed for website functionality.</li>
              <li>Limit unnecessary collection of personal information.</li>
              <li>Protect authentication and account-related information.</li>
              <li>Avoid exposing private student records through cookies or browser storage.</li>
              <li>Provide appropriate information about optional tracking technologies.</li>
              <li>Take additional care where users are under 18 years of age.</li>
            </ol>
            <p className="m-0">We do not intentionally use cookies to collect students&apos; passwords in readable form.</p>
            <p className="m-0">
              Students should never share authentication tokens, passwords or verification codes with another person.
            </p>
            <p className="m-0">
              Parents and guardians are encouraged to review the{' '}
              <a
                href={assetUrl('pages/policy.html')}
                className="text-[var(--co)] font-bold underline"
              >
                Privacy Policy
              </a>{' '}
              when a child uses the platform.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">7. Managing Cookie Preferences</h2>
            <p className="m-0">You can manage cookies and similar technologies through your browser settings.</p>
            <p className="m-0">Most modern browsers allow users to:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>View stored cookies.</li>
              <li>Delete existing cookies.</li>
              <li>Block third-party cookies.</li>
              <li>Block all cookies.</li>
              <li>Restrict cookies for specific websites.</li>
              <li>Clear website storage when closing the browser.</li>
            </ul>
            <p className="m-0">
              Please note that blocking essential cookies or browser storage may affect certain BrainBuzz Pakistan
              features, including login sessions and account functionality.
            </p>
            <p className="m-0">
              Where a cookie-preference or consent-management facility is provided on our website, you may use it to
              change your optional cookie preferences.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">8. How to Disable or Delete Cookies</h2>
            <p className="m-0">You can manage cookies through the settings of your browser.</p>
            <p className="m-0">Common browser instructions are available through these official support pages:</p>
            <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5">
              <div>
                <strong className="text-[var(--ink)]">Google Chrome:</strong>{' '}
                <a
                  href="https://support.google.com/chrome/answer/95647"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--co)] font-bold underline break-all"
                >
                  https://support.google.com/chrome/answer/95647
                </a>
              </div>
              <div>
                <strong className="text-[var(--ink)]">Mozilla Firefox:</strong>{' '}
                <a
                  href="https://support.mozilla.org/en-US/kb/clear-cookies-and-site-data-firefox"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--co)] font-bold underline break-all"
                >
                  https://support.mozilla.org/en-US/kb/clear-cookies-and-site-data-firefox
                </a>
              </div>
              <div>
                <strong className="text-[var(--ink)]">Microsoft Edge:</strong>{' '}
                <a
                  href="https://support.microsoft.com/microsoft-edge"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--co)] font-bold underline break-all"
                >
                  https://support.microsoft.com/microsoft-edge
                </a>
              </div>
              <div>
                <strong className="text-[var(--ink)]">Apple Safari:</strong>{' '}
                <a
                  href="https://support.apple.com/guide/safari/manage-cookies-and-website-data-sfri11471/mac"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--co)] font-bold underline break-all"
                >
                  https://support.apple.com/guide/safari/manage-cookies-and-website-data-sfri11471/mac
                </a>
              </div>
            </div>
            <p className="m-0">The exact steps may differ depending on your browser and device.</p>
            <p className="m-0">
              Deleting cookies may sign you out of BrainBuzz Pakistan and reset some saved preferences.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              9. Local Storage and Similar Technologies
            </h2>
            <p className="m-0">Some website features may use browser storage technologies other than cookies.</p>
            <p className="m-0">These may include:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Local Storage.</li>
              <li>Session Storage.</li>
              <li>Authentication-related storage.</li>
              <li>Other browser-based application storage.</li>
            </ul>
            <p className="m-0">
              Such technologies may help remember settings, maintain application state or support login functionality.
            </p>
            <p className="m-0">
              The use of these technologies is subject to the same privacy and security principles described in this
              policy.
            </p>
            <p className="m-0">Clearing browser storage may remove saved preferences or sign you out of the website.</p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">10. Cookie Retention</h2>
            <p className="m-0">Cookie retention depends on the type of cookie and the service that creates it.</p>
            <p className="m-0">Session cookies generally expire when a browser session ends.</p>
            <p className="m-0">Persistent cookies may remain for a defined period according to their configuration.</p>
            <p className="m-0">
              Third-party cookies and similar technologies may have separate retention periods established by their
              providers.
            </p>
            <p className="m-0">
              We aim to avoid retaining optional tracking information longer than reasonably necessary for its intended
              purpose.
            </p>
            <p className="m-0">
              For further details about personal-information retention, please refer to our{' '}
              <a
                href={assetUrl('pages/policy.html')}
                className="text-[var(--co)] font-bold underline"
              >
                Privacy Policy
              </a>
              .
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">11. Data Security</h2>
            <p className="m-0">
              Orion Fx takes reasonable technical and organizational measures to protect BrainBuzz Pakistan and the
              information processed through its services.
            </p>
            <p className="m-0">Security measures may include:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Secure website connections where properly configured.</li>
              <li>Authentication controls.</li>
              <li>Access restrictions.</li>
              <li>Database security rules.</li>
              <li>Protection against unauthorized account access.</li>
              <li>Appropriate management of technical integrations.</li>
              <li>Monitoring and investigation of security concerns where available.</li>
            </ul>
            <p className="m-0">
              However, no website, browser storage system or internet transmission method can be guaranteed to be
              completely secure.
            </p>
            <p className="m-0">
              Users should maintain secure passwords and avoid accessing their accounts through untrusted devices.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              12. Cookies and International Data Processing
            </h2>
            <p className="m-0">
              Some third-party providers may process technical or personal information outside Pakistan.
            </p>
            <p className="m-0">
              Their processing locations, storage arrangements and privacy practices may be governed by their own
              policies and contractual terms.
            </p>
            <p className="m-0">
              Where applicable, such processing will be addressed in accordance with our Privacy Policy and relevant
              legal requirements.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">13. Your Privacy Rights</h2>
            <p className="m-0">
              Depending on applicable law and the circumstances of processing, users may have rights concerning their
              personal information.
            </p>
            <p className="m-0">These may include:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Requesting information about personal data processing.</li>
              <li>Requesting correction of inaccurate information.</li>
              <li>Requesting deletion where applicable.</li>
              <li>Raising concerns about unnecessary tracking.</li>
              <li>Changing optional cookie preferences where a preference facility is available.</li>
              <li>Requesting assistance with privacy-related matters.</li>
            </ul>
            <p className="m-0">
              For information about how to submit privacy requests, please refer to the{' '}
              <a
                href={assetUrl('pages/policy.html')}
                className="text-[var(--co)] font-bold underline"
              >
                BrainBuzz Pakistan Privacy Policy
              </a>{' '}
              or use the{' '}
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              >
                official support facility
              </button>
              .
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">14. Changes to This Cookies Policy</h2>
            <p className="m-0">Orion Fx may update this Cookies Policy when necessary to reflect:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Changes in website technology.</li>
              <li>New platform features.</li>
              <li>Changes to Firebase or other integrations.</li>
              <li>Introduction of analytics or advertising technologies.</li>
              <li>Improvements to privacy and security practices.</li>
              <li>Changes in applicable legal requirements.</li>
            </ul>
            <p className="m-0">The latest version will be published on this page with an updated revision date.</p>
            <p className="m-0">
              Where significant changes affect cookie preferences or the use of optional tracking technologies, we will
              take reasonable steps to provide appropriate notice.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">15. Contact and Support</h2>
            <p className="m-0">
              If you have questions about cookies, browser storage, tracking technologies or student privacy, please
              contact us through the{' '}
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              >
                official BrainBuzz Pakistan contact or support facility
              </button>
              .
            </p>
            <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1">
              <div>
                <strong className="text-[var(--ink)]">Platform:</strong> BrainBuzz Pakistan
              </div>
              <div>
                <strong className="text-[var(--ink)]">Developer and Operator:</strong> Orion Fx
              </div>
              <div>
                <strong className="text-[var(--ink)]">Website:</strong>{' '}
                <a
                  href="https://orionfxservis.github.io/BrainBuzzPakistan/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--co)] font-bold underline break-all"
                >
                  https://orionfxservis.github.io/BrainBuzzPakistan/
                </a>
              </div>
              <div>
                <strong className="text-[var(--ink)]">GitHub Repository:</strong>{' '}
                <a
                  href="https://github.com/orionfxservis/BrainBuzzPakistan"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--co)] font-bold underline break-all"
                >
                  https://github.com/orionfxservis/BrainBuzzPakistan
                </a>
              </div>
            </div>
            <p className="m-0">
              Please do not send passwords, authentication tokens or verification codes through support channels.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">16. Final Statement</h2>
            <p className="m-0">
              BrainBuzz Pakistan believes that educational technology should be useful, secure and respectful of student
              privacy.
            </p>
            <p className="m-0">
              We aim to use cookies and similar technologies responsibly, support essential website functionality and
              avoid unnecessary tracking.
            </p>
            <p className="m-0">
              Our goal is to provide students with a reliable learning environment while respecting their privacy and
              the rights of their parents and guardians.
            </p>
          </div>

          <hr className="border-0 border-t border-[var(--ln)] my-2" />

          <div className="p-5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-2">
            <p className="m-0 font-bold text-[var(--ink)]">
              BrainBuzz Pakistan – Learn Smart. Practice More. Achieve Higher.
            </p>
            <p className="m-0">
              Designed and Developed by <strong className="text-[var(--ink)]">Orion Fx</strong>.
            </p>
          </div>

          <div className="pt-1 flex flex-wrap gap-3">
            <a href={assetUrl('pages/policy.html')} className="bb-btn gh sm no-underline">
              {t('Read Privacy Policy', 'پرائیویسی پالیسی پڑھیں')}
            </a>
            <button type="button" onClick={() => onNavigate('terms')} className="bb-btn gh sm">
              {t('Read Terms of Service', 'شرائطِ خدمت پڑھیں')}
            </button>
            <button type="button" onClick={() => onNavigate('contact')} className="bb-btn gh sm">
              {t('Contact Support', 'سپورٹ سے رابطہ کریں')}
            </button>
          </div>
        </article>
      </div>
    </section>
  );
};

export const DeleteAccountPage: React.FC<LegalPageProps> = ({ onNavigate }) => {
  const { user, profile, deleteMyAccount } = useAuth();
  const { t } = useLanguage();
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [deleted, setDeleted] = useState(false);

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (confirmText.trim().toUpperCase() !== 'DELETE') {
      setErrorMsg(
        t(
          'Please type DELETE in the confirmation box to proceed.',
          'آگے بڑھنے کے لیے تصدیقی خانے میں DELETE لکھیں۔'
        )
      );
      return;
    }
    setErrorMsg('');
    setDeleting(true);
    try {
      await deleteMyAccount();
      setDeleted(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : t(
              'Unable to delete account automatically. Please sign in again and retry.',
              'اکاؤنٹ خودکار طور پر حذف نہیں ہو سکا۔ براہ کرم دوبارہ سائن ان کر کے کوشش کریں۔'
            )
      );
    } finally {
      setDeleting(false);
    }
  };

  if (deleted) {
    return (
      <section className="w-full px-4 sm:px-6 lg:px-10 py-12">
        <div className="bb-panel a max-w-[540px] mx-auto text-center space-y-4">
          <div className="text-4xl">✓</div>
          <h1 className="text-2xl font-extrabold">{t('Account Deleted', 'اکاؤنٹ حذف کر دیا گیا')}</h1>
          <p className="text-sm text-[var(--mut)]">
            {t(
              'Your BrainBuzzPakistan profile, saved bookmarks, quiz attempt records, and authentication account have been permanently removed.',
              'آپ کا BrainBuzzPakistan پروفائل، بُک مارکس، کوئز ریکارڈ اور لاگ ان اکاؤنٹ مستقل طور پر حذف کر دیا گیا ہے۔'
            )}
          </p>
          <button type="button" onClick={() => onNavigate('home')} className="bb-btn sm">
            {t('Return to Home', 'ہوم پیج پر واپس جائیں')}
          </button>
        </div>
      </section>
    );
  }

  if (!user || !profile) {
    return (
      <section className="w-full px-4 sm:px-6 lg:px-10 py-12">
        <div className="bb-panel a max-w-[540px] mx-auto text-center space-y-4">
          <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
          <h1 className="text-2xl font-extrabold">{t('Delete My Account', 'میرا اکاؤنٹ حذف کریں')}</h1>
          <p className="text-sm text-[var(--mut)]">
            {t(
              'Please sign in to the BrainBuzzPakistan account you want to permanently delete.',
              'براہ کرم اس BrainBuzzPakistan اکاؤنٹ میں سائن ان کریں جسے آپ مستقل طور پر حذف کرنا چاہتے ہیں۔'
            )}
          </p>
          <button type="button" onClick={() => onNavigate('login')} className="bb-btn sm">
            {t('Sign In to Continue →', 'آگے بڑھنے کے لیے سائن ان کریں')}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-10 text-start">
      <div className="bb-panel a max-w-[620px] mx-auto space-y-5">
        <div className="flex items-center gap-2.5 text-rose-500">
          <AlertTriangle className="w-6 h-6" />
          <span className="text-xs font-extrabold uppercase tracking-wider">
            {t('Permanent Action', 'مستقل اقدام')}
          </span>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold m-0">
            {t('Delete My Account', 'میرا اکاؤنٹ حذف کریں')}
          </h1>
          <p className="text-sm text-[var(--mut)] mt-1.5">
            {t('Signed in as', 'سائن ان ای میل:')}{' '}
            <strong dir="ltr" className="text-[var(--ink)]">
              {profile.email}
            </strong>
          </p>
        </div>

        <div className="p-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 text-xs sm:text-sm text-[var(--mut)] space-y-1.5">
          <p className="font-bold text-rose-500 m-0">
            {t(
              'This action cannot be undone and will permanently delete:',
              'یہ عمل واپس نہیں ہو سکے گا اور درج ذیل ڈیٹا مستقل طور پر حذف ہو جائے گا:'
            )}
          </p>
          <ul className="list-disc ps-5 m-0 space-y-1">
            <li>
              {t(
                'Your BrainBuzzPakistan profile, streaks & parent notification settings',
                'آپ کا پروفائل، اسٹرک اور والدین کے نوٹیفکیشن کی سیٹنگز'
              )}
            </li>
            <li>
              {t(
                'All saved MCQ bookmarks, quiz attempts & dashboard performance history',
                'تمام محفوظ بُک مارکس، کوئز نتائج اور ڈیش بورڈ ریکارڈ'
              )}
            </li>
            <li>
              {t(
                'Your BrainBuzzPakistan sign-in account access',
                'آپ کی BrainBuzzPakistan اکاؤنٹ تک رسائی'
              )}
            </li>
          </ul>
        </div>

        <form onSubmit={handleDelete} className="space-y-4">
          <div>
            <label htmlFor="delete-confirm" className="block text-xs font-bold mb-1.5">
              {t('Type DELETE to confirm permanent removal', 'مستقل حذف کی تصدیق کے لیے DELETE لکھیں')}
            </label>
            <input
              id="delete-confirm"
              type="text"
              dir="ltr"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="DELETE"
              className="bb-input text-sm"
            />
          </div>

          {errorMsg && <p className="text-xs font-bold text-rose-500">{errorMsg}</p>}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={deleting || confirmText.trim().toUpperCase() !== 'DELETE'}
              className="bb-btn sm"
              style={{ background: '#e11d48', boxShadow: '0 10px 24px -10px #e11d48' }}
            >
              <Trash2 className="w-4 h-4" />
              <span>
                {deleting
                  ? t('Deleting Account...', 'اکاؤنٹ حذف ہو رہا ہے...')
                  : t('Permanently Delete My Account', 'میرا اکاؤنٹ مستقل حذف کریں')}
              </span>
            </button>
            <button type="button" onClick={() => onNavigate('profile')} className="bb-btn gh sm">
              {t('Cancel', 'منسوخ کریں')}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};
