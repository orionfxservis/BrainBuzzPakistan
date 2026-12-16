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
            'Effective Date: 16 December 2026 · Last Updated: 16 December 2026 · Developer and Platform Operator: Orion Fx',
            'موثر تاریخ: 16 دسمبر 2026 · آخری اپڈیٹ: 16 دسمبر 2026 · ڈیزائن و تیاری: Orion Fx'
          )}
        />

        <div className="bb-panel a grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs sm:text-sm text-[var(--mut)]">
          <div>
            <strong className="text-[var(--ink)]">{t('Effective Date:', 'موثر تاریخ:')}</strong>{' '}
            {t('16 December 2026', '16 دسمبر 2026')}
          </div>
          <div>
            <strong className="text-[var(--ink)]">{t('Last Updated:', 'آخری اپڈیٹ:')}</strong>{' '}
            {t('16 December 2026', '16 دسمبر 2026')}
          </div>
          <div>
            <strong className="text-[var(--ink)]">{t('Primary Operating Market:', 'بنیادی مارکیٹ:')}</strong> Pakistan
          </div>
          <div className="sm:col-span-2">
            <strong className="text-[var(--ink)]">{t('Website:', 'ویب سائٹ:')}</strong>{' '}
            <a
              href="https://brainbuzzpakistan.site.je/"
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="text-[var(--co)] font-bold underline break-all"
            >
              https://brainbuzzpakistan.site.je/
            </a>
          </div>
          <div>
            <strong className="text-[var(--ink)]">{t('Developer & Operator:', 'ڈویلپر و منتظم:')}</strong> Orion Fx
          </div>
          <div>
            <strong className="text-[var(--ink)]">{t('Available Languages:', 'دستیاب زبانیں:')}</strong> English and Urdu
          </div>
        </div>

        <article dir="ltr" className="bb-panel a space-y-7 text-sm text-[var(--mut)] leading-relaxed text-left">
          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">1. Introduction</h2>
            <p className="m-0">
              Welcome to <strong className="text-[var(--ink)]">BrainBuzz Pakistan</strong>, an online educational and
              examination preparation platform designed to help students across Pakistan practise multiple-choice questions
              (MCQs), strengthen academic knowledge, prepare for examinations and improve their learning performance.
            </p>
            <p className="m-0">BrainBuzz Pakistan provides educational facilities and resources, which may include:</p>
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
              <li>Student accounts, dashboards and academic progress tracking.</li>
              <li>Teacher and administrator content management facilities.</li>
            </ul>
            <p className="m-0">
              This Privacy Policy explains how BrainBuzz Pakistan collects, uses, stores, protects, shares and manages
              personal information when visitors, students, teachers and other authorized users access or use our website.
            </p>
            <p className="m-0">
              We aim to provide a transparent, responsible and trustworthy educational environment while respecting the
              privacy of students, parents, teachers and other users.
            </p>
            <p className="m-0 font-bold text-[var(--ink)]">
              Our commitment: Your privacy matters. Your academic information deserves protection.
            </p>
            <p className="m-0">
              By accessing or using BrainBuzz Pakistan, you acknowledge that you have had an opportunity to read this
              Privacy Policy. Where consent or another legal basis is required for a particular activity, we will take
              appropriate steps before processing the relevant information.
            </p>
            <p className="m-0">
              If you do not agree with this Privacy Policy, please discontinue using the relevant services.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">2. Who We Are</h2>
            <p className="m-0">
              BrainBuzz Pakistan is an independent online educational platform designed and developed by{' '}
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
                    ['Official Website', 'https://brainbuzzpakistan.site.je/'],
                    ['Developer and Operator', 'Orion Fx'],
                    ['Platform Category', 'Online Education and Examination Preparation'],
                    ['Primary Audience', 'Students, teachers and examination candidates'],
                    ['Primary Market', 'Pakistan'],
                    ['Languages', 'English and Urdu'],
                    ['Authentication and Cloud Services', 'Firebase and relevant Google services'],
                    ['Website Hosting', 'Website hosting and infrastructure providers used for the domain'],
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
              In this Privacy Policy, the terms <strong className="text-[var(--ink)]">&ldquo;BrainBuzz Pakistan&rdquo;, &ldquo;BrainBuzz&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo; and &ldquo;us&rdquo;</strong>{' '}
              refer to the platform and its operator, Orion Fx.
            </p>
            <p className="m-0">
              The terms <strong className="text-[var(--ink)]">&ldquo;you&rdquo;, &ldquo;your&rdquo;, &ldquo;user&rdquo;, &ldquo;student&rdquo; or &ldquo;visitor&rdquo;</strong>{' '}
              refer to anyone accessing, registering for or using our website and services.
            </p>
            <p className="m-0">
              Orion Fx is responsible for the platform&apos;s privacy practices described in this policy, subject to the
              independent responsibilities of third-party service providers.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">3. Personal Information We Collect</h2>
            <p className="m-0">
              We aim to collect information that is reasonably necessary to provide, maintain, improve and protect
              BrainBuzz Pakistan.
            </p>
            <p className="m-0">
              The information processed depends on the features you use, the information you voluntarily provide and the
              services enabled on the platform.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">3.1 Account and Registration Information</h3>
            <p className="m-0">When you register, sign in or maintain an account, we may process:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Display name or student name.</li>
              <li>Email address.</li>
              <li>Account authentication identifier.</li>
              <li>Information made available through Google Sign-In, where used.</li>
              <li>Profile details.</li>
              <li>Account role, such as Student, Teacher or Administrator.</li>
              <li>Account creation and login-related information.</li>
              <li>Account preferences and settings.</li>
            </ul>
            <p className="m-0">
              We do not ask users to disclose their Google account password to BrainBuzz Pakistan. Authentication is
              handled through the relevant authentication provider.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">
              3.2 Academic and Educational Information
            </h3>
            <p className="m-0">To provide relevant examination preparation and learning facilities, we may process:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Examination board.</li>
              <li>Class or grade.</li>
              <li>Academic group.</li>
              <li>Selected subjects and chapters.</li>
              <li>Preferred language.</li>
              <li>Quiz attempts and answers.</li>
              <li>Correct and incorrect responses.</li>
              <li>Marks, percentages and scores.</li>
              <li>Practice history.</li>
              <li>Mock examination performance.</li>
              <li>Saved MCQs and bookmarks.</li>
              <li>Daily challenge activity.</li>
              <li>Study progress, achievements and learning statistics.</li>
            </ul>
            <p className="m-0">
              This information helps us display relevant educational material, maintain learning history and provide
              academic performance summaries.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">3.3 Parent or Guardian Information</h3>
            <p className="m-0">
              Where parent or guardian contact and notification facilities are provided and used, we may process:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Parent or guardian name.</li>
              <li>Parent or guardian email address.</li>
              <li>Contact details voluntarily provided.</li>
              <li>Relevant notification preferences.</li>
            </ul>
            <p className="m-0">
              Such information is used for the specific account, safety or academic notification purpose for which it was
              provided.
            </p>
            <p className="m-0">
              Users must not submit another person&apos;s contact details without appropriate permission or authority.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">
              3.4 Teacher and Administrator Information
            </h3>
            <p className="m-0">For authorized teachers and administrators, we may process:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Name and email address.</li>
              <li>Account role and access permissions.</li>
              <li>Assigned examination boards.</li>
              <li>Assigned classes or academic groups.</li>
              <li>Educational content management activity.</li>
              <li>Assessment and grading activity.</li>
              <li>Administrative access records.</li>
            </ul>
            <p className="m-0">
              This information supports the management of educational content and the protection of restricted platform
              facilities.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">
              3.5 Technical and Website Usage Information
            </h3>
            <p className="m-0">
              When you visit the website, our hosting provider, infrastructure services, authentication provider or other
              relevant service providers may process technical information.
            </p>
            <p className="m-0">Depending on the services and configurations used, this may include:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>IP address.</li>
              <li>Browser type and version.</li>
              <li>Device and operating system information.</li>
              <li>Date and time of access.</li>
              <li>Requested pages and resources.</li>
              <li>Approximate location inferred from technical information.</li>
              <li>Website access and request logs.</li>
              <li>Error and diagnostic information.</li>
              <li>Security-related activity.</li>
              <li>Basic website performance information.</li>
            </ul>
            <p className="m-0">
              We use relevant technical information to maintain website functionality, troubleshoot errors, identify
              suspicious activity and protect our services.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">3.6 Messages and Support Information</h3>
            <p className="m-0">
              When you contact us through our website or an available support channel, we may process:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Your name.</li>
              <li>Email address or contact details.</li>
              <li>Message content.</li>
              <li>Inquiry subject or category.</li>
              <li>Information you voluntarily provide.</li>
              <li>Relevant communication history.</li>
            </ul>
            <p className="m-0">
              Please do not send passwords, authentication codes, financial account credentials or unnecessary sensitive
              information through ordinary support messages.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">
              3.7 Information We Do Not Intentionally Request
            </h3>
            <p className="m-0">
              BrainBuzz Pakistan does not intentionally require students to provide sensitive personal information
              unrelated to educational services.
            </p>
            <p className="m-0">
              Please do not submit identity documents, financial credentials, medical records, private family information or
              other sensitive details unless a specific legitimate facility requires them and the purpose has been clearly
              explained.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">4. How We Use Your Information</h2>
            <p className="m-0">
              We use personal information for educational, administrative, operational and security purposes.
            </p>
            <p className="m-0">These purposes may include:</p>
            <ol className="list-decimal ps-5 m-0 space-y-1">
              <li>Creating and maintaining user accounts.</li>
              <li>Authenticating users and managing account access.</li>
              <li>Providing appropriate educational content.</li>
              <li>Displaying board-wise, class-wise and subject-wise learning resources.</li>
              <li>Recording quiz attempts and calculating results.</li>
              <li>Maintaining academic progress and performance summaries.</li>
              <li>Saving bookmarks and learning preferences.</li>
              <li>Supporting daily challenges, achievements and leaderboard facilities.</li>
              <li>Providing authorized teacher and administrator functions.</li>
              <li>Sending requested or enabled parent and guardian notifications.</li>
              <li>Responding to questions and support requests.</li>
              <li>Maintaining website reliability and performance.</li>
              <li>Identifying technical errors and troubleshooting problems.</li>
              <li>Detecting suspicious activity, fraud and unauthorized access.</li>
              <li>Protecting students, teachers, users and platform systems.</li>
              <li>Improving educational content and the relevance of learning facilities.</li>
              <li>Meeting applicable legal obligations and addressing legitimate disputes.</li>
            </ol>
            <p className="m-0">
              We aim to use personal information only for purposes that are reasonably connected with the services or
              otherwise appropriately explained to users.
            </p>
            <p className="m-0">
              Where a new feature requires an additional use of personal information, we will update relevant privacy
              information and seek consent where required.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              5. Student Privacy and Protection of Minors
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan is designed for school, college and competitive examination students. Some users may be
              under 18 years of age.
            </p>
            <p className="m-0">
              We recognize that children and teenagers require particular care when using online educational services.
            </p>
            <p className="m-0">Our privacy approach includes the following principles:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Collect only information reasonably required for the relevant educational facility.</li>
              <li>Avoid unnecessary requests for sensitive personal information.</li>
              <li>Encourage students to protect passwords and authentication credentials.</li>
              <li>Discourage students from publishing private contact information.</li>
              <li>Restrict access to private student records according to authorized permissions.</li>
              <li>Avoid using student academic information for unrelated commercial advertising.</li>
              <li>
                Do not sell or rent student personal information or private academic records for independent marketing
                purposes.
              </li>
              <li>Provide a contact channel for appropriate parent or guardian privacy concerns.</li>
            </ul>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">Parents and Legal Guardians</h3>
            <p className="m-0">
              Where a student is under 18, we encourage a parent or legal guardian to review this Privacy Policy and
              assist with registration and account use where appropriate.
            </p>
            <p className="m-0">
              Parents and legal guardians may contact us to raise concerns about a child&apos;s account, personal
              information, account access or privacy.
            </p>
            <p className="m-0">
              We may request reasonable information to verify a parent&apos;s or guardian&apos;s authority before providing
              account information or making changes.
            </p>
            <p className="m-0">
              We do not intend to knowingly collect information from children for purposes unrelated to providing
              educational services.
            </p>
            <p className="m-0">
              If you believe a child has provided personal information inappropriately, please contact us so that we can
              review the concern and take appropriate action.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              6. Student Academic Records and Confidentiality
            </h2>
            <p className="m-0">
              Student academic information should be handled responsibly and with appropriate access restrictions.
            </p>
            <p className="m-0">Depending on the facilities used, BrainBuzz Pakistan may maintain:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>MCQ practice attempts.</li>
              <li>Quiz answers and results.</li>
              <li>Mock examination scores.</li>
              <li>Correct and incorrect responses.</li>
              <li>Subject-wise performance.</li>
              <li>Completed assessments.</li>
              <li>Study progress.</li>
              <li>Bookmarked questions.</li>
              <li>Daily challenge activity.</li>
              <li>Learning achievements and statistics.</li>
            </ul>
            <p className="m-0">
              We use these records to provide learning history, practice facilities and academic performance summaries.
            </p>
            <p className="m-0">
              Students retain their rights in their personal information and their own original material, subject to
              applicable law and the platform&apos;s legitimate operational requirements.
            </p>
            <p className="m-0">
              We do not claim ownership of a student&apos;s personal identity or private academic records merely because
              those records are maintained by the platform.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">Public Leaderboards</h3>
            <p className="m-0">
              Where leaderboard or achievement facilities are enabled, limited information may be visible to other users.
              This may include:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Display name.</li>
              <li>Points or scores.</li>
              <li>Ranking.</li>
              <li>Achievement statistics.</li>
            </ul>
            <p className="m-0">
              We encourage students to choose an appropriate display name rather than publish their full legal name or
              other identifying information.
            </p>
            <p className="m-0">
              Private email addresses, passwords, parent contact details and private account information should not be
              publicly displayed.
            </p>
            <p className="m-0">
              We aim to restrict public displays to information necessary for the relevant feature.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              7. Cookies, Local Storage and Website Preferences
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan may use cookies, browser storage and similar technologies to support essential website
              functionality.
            </p>
            <p className="m-0">
              Depending on the website configuration and features enabled, these technologies may be used to:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Maintain authentication-related sessions.</li>
              <li>Remember language preferences.</li>
              <li>Remember theme preferences.</li>
              <li>Maintain interface and navigation settings.</li>
              <li>Support essential website functionality.</li>
              <li>Improve website usability and reliability.</li>
            </ul>
            <p className="m-0">
              Third-party providers may use their own technologies when their services are integrated into the website.
            </p>
            <p className="m-0">
              You can manage cookies and browser storage through your browser settings. However, disabling essential
              storage or authentication technologies may affect login, preferences or other website functions.
            </p>
            <p className="m-0">
              We do not represent that advertising cookies, behavioral advertising trackers or analytics technologies are
              active unless those services have actually been enabled.
            </p>
            <p className="m-0">
              If optional analytics or advertising services are introduced, we will review the applicable privacy
              disclosures and provide appropriate information about their use.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              8. Firebase, Google and Other Third-Party Services
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan uses third-party technology providers to support website functionality, authentication,
              cloud services and other operational requirements.
            </p>
            <p className="m-0">The providers involved depend on the features and integrations actually enabled.</p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">8.1 Firebase Authentication</h3>
            <p className="m-0">
              Firebase Authentication supports user registration and sign-in, including Google authentication where
              enabled.
            </p>
            <p className="m-0">
              Relevant account and authentication information may be processed by Google to provide authentication and
              account management services.
            </p>
            <p className="m-0">
              Firebase Privacy Information:{' '}
              <a
                href="https://firebase.google.com/support/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--co)] font-bold underline break-all"
              >
                https://firebase.google.com/support/privacy
              </a>
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">8.2 Google Sign-In and Google Services</h3>
            <p className="m-0">
              Where Google Sign-In is used, Google may process information necessary to authenticate a user and provide
              the relevant service.
            </p>
            <p className="m-0">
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

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">8.3 Cloud Firestore and Firebase Storage</h3>
            <p className="m-0">
              Cloud Firestore and Firebase Storage support the storage and retrieval of application data and uploaded
              educational resources, according to the features enabled.
            </p>
            <p className="m-0">
              Access to stored information is subject to the applicable application configuration and security controls.
            </p>
            <p className="m-0">
              Firebase Privacy Information:{' '}
              <a
                href="https://firebase.google.com/support/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--co)] font-bold underline break-all"
              >
                https://firebase.google.com/support/privacy
              </a>
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">8.4 Website Hosting and Infrastructure</h3>
            <p className="m-0">
              The BrainBuzz Pakistan website operates through its configured hosting and infrastructure services.
            </p>
            <p className="m-0">
              The relevant hosting provider may process technical information such as IP addresses, request information,
              browser information, access logs and security-related records as part of website delivery and protection.
            </p>
            <p className="m-0">
              The hosting provider&apos;s own privacy policies and service terms govern its independent processing
              activities.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">8.5 Email, Analytics and Other Integrations</h3>
            <p className="m-0">
              If email delivery, analytics, payment processing, AI-powered educational facilities or other external
              integrations are enabled, relevant information may be processed by the respective provider where necessary
              to provide that feature.
            </p>
            <p className="m-0">
              We aim to disclose material integrations and relevant information practices when they become part of the
              operating platform.
            </p>
            <p className="m-0">
              The presence of a software package or development dependency does not, by itself, mean that the
              corresponding external service is active or collecting user information.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">8.6 Independent Third-Party Responsibilities</h3>
            <p className="m-0">
              Third-party providers may process information under their own privacy policies, service terms and legal
              obligations.
            </p>
            <p className="m-0">
              BrainBuzz Pakistan does not control every aspect of their independent processing activities.
            </p>
            <p className="m-0">We encourage users to review the privacy information of relevant third-party services.</p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              9. Data Storage, Security and Access Control
            </h2>
            <p className="m-0">
              We take reasonable technical and organizational measures to protect personal information against unauthorized
              access, misuse, alteration, disclosure and loss.
            </p>
            <p className="m-0">Depending on the deployed configuration, security measures may include:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Firebase Authentication for account access.</li>
              <li>Database security rules and access restrictions.</li>
              <li>Role-based access permissions.</li>
              <li>Restricted administrator and teacher privileges.</li>
              <li>HTTPS website access where supported by the hosting environment.</li>
              <li>Controlled access to educational resources and uploaded content.</li>
              <li>Protection of administrative functions.</li>
              <li>Appropriate management of application credentials and configuration.</li>
              <li>Review of suspicious activity and unauthorized access.</li>
              <li>Periodic review and improvement of application security.</li>
            </ul>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">Access to Student Information</h3>
            <p className="m-0">
              Student information should be accessible only to the student, authorized systems and personnel who require
              access for legitimate platform operations.
            </p>
            <p className="m-0">
              Teachers should access only the educational management facilities and information permitted by their assigned
              responsibilities.
            </p>
            <p className="m-0">Administrator access should be limited to authorized personnel.</p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">Security Limitations</h3>
            <p className="m-0">
              No website, cloud platform, internet connection or electronic storage system can be guaranteed to be
              completely secure.
            </p>
            <p className="m-0">
              Although we take reasonable precautions, we cannot guarantee that unauthorized access, cyberattacks,
              technical failures or other security incidents will never occur.
            </p>
            <p className="m-0">
              If an incident affects personal information, we will assess the situation and take appropriate steps in
              accordance with applicable legal obligations and operational requirements.
            </p>
            <p className="m-0">Users should also protect their passwords, devices and account credentials.</p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">10. Data Sharing and Disclosure</h2>
            <p className="m-0">
              BrainBuzz Pakistan respects the confidentiality of personal information and private academic records.
            </p>
            <p className="m-0">
              <strong className="text-[var(--ink)]">
                We do not sell, rent or trade student personal information or private academic records to third parties
                for their independent marketing purposes.
              </strong>
            </p>
            <p className="m-0">
              Information may be processed or shared in the following circumstances where reasonably necessary:
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">10.1 Technology and Service Providers</h3>
            <p className="m-0">
              Relevant information may be processed by service providers supporting authentication, website hosting,
              cloud storage, email delivery, security and other operational facilities.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">10.2 Authorized Platform Personnel</h3>
            <p className="m-0">
              Authorized teachers and administrators may access limited information required for their assigned
              educational or administrative responsibilities.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">10.3 Parent or Guardian Notifications</h3>
            <p className="m-0">
              Where parent or guardian notification facilities are enabled and requested, relevant academic or account
              information may be communicated to the parent or guardian contact provided for that purpose.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">10.4 Legal Requirements</h3>
            <p className="m-0">
              We may disclose relevant information where required by applicable law, a valid legal process or a lawful
              request from an authorized government or regulatory authority.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">10.5 Security and Platform Protection</h3>
            <p className="m-0">We may investigate or disclose relevant information where reasonably necessary to:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Protect students and other users.</li>
              <li>Investigate suspected fraud or abuse.</li>
              <li>Prevent unauthorized access.</li>
              <li>Enforce our Terms of Service.</li>
              <li>Protect platform systems and intellectual property.</li>
              <li>Address credible security or safety concerns.</li>
              <li>Establish, exercise or defend legal claims.</li>
            </ul>
            <p className="m-0">We aim to limit disclosures to information relevant to the specific purpose.</p>
            <p className="m-0">
              We do not authorize service providers to use student personal information for their own independent
              marketing simply because they provide services to the platform.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">11. Data Retention and Account Deletion</h2>
            <p className="m-0">
              We retain personal information only for as long as reasonably necessary for the purposes described in this
              Privacy Policy, subject to applicable legal, security and legitimate operational requirements.
            </p>
            <p className="m-0">Retention may vary according to the type of information and the reason it was collected.</p>
            <p className="m-0">Examples include:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Account information while an account remains active.</li>
              <li>Academic records while needed to provide learning history and assessment facilities.</li>
              <li>Support messages while necessary to address inquiries and maintain relevant records.</li>
              <li>Security logs for an appropriate operational or security period.</li>
              <li>Administrative records where needed for accountability and platform protection.</li>
            </ul>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">Account Deletion</h3>
            <p className="m-0">
              Users may request deletion of their BrainBuzz Pakistan account through the{' '}
              <button
                type="button"
                onClick={() => onNavigate('delete-account')}
                className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              >
                account deletion facility
              </button>{' '}
              (
              <a
                href="https://brainbuzzpakistan.site.je/delete-account/"
                className="text-[var(--co)] font-bold underline break-all"
              >
                https://brainbuzzpakistan.site.je/delete-account/
              </a>
              ).
            </p>
            <p className="m-0">Users may also contact us through the website&apos;s Contact section.</p>
            <p className="m-0">
              Subject to applicable retention requirements, account deletion may involve deleting or anonymizing
              eligible information, including:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Student profile information.</li>
              <li>Account-linked academic records.</li>
              <li>Bookmarks.</li>
              <li>Preferences.</li>
              <li>Other eligible account-linked information.</li>
            </ul>
            <p className="m-0">Some information may need to be retained for legitimate reasons, including:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Legal obligations.</li>
              <li>Security investigations.</li>
              <li>Fraud prevention.</li>
              <li>Dispute resolution.</li>
              <li>Protection of the platform and other users.</li>
              <li>Enforcement of applicable terms.</li>
            </ul>
            <p className="m-0">
              Deletion from active systems may not immediately remove every backup, archived copy or technical record.
            </p>
            <p className="m-0">
              Any retained information will be handled according to its applicable purpose and retention requirements.
            </p>
            <p className="m-0">
              Account deletion does not automatically delete information already processed by an independent third-party
              service under that provider&apos;s own policies.
            </p>
            <p className="m-0">
              Where an account deletion request is submitted, we may request reasonable verification to prevent
              unauthorized deletion.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">12. Your Privacy Choices and Requests</h2>
            <p className="m-0">
              Subject to applicable law, technical limitations and legitimate operational requirements, users may contact
              us to:
            </p>
            <ol className="list-decimal ps-5 m-0 space-y-1">
              <li>Request information about personal information associated with their account.</li>
              <li>Request correction of inaccurate profile information.</li>
              <li>Request deletion of eligible personal information.</li>
              <li>Ask how their information is used.</li>
              <li>Raise concerns about unauthorized access or disclosure.</li>
              <li>Request assistance with account access and privacy matters.</li>
              <li>Withdraw optional permissions or preferences where applicable.</li>
              <li>Ask questions about third-party services involved in platform operations.</li>
            </ol>
            <p className="m-0">
              Parents and legal guardians may also contact us regarding appropriate privacy concerns involving a
              minor&apos;s account.
            </p>
            <p className="m-0">
              We may request reasonable identity or authority verification before responding to requests involving
              personal information or account changes.
            </p>
            <p className="m-0">
              We will review requests and respond appropriately, taking into account the nature of the request,
              applicable requirements and technical feasibility.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              13. Responsible Use and Protection of the Platform
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan is provided for educational and legitimate examination preparation purposes.
            </p>
            <p className="m-0">Users must not:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Access another person&apos;s account without authorization.</li>
              <li>Misuse another user&apos;s personal information.</li>
              <li>Bypass authentication or access controls.</li>
              <li>Interfere with the website, database or infrastructure.</li>
              <li>Upload malicious files or harmful software.</li>
              <li>Use automated tools to overload or disrupt the platform.</li>
              <li>Extract educational content in bulk without authorization.</li>
              <li>Redistribute paid or restricted educational content without permission.</li>
              <li>Misrepresent themselves as an administrator, teacher or another user.</li>
              <li>Use the platform to harass, threaten, defraud or harm others.</li>
              <li>Manipulate quiz results, leaderboards or assessment records.</li>
              <li>Attempt to compromise the security of the platform.</li>
            </ul>
            <p className="m-0">
              We may restrict access, suspend accounts, remove unauthorized content or take other reasonable action when
              we identify violations or credible risks.
            </p>
            <p className="m-0">
              Where appropriate, we may investigate misuse and preserve relevant evidence for lawful purposes.
            </p>
            <p className="m-0">
              Further platform rules are explained in our{' '}
              <button
                type="button"
                onClick={() => onNavigate('terms')}
                className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              >
                Terms of Service
              </button>{' '}
              (
              <a
                href="https://brainbuzzpakistan.site.je/pages/terms-of-service.html"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--co)] font-bold underline break-all"
              >
                https://brainbuzzpakistan.site.je/pages/terms-of-service.html
              </a>
              ).
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              14. Intellectual Property and Educational Content
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan&apos;s original branding, platform design, website layout, software structure, original
              educational materials, question explanations and other original content are protected by applicable
              intellectual property laws.
            </p>
            <p className="m-0">
              The platform is designed and developed by <strong className="text-[var(--ink)]">Orion Fx</strong>.
            </p>
            <p className="m-0">
              Users may access educational content for personal learning and examination preparation, subject to the
              applicable terms.
            </p>
            <p className="m-0">Unless expressly permitted, users must not:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Copy or republish substantial portions of original platform content.</li>
              <li>Sell or commercially redistribute BrainBuzz Pakistan&apos;s original MCQ collections.</li>
              <li>Reproduce the website design or source code for unauthorized commercial use.</li>
              <li>Remove copyright or ownership notices.</li>
              <li>Reverse engineer or misuse protected platform components.</li>
              <li>Present BrainBuzz Pakistan&apos;s original content as their own work.</li>
            </ul>
            <p className="m-0">
              Third-party textbooks, examination materials, logos and other referenced content remain the property of
              their respective owners.
            </p>
            <p className="m-0">
              Nothing in this policy transfers ownership of Orion Fx&apos;s original platform intellectual property to
              users.
            </p>
            <p className="m-0">
              Students retain their rights in their own personal information and original material, subject to
              applicable law and the relevant platform terms.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              15. Educational Accuracy and Examination Disclaimer
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan provides educational practice resources to support learning and examination preparation.
            </p>
            <p className="m-0">We aim to maintain useful, relevant and accurate educational content. However:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>We do not guarantee that every practice question will appear in an actual examination.</li>
              <li>We do not guarantee examination results, admissions, employment or academic success.</li>
              <li>Practice questions and explanations may be updated or corrected.</li>
              <li>Examination formats, board syllabi and official requirements may change.</li>
              <li>
                Students should consult their respective examination boards and official academic institutions for
                authoritative information.
              </li>
            </ul>
            <p className="m-0">
              BrainBuzz Pakistan is an independent educational platform. It is not an official website of any examination
              board, university or government authority unless a formal affiliation is expressly stated.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">16. External Websites and Third-Party Links</h2>
            <p className="m-0">
              Our website may contain links to external educational institutions, examination boards, publishers,
              technology providers and other websites.
            </p>
            <p className="m-0">
              Examples may include Google, Firebase, GitHub, educational publishers and examination authorities.
            </p>
            <p className="m-0">When you visit an external website, that website&apos;s own privacy policy and terms apply.</p>
            <p className="m-0">
              BrainBuzz Pakistan does not control every aspect of external websites, their security arrangements or their
              independent privacy practices.
            </p>
            <p className="m-0">
              We encourage users to review the privacy policies of third-party services before providing personal
              information.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">17. International Data Processing</h2>
            <p className="m-0">
              Some third-party technology providers may process or store information on servers located outside Pakistan.
            </p>
            <p className="m-0">
              Where this occurs, information may be subject to the laws, contractual arrangements and security practices
              applicable to the relevant provider and infrastructure location.
            </p>
            <p className="m-0">
              We aim to use appropriate service providers and limit the information processed to what is reasonably
              necessary for platform operations.
            </p>
            <p className="m-0">
              Users should review the relevant privacy information of Google, Firebase, hosting providers and other
              services integrated into BrainBuzz Pakistan.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              18. Children&apos;s Privacy and Online Safety
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan recognizes that children and teenagers may use online educational services and that
              their personal information deserves additional care.
            </p>
            <p className="m-0">Students should:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Use an appropriate display name where public profiles or leaderboards are available.</li>
              <li>Avoid publishing home addresses, private phone numbers or personal contact information.</li>
              <li>Never share passwords or authentication codes.</li>
              <li>Avoid sharing sensitive family or financial information.</li>
              <li>
                Inform a parent or guardian if they experience suspicious activity or inappropriate communication.
              </li>
              <li>Report privacy or safety concerns through the available contact channel.</li>
            </ul>
            <p className="m-0">
              Parents and guardians are encouraged to guide younger students in responsible online use.
            </p>
            <p className="m-0">
              If you believe that a child&apos;s information has been collected or disclosed inappropriately, please
              contact us for review.
            </p>
            <p className="m-0">
              We will assess the concern and take appropriate action according to the circumstances and applicable
              requirements.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">19. Changes to This Privacy Policy</h2>
            <p className="m-0">We may revise this Privacy Policy when necessary to reflect:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>New website features.</li>
              <li>Changes in registration or authentication.</li>
              <li>New educational services.</li>
              <li>Changes in data storage or security practices.</li>
              <li>New third-party service integrations.</li>
              <li>Changes in applicable laws or regulatory requirements.</li>
              <li>Improvements to student privacy and platform protection.</li>
            </ul>
            <p className="m-0">The latest version will be published on the official BrainBuzz Pakistan website.</p>
            <p className="m-0">
              The <strong className="text-[var(--ink)]">Last Updated</strong> date at the beginning of this policy
              indicates when it was most recently revised.
            </p>
            <p className="m-0">
              Where a material change affects how personal information is used, we will take reasonable steps to bring
              the change to users&apos; attention.
            </p>
            <p className="m-0">
              Where renewed consent is legally required, we will seek it before carrying out the relevant processing.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">20. Applicable Law and Legal Framework</h2>
            <p className="m-0">
              This Privacy Policy is intended to operate in accordance with applicable laws of Pakistan.
            </p>
            <p className="m-0">Relevant legal context may include:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>
                Article 14 of the Constitution of the Islamic Republic of Pakistan, concerning the inviolability of human
                dignity and, subject to law, the privacy of the home.
              </li>
              <li>The Prevention of Electronic Crimes Act, 2016, as amended, where applicable.</li>
              <li>
                Other applicable laws, regulations and lawful requirements relevant to electronic services and platform
                operations.
              </li>
            </ul>
            <p className="m-0">
              As of the date of this policy, Pakistan&apos;s comprehensive personal data protection legislation should not
              be assumed to be enacted merely because a Personal Data Protection Bill or draft has been published.
            </p>
            <p className="m-0">
              This policy is not a statement that BrainBuzz Pakistan is certified, registered or approved by a
              government privacy regulator.
            </p>
            <p className="m-0">
              Nothing in this policy is intended to remove or restrict legal rights that users may have under applicable
              law.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              21. Contact Us – Privacy and Data Protection
            </h2>
            <p className="m-0">If you have questions, concerns, complaints or requests concerning:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Personal information.</li>
              <li>Student account privacy.</li>
              <li>Parent or guardian information.</li>
              <li>Academic records.</li>
              <li>Data correction.</li>
              <li>Account deletion.</li>
              <li>Unauthorized access.</li>
              <li>Security incidents.</li>
              <li>Third-party information processing.</li>
              <li>Interpretation of this Privacy Policy.</li>
            </ul>
            <p className="m-0">
              Please contact BrainBuzz Pakistan through the official website&apos;s{' '}
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              >
                Contact section
              </button>
              :
            </p>
            <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1">
              <div>
                <strong className="text-[var(--ink)]">Contact:</strong>{' '}
                <a
                  href="https://brainbuzzpakistan.site.je/contact/"
                  className="text-[var(--co)] font-bold underline break-all"
                >
                  https://brainbuzzpakistan.site.je/contact/
                </a>
              </div>
              <div>
                <strong className="text-[var(--ink)]">Platform:</strong> BrainBuzz Pakistan
              </div>
              <div>
                <strong className="text-[var(--ink)]">Developer and Operator:</strong> Orion Fx
              </div>
              <div>
                <strong className="text-[var(--ink)]">Official Website:</strong>{' '}
                <a
                  href="https://brainbuzzpakistan.site.je/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--co)] font-bold underline break-all"
                >
                  https://brainbuzzpakistan.site.je/
                </a>
              </div>
            </div>
            <p className="m-0">
              Please do not include passwords, authentication codes, financial credentials or unnecessary sensitive
              information in your support request.
            </p>
          </div>

          <hr className="border-0 border-t border-[var(--ln)] my-2" />

          <div className="space-y-3">
            <h2 className="text-xl font-extrabold text-[var(--ink)] m-0">
              Frequently Asked Questions – BrainBuzz Pakistan Privacy Policy
            </h2>
            {[
              [
                '1. What is the Privacy Policy of BrainBuzz Pakistan?',
                'The BrainBuzz Pakistan Privacy Policy explains how the platform collects, uses, stores, protects and manages personal information belonging to students, teachers, visitors and other users.',
              ],
              [
                '2. Does BrainBuzz Pakistan collect student personal information?',
                'Depending on the facilities used, BrainBuzz Pakistan may process student names, email addresses, examination boards, classes, subjects, quiz results, bookmarks, learning progress and account preferences.',
              ],
              [
                '3. Does BrainBuzz Pakistan sell student data?',
                'No. BrainBuzz Pakistan does not sell, rent or trade student personal information or private academic records to third parties for their independent marketing purposes.',
              ],
              [
                '4. How does BrainBuzz Pakistan protect student information?',
                'The platform aims to protect information through authentication, access restrictions, role-based permissions, appropriate security controls and responsible handling of account information. No internet-based system can guarantee absolute security.',
              ],
              [
                '5. Can students delete their BrainBuzz Pakistan accounts?',
                'Users may request account deletion through the account deletion facility at https://brainbuzzpakistan.site.je/delete-account/. Eligible account-linked information will be handled according to the deletion process and applicable retention requirements.',
              ],
              [
                "6. Can parents or guardians request information about a child's account?",
                "Parents and legal guardians may contact BrainBuzz Pakistan regarding appropriate privacy concerns involving a minor's account. Reasonable verification may be required before information is shared or account changes are made.",
              ],
              [
                '7. Does BrainBuzz Pakistan share information with Google or Firebase?',
                'Google and Firebase may process information required for authentication, cloud storage and application functionality. Their respective privacy policies explain their independent data processing practices.',
              ],
              [
                '8. Is student quiz performance publicly visible?',
                'Private academic records are not intended to be publicly displayed. Where leaderboard functionality is enabled, limited information such as display names, points, rankings and achievement statistics may be visible.',
              ],
              [
                '9. Does BrainBuzz Pakistan use cookies?',
                'The website may use cookies and browser storage to support authentication, language preferences, theme settings and essential website functions. Additional analytics or advertising technologies should be disclosed if introduced.',
              ],
              [
                '10. Is BrainBuzz Pakistan an official examination board website?',
                'No. BrainBuzz Pakistan is an independent educational platform. Students should consult their official examination boards for authoritative notices, examination schedules, syllabi and results.',
              ],
              [
                '11. Does BrainBuzz Pakistan provide educational services in Urdu and English?',
                'Yes. BrainBuzz Pakistan is designed to provide educational and examination preparation resources in English and Urdu, depending on the content and features available.',
              ],
              [
                '12. Who developed BrainBuzz Pakistan?',
                'BrainBuzz Pakistan is designed and developed by Orion Fx. It provides online educational resources, MCQ practice and examination preparation facilities for students in Pakistan.',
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
            <strong className="text-[var(--ink)] block">Our Privacy Commitment</strong>
            <p className="m-0">
              BrainBuzz Pakistan is committed to building a responsible educational environment where students can learn,
              practise and improve their academic performance while their personal information, learning history and
              privacy are treated with care.
            </p>
            <p className="m-0">
              We believe that educational technology should support students without compromising their trust.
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

const TOS_TOC_ITEMS = [
  { id: 'tos-section-1', label: '1. Introduction and Acceptance of Terms' },
  { id: 'tos-section-2', label: '2. Platform Ownership and Identity' },
  { id: 'tos-section-3', label: '3. Eligibility and Student Accounts' },
  { id: 'tos-section-4', label: '4. Educational Services and Platform Features' },
  { id: 'tos-section-5', label: '5. Examination Boards, Classes and Coverage' },
  { id: 'tos-section-6', label: '6. Free and Paid Educational Access' },
  { id: 'tos-section-7', label: '7. Access Duration, Renewal and Expiry' },
  { id: 'tos-section-8', label: '8. User Responsibilities and Acceptable Use' },
  { id: 'tos-section-9', label: '9. Academic Integrity and Responsible Learning' },
  { id: 'tos-section-10', label: '10. Intellectual Property and Ownership' },
  { id: 'tos-section-11', label: '11. Teacher and Educational Contributor Facilities' },
  { id: 'tos-section-12', label: '12. Accuracy and No Examination Guarantee' },
  { id: 'tos-section-13', label: '13. Independent Platform and No Board Affiliation' },
  { id: 'tos-section-14', label: '14. Account Suspension, Restriction and Termination' },
  { id: 'tos-section-15', label: '15. Website Availability and Technical Limitations' },
  { id: 'tos-section-16', label: '16. Third-Party Services and External Links' },
  { id: 'tos-section-17', label: '17. Privacy and Personal Information' },
  { id: 'tos-section-18', label: '18. Account Deletion and User Requests' },
  { id: 'tos-section-19', label: '19. Limitation of Liability' },
  { id: 'tos-section-20', label: '20. Indemnity and Misuse' },
  { id: 'tos-section-21', label: '21. Changes to the Platform and These Terms' },
  { id: 'tos-section-22', label: '22. Applicable Law and Dispute Resolution' },
  { id: 'tos-section-23', label: '23. Severability and No Waiver' },
  { id: 'tos-section-24', label: '24. Entire Agreement' },
  { id: 'tos-section-25', label: '25. Contact Us – Support and Legal Inquiries' },
  { id: 'tos-faq', label: 'Frequently Asked Questions (16)' },
];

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
            'Read BrainBuzz Pakistan’s Terms of Service covering student accounts, online MCQ practice, examination preparation, paid class access, payments, refunds and platform rules.',
            'BrainBuzz Pakistan کی شرائطِ خدمت پڑھیں جن میں طلباء کے اکاؤنٹس، آن لائن ایم سی کیوز پریکٹس، امتحانی تیاری، پیڈ کلاس رسائی، ادائیگیوں، ریفنڈز اور پلیٹ فارم کے اصول شامل ہیں۔'
          )}
        />

        <div className="bb-panel a grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs sm:text-sm text-[var(--mut)]">
          <div>
            <strong className="text-[var(--ink)]">{t('Effective Date:', 'موثر تاریخ:')}</strong>{' '}
            {t('16 December 2026', '16 دسمبر 2026')}
          </div>
          <div>
            <strong className="text-[var(--ink)]">{t('Last Updated:', 'آخری اپڈیٹ:')}</strong>{' '}
            {t('16 December 2026', '16 دسمبر 2026')}
          </div>
          <div>
            <strong className="text-[var(--ink)]">{t('Primary Operating Market:', 'بنیادی مارکیٹ:')}</strong> Pakistan
          </div>
          <div className="sm:col-span-2">
            <strong className="text-[var(--ink)]">{t('Website:', 'ویب سائٹ:')}</strong>{' '}
            <a
              href="https://brainbuzzpakistan.site.je/"
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="text-[var(--co)] font-bold underline break-all"
            >
              https://brainbuzzpakistan.site.je/
            </a>
          </div>
          <div>
            <strong className="text-[var(--ink)]">{t('Developer & Operator:', 'ڈویلپر و منتظم:')}</strong> Orion Fx
          </div>
          <div>
            <strong className="text-[var(--ink)]">{t('Languages:', 'دستیاب زبانیں:')}</strong> English and Urdu
          </div>
        </div>

        <nav
          dir="ltr"
          aria-label="Terms of Service Table of Contents"
          className="bb-panel a space-y-4 text-left"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-[var(--ink)] m-0">
                Table of Contents &amp; Quick Navigation
              </h2>
              <p className="text-xs sm:text-sm text-[var(--mut)] m-0 mt-1">
                Jump directly to any of the 25 sections below, including paid class access, refund rules, privacy, and FAQs.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <a
                href="#tos-section-6-2"
                className="text-xs font-bold px-3 py-1.5 rounded-lg border border-[var(--ln)] bg-[var(--surface-soft)] text-[var(--co)] no-underline"
              >
                Paid Access (PKR 299)
              </a>
              <a
                href="#tos-section-6-5"
                className="text-xs font-bold px-3 py-1.5 rounded-lg border border-[var(--ln)] bg-[var(--surface-soft)] text-[var(--te)] no-underline"
              >
                Refund Policy
              </a>
              <a
                href="#tos-faq"
                className="text-xs font-bold px-3 py-1.5 rounded-lg border border-[var(--ln)] bg-[var(--surface-soft)] text-[var(--ink)] no-underline"
              >
                FAQs
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1.5 text-xs sm:text-[13px]">
            {TOS_TOC_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="text-[var(--mut)] hover:text-[var(--co)] font-semibold py-0.5 transition-colors no-underline truncate"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>

        <article dir="ltr" className="bb-panel a space-y-7 text-sm text-[var(--mut)] leading-relaxed text-left">
          <div id="tos-section-1" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              1. Introduction and Acceptance of Terms
            </h2>
            <p className="m-0">
              Welcome to <strong className="text-[var(--ink)]">BrainBuzz Pakistan</strong>, an independent online
              educational and examination-preparation platform designed to help students across Pakistan practise
              multiple-choice questions (MCQs), improve their academic knowledge and prepare for school, college,
              entry-test and competitive examinations.
            </p>
            <p className="m-0">These Terms of Service (&ldquo;Terms&rdquo;) govern your access to and use of:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>The BrainBuzz Pakistan website.</li>
              <li>Student registration and user accounts.</li>
              <li>Board-wise and class-wise educational resources.</li>
              <li>Online MCQ practice and question banks.</li>
              <li>Subject-wise and chapter-wise learning facilities.</li>
              <li>Online quizzes and mock examinations.</li>
              <li>Past papers and study resources.</li>
              <li>Student dashboards and progress-tracking facilities.</li>
              <li>Paid educational access and subscriptions or examination-season packages, where offered.</li>
              <li>Teacher and administrator facilities.</li>
              <li>Other services and features made available through the platform.</li>
            </ul>
            <p className="m-0">
              By accessing, registering for or using BrainBuzz Pakistan, you agree to these Terms and our{' '}
              <button
                type="button"
                onClick={() => onNavigate('privacy')}
                className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              >
                Privacy Policy
              </button>
              .
            </p>
            <p className="m-0">If you do not agree with these Terms, you must discontinue using the relevant services.</p>
            <p className="m-0">
              If you are under 18 years of age, you should review these Terms with a parent or legal guardian, who
              should assist with your use of the platform where appropriate.
            </p>
          </div>

          <div id="tos-section-2" className="space-y-3 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">2. Platform Ownership and Identity</h2>
            <p className="m-0">
              BrainBuzz Pakistan is an independent educational platform designed and developed by{' '}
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
                    ['Official Website', 'https://brainbuzzpakistan.site.je/'],
                    ['Developer and Operator', 'Orion Fx'],
                    ['Platform Category', 'Online Education and Examination Preparation'],
                    ['Primary Market', 'Pakistan'],
                    ['Primary Audience', 'Students, teachers and examination candidates'],
                    ['Languages', 'English and Urdu'],
                    ['Contact', 'info@orionfx.net'],
                  ].map(([label, val]) => (
                    <tr key={label} className="border-b border-[var(--ln)] last:border-b-0">
                      <td className="px-4 py-2.5 font-bold text-[var(--ink)] w-[38%]">{label}</td>
                      <td className="px-4 py-2.5 text-[var(--mut)]">
                        {val.startsWith('http') ? (
                          <a
                            href={val}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[var(--co)] font-bold underline break-all"
                          >
                            {val}
                          </a>
                        ) : val === 'info@orionfx.net' ? (
                          <a href={`mailto:${val}`} className="text-[var(--co)] font-bold underline">
                            {val}
                          </a>
                        ) : (
                          val
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="m-0">In these Terms:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>
                <strong className="text-[var(--ink)]">
                  &ldquo;BrainBuzz Pakistan&rdquo;, &ldquo;BrainBuzz&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo; and
                  &ldquo;us&rdquo;
                </strong>{' '}
                refer to the platform and its operator, Orion Fx.
              </li>
              <li>
                <strong className="text-[var(--ink)]">
                  &ldquo;User&rdquo;, &ldquo;you&rdquo; and &ldquo;your&rdquo;
                </strong>{' '}
                refer to any person accessing or using the platform.
              </li>
              <li>
                <strong className="text-[var(--ink)]">&ldquo;Student&rdquo;</strong> refers to a person using BrainBuzz
                for educational or examination-preparation purposes.
              </li>
              <li>
                <strong className="text-[var(--ink)]">&ldquo;Teacher&rdquo;</strong> refers to an authorized person
                involved in educational content preparation or management.
              </li>
              <li>
                <strong className="text-[var(--ink)]">&ldquo;Administrator&rdquo;</strong> refers to an authorized
                person responsible for platform administration.
              </li>
              <li>
                <strong className="text-[var(--ink)]">&ldquo;Content&rdquo;</strong> refers to MCQs, questions,
                answers, explanations, study resources, text, images, software, graphics and other materials available
                through the platform.
              </li>
            </ul>
          </div>

          <div id="tos-section-3" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">3. Eligibility and Student Accounts</h2>
            <p className="m-0">
              BrainBuzz Pakistan is intended for students, teachers and examination candidates who wish to use
              educational and examination-preparation facilities.
            </p>

            <h3 id="tos-section-3-1" className="text-base font-bold text-[var(--ink)] m-0 pt-1 scroll-mt-24">
              3.1 Registration
            </h3>
            <p className="m-0">Where account registration is required, users must:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Provide accurate information.</li>
              <li>Use an email address or authentication method they are authorized to access.</li>
              <li>Maintain the confidentiality of their login credentials.</li>
              <li>Keep their account information reasonably up to date.</li>
              <li>Use only their own account unless authorized otherwise.</li>
              <li>Notify us of suspected unauthorized account access.</li>
            </ul>
            <p className="m-0">
              We may use authentication services such as Firebase Authentication and Google Sign-In where available.
            </p>
            <p className="m-0">
              Users must not impersonate another person, create fraudulent accounts or provide misleading registration
              information.
            </p>

            <h3 id="tos-section-3-2" className="text-base font-bold text-[var(--ink)] m-0 pt-1 scroll-mt-24">
              3.2 Students Under 18
            </h3>
            <p className="m-0">BrainBuzz Pakistan may be used by students under the age of 18.</p>
            <p className="m-0">
              Where a student is under 18, a parent or legal guardian should review these Terms and assist with
              registration, account use and any applicable paid purchase.
            </p>
            <p className="m-0">
              A parent or legal guardian should ensure that the student understands the relevant rules and uses the
              platform responsibly.
            </p>
            <p className="m-0">
              Where consent or authorization is required for a minor&apos;s account or transaction, the appropriate parent
              or guardian authorization must be obtained.
            </p>

            <h3 id="tos-section-3-3" className="text-base font-bold text-[var(--ink)] m-0 pt-1 scroll-mt-24">
              3.3 Account Security
            </h3>
            <p className="m-0">
              You are responsible for maintaining the security of your account and the devices through which you access
              it.
            </p>
            <p className="m-0">You must not:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Share your password or authentication codes.</li>
              <li>Allow unauthorized persons to use your account.</li>
              <li>Attempt to access another user&apos;s account.</li>
              <li>Circumvent account restrictions.</li>
              <li>Misuse another user&apos;s personal or academic information.</li>
            </ul>
            <p className="m-0">
              We may restrict or suspend an account where there is credible evidence of unauthorized access, fraud,
              misuse or a security risk.
            </p>
          </div>

          <div id="tos-section-4" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              4. Educational Services and Platform Features
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan provides online educational resources and examination-preparation facilities. Depending on
              the features available, these may include:
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">4.1 Board-Wise and Class-Wise MCQs</h3>
            <p className="m-0">
              Students may access educational questions organized by examination board, class, academic group, subject,
              chapter or topic.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">4.2 Online MCQ Practice</h3>
            <p className="m-0">
              Users may practise questions, select answers, review correct responses and use available explanations.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">4.3 Quizzes and Mock Examinations</h3>
            <p className="m-0">
              The platform may provide timed or untimed quizzes, mock tests, practice assessments and other
              examination-preparation activities.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">4.4 Study Resources</h3>
            <p className="m-0">
              Available resources may include past papers, learning materials, educational explanations and other
              study-support content.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">
              4.5 Student Dashboard and Progress Tracking
            </h3>
            <p className="m-0">
              Where available, the student dashboard may display practice history, quiz results, bookmarks, scores,
              achievements and learning progress.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">
              4.6 Competitive and Entry-Test Preparation
            </h3>
            <p className="m-0">The platform may provide resources for examinations such as:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>CSS.</li>
              <li>FPSC.</li>
              <li>PPSC.</li>
              <li>SPSC.</li>
              <li>NTS.</li>
              <li>MDCAT.</li>
              <li>Other competitive and entry-test examinations.</li>
            </ul>
            <p className="m-0">
              The availability, scope and organization of individual resources may change as the platform develops.
            </p>
          </div>

          <div id="tos-section-5" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              5. Examination Boards, Classes and Educational Coverage
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan is designed to support students preparing for different educational systems and
              examinations. Coverage may include:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Sindh examination boards.</li>
              <li>Federal Board.</li>
              <li>Punjab examination boards.</li>
              <li>O-Level, AS-Level and A2-Level.</li>
              <li>Aga Khan University examination preparation.</li>
              <li>Competitive examinations and entry tests.</li>
            </ul>
            <p className="m-0">Availability depends on the content and examination categories published on the platform.</p>
            <p className="m-0">
              The presence of an examination board, class, subject or examination category does not imply official
              affiliation, endorsement or approval by that institution.
            </p>
            <p className="m-0">
              Students are responsible for selecting the appropriate examination board, class, academic group and subject
              for their preparation.
            </p>
          </div>

          <div id="tos-section-6" className="space-y-3 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">6. Free and Paid Educational Access</h2>
            <p className="m-0">
              BrainBuzz Pakistan may provide both free and paid educational facilities. The availability of a particular
              feature may depend on the user&apos;s account, selected class, examination season and applicable purchase.
            </p>

            <h3 id="tos-section-6-1" className="text-base font-bold text-[var(--ink)] m-0 pt-1 scroll-mt-24">
              6.1 Free Access
            </h3>
            <p className="m-0">
              Free access may include selected educational resources and a limited number of practice calls, attempts or
              bookings where such restrictions are displayed.
            </p>
            <p className="m-0">The available free facilities may change as the platform develops.</p>
            <p className="m-0">
              Any applicable access limits will be communicated through the relevant platform interface.
            </p>

            <h3 id="tos-section-6-2" className="text-base font-bold text-[var(--ink)] m-0 pt-1 scroll-mt-24">
              6.2 Paid Class Access
            </h3>
            <p className="m-0">The planned paid examination-preparation package is:</p>

            <div className="p-5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-2.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
                BrainBuzz Pakistan – Class Access
              </div>
              <div className="text-2xl font-black text-[var(--ink)] tabular-nums">PKR 299</div>
              <div className="text-xs sm:text-sm font-semibold text-[var(--mut)]">
                Per selected class, per examination season
              </div>
              <hr className="border-0 border-t border-[var(--ln)] my-1" />
              <div className="font-bold text-[var(--ink)]">Included access may cover:</div>
              <ul className="list-disc ps-5 m-0 space-y-1">
                <li>Eligible subjects within the purchased class.</li>
                <li>Available English and Urdu learning content.</li>
                <li>Repeated MCQ practice during the access period.</li>
                <li>Available explanations and answer reviews.</li>
                <li>Available mock tests and examination-preparation facilities.</li>
                <li>Other features expressly included in the package description.</li>
              </ul>
            </div>

            <p className="m-0">The following conditions apply:</p>
            <ol className="list-decimal ps-5 m-0 space-y-1">
              <li>The published price is PKR 299 for each selected class and examination season.</li>
              <li>A separate purchase is required for each class.</li>
              <li>A purchase for one class does not automatically provide paid access to another class.</li>
              <li>Access covers the eligible subjects and features included in the relevant package.</li>
              <li>
                The applicable examination season and its end date will be displayed or communicated when the package is
                offered.
              </li>
              <li>Access expires at the published end of that examination season.</li>
              <li>
                Repeated practice is available during the valid access period, subject to platform availability and
                reasonable usage controls.
              </li>
              <li>A new examination season may require a new purchase.</li>
            </ol>
            <p className="m-0">
              The price, included facilities, duration and payment conditions displayed at the time of purchase will
              govern the relevant transaction, subject to applicable law.
            </p>

            <h3 id="tos-section-6-3" className="text-base font-bold text-[var(--ink)] m-0 pt-1 scroll-mt-24">
              6.3 Payment and Purchase Confirmation
            </h3>
            <p className="m-0">
              Where paid access is offered, payment instructions and available payment methods will be displayed through
              the applicable purchase process. Users must:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Check the selected class before making payment.</li>
              <li>Confirm the applicable examination season.</li>
              <li>Pay the displayed amount using an authorized payment method.</li>
              <li>Provide accurate transaction information where requested.</li>
              <li>Avoid submitting false or altered payment evidence.</li>
            </ul>
            <p className="m-0">
              A payment request, screenshot or submitted transaction reference does not automatically establish
              successful payment.
            </p>
            <p className="m-0">
              Paid access will be activated after the payment has been successfully received and verified through the
              applicable payment process.
            </p>

            <h3 id="tos-section-6-4" className="text-base font-bold text-[var(--ink)] m-0 pt-1 scroll-mt-24">
              6.4 Failed, Duplicate and Unverified Payments
            </h3>
            <p className="m-0">
              If a payment fails, is duplicated, remains unverified or is deducted without the corresponding access being
              activated, the user should contact support and provide relevant transaction information.
            </p>
            <p className="m-0">
              We will review the available payment information and determine the appropriate corrective action.
            </p>
            <p className="m-0">
              Users must not submit false payment claims or attempt to obtain paid access through fraudulent means.
            </p>

            <h3 id="tos-section-6-5" className="text-base font-bold text-[var(--ink)] m-0 pt-1 scroll-mt-24">
              6.5 Refunds and Payment Disputes
            </h3>
            <p className="m-0">
              Refund requests will be reviewed individually according to the transaction status, access activation,
              applicable payment-provider conditions and applicable law.
            </p>
            <p className="m-0">
              Where a duplicate payment, verified payment error or failure to provide purchased access is established, we
              will review an appropriate correction, refund or other resolution.
            </p>
            <p className="m-0">
              A user should contact support promptly if a purchase is incorrect or payment has not been reflected in their
              account.
            </p>
            <p className="m-0">
              Once paid access has been successfully activated and made available, a refund is not automatically
              guaranteed merely because the user changes their mind, does not use the service or selects the wrong class.
            </p>
            <p className="m-0">
              Nothing in this section excludes any mandatory refund or consumer rights available under applicable law.
            </p>
            <p className="m-0">
              Any additional refund conditions expressly displayed during a future purchase process will also apply to
              that transaction.
            </p>
          </div>

          <div id="tos-section-7" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">7. Access Duration, Renewal and Expiry</h2>
            <p className="m-0">
              Paid class access is associated with the examination season specified at the time of purchase. Users should
              check the published expiry date before purchasing. Unless expressly stated otherwise:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Access is limited to the purchased class and examination season.</li>
              <li>Access does not automatically renew.</li>
              <li>A new examination season may require a new purchase.</li>
              <li>Unused access does not automatically carry forward to a later season.</li>
              <li>Expired access may require a new purchase to restore paid facilities.</li>
            </ul>
            <p className="m-0">
              We will make reasonable efforts to display the relevant package duration and expiry information before a
              purchase is completed.
            </p>
          </div>

          <div id="tos-section-8" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              8. User Responsibilities and Acceptable Use
            </h2>
            <p className="m-0">
              All users must use BrainBuzz Pakistan responsibly and for legitimate educational purposes. You must not:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Use the platform for unlawful activities.</li>
              <li>Attempt to access another user&apos;s account or private information.</li>
              <li>Share account credentials or misuse another person&apos;s identity.</li>
              <li>Upload malicious files, harmful software or unauthorized content.</li>
              <li>Interfere with website functionality or infrastructure.</li>
              <li>Attempt to bypass authentication or access controls.</li>
              <li>Manipulate scores, marks, rankings or leaderboard results.</li>
              <li>Exploit technical errors to obtain unauthorized access.</li>
              <li>Use automated tools to overload or disrupt the platform.</li>
              <li>Scrape or extract substantial amounts of educational content without authorization.</li>
              <li>Redistribute paid or restricted educational content without permission.</li>
              <li>Harass, threaten, defraud or harm other users.</li>
              <li>Misrepresent yourself as a teacher, administrator or authorized representative.</li>
              <li>Circumvent paid-access restrictions.</li>
            </ul>
            <p className="m-0">
              We may investigate suspected violations and take reasonable action to protect users, content and platform
              operations.
            </p>
          </div>

          <div id="tos-section-9" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              9. Academic Integrity and Responsible Learning
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan is intended to support genuine learning, revision and examination preparation. Users
              should:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Attempt questions honestly.</li>
              <li>Use explanations to understand concepts.</li>
              <li>Avoid manipulating practice results.</li>
              <li>Respect examination rules and academic integrity.</li>
              <li>Avoid presenting practice results as official examination results.</li>
              <li>Respect the intellectual property of educational content providers.</li>
            </ul>
            <p className="m-0">
              BrainBuzz Pakistan does not encourage cheating, impersonation, unauthorized examination access or academic
              misconduct.
            </p>
            <p className="m-0">
              Practice scores and leaderboard rankings are learning indicators, not official academic qualifications.
            </p>
          </div>

          <div id="tos-section-10" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              10. Intellectual Property and Ownership
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan&apos;s original platform branding, design, layout, software structure, original question
              collections, explanations, graphics, text and other original materials are protected by applicable
              intellectual property laws.
            </p>
            <p className="m-0">
              The platform is designed and developed by <strong className="text-[var(--ink)]">Orion Fx</strong>. Unless
              expressly stated otherwise, the platform&apos;s original intellectual property remains the property of its
              respective owner.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">10.1 Permitted Personal Use</h3>
            <p className="m-0">
              Users may access and use available educational content for personal learning, revision and examination
              preparation in accordance with these Terms.
            </p>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">10.2 Restricted Activities</h3>
            <p className="m-0">Without prior written authorization, users must not:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Copy or republish substantial portions of original MCQ collections.</li>
              <li>Sell or commercially redistribute paid educational content.</li>
              <li>Reproduce the platform&apos;s original design or source code for unauthorized commercial use.</li>
              <li>Remove copyright or ownership notices.</li>
              <li>Distribute restricted educational resources to unauthorized persons.</li>
              <li>Reverse engineer or misuse protected platform components.</li>
              <li>Claim ownership of BrainBuzz Pakistan&apos;s original materials.</li>
              <li>Use automated extraction methods to reproduce substantial portions of the platform&apos;s content.</li>
            </ul>

            <h3 className="text-base font-bold text-[var(--ink)] m-0 pt-1">10.3 Third-Party Materials</h3>
            <p className="m-0">
              Textbooks, examination papers, logos, trademarks and other third-party materials remain the property of
              their respective owners. Their appearance on the platform does not transfer ownership or imply
              endorsement.
            </p>
          </div>

          <div id="tos-section-11" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              11. Teacher and Educational Contributor Facilities
            </h2>
            <p className="m-0">
              Where teacher, content contributor or educational management facilities are provided, access may be
              restricted to authorized persons. Authorized contributors must:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Provide accurate information.</li>
              <li>Submit educational content responsibly.</li>
              <li>Avoid plagiarism and unauthorized copying.</li>
              <li>Respect third-party copyrights and ownership rights.</li>
              <li>Follow applicable content standards and instructions.</li>
              <li>Maintain the confidentiality of restricted platform information.</li>
              <li>Use only the permissions assigned to their accounts.</li>
            </ul>
            <p className="m-0">
              Submission or management access does not automatically grant ownership of the platform, its software or its
              original educational materials.
            </p>
            <p className="m-0">
              We may review, correct, restrict or remove submitted material where reasonably necessary to maintain quality,
              protect rights or enforce these Terms.
            </p>
          </div>

          <div id="tos-section-12" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              12. Accuracy of Educational Content and No Examination Guarantee
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan aims to provide useful and relevant educational resources. However, users acknowledge
              that:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Questions and explanations may contain errors or omissions.</li>
              <li>Educational content may be updated, corrected or removed.</li>
              <li>Examination syllabi and formats may change.</li>
              <li>Official examination boards may issue revised instructions.</li>
              <li>Practice questions are not guaranteed to appear in actual examinations.</li>
              <li>Practice scores do not guarantee official examination performance.</li>
            </ul>
            <p className="m-0 font-bold text-[var(--ink)]">
              BrainBuzz Pakistan does not guarantee examination success, admission, scholarships, employment,
              professional qualifications or any particular academic result.
            </p>
            <p className="m-0">
              Students should verify important examination information through their respective official examination
              boards, universities and relevant authorities.
            </p>
            <p className="m-0">
              We welcome reports of incorrect questions, answers, explanations or educational information through the
              available contact facilities.
            </p>
          </div>

          <div id="tos-section-13" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              13. Independent Platform and No Official Board Affiliation
            </h2>
            <p className="m-0">
              BrainBuzz Pakistan is an independent educational and examination-preparation platform. Unless a formal
              relationship is expressly announced, the platform is not owned, operated, approved, sponsored or officially
              endorsed by:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Any Pakistani examination board.</li>
              <li>Any federal or provincial education department.</li>
              <li>Any university.</li>
              <li>Any government authority.</li>
              <li>Any independent testing or examination organization.</li>
            </ul>
            <p className="m-0">
              References to examination boards, universities, examinations, qualifications and educational institutions
              are made for identification, educational organization and examination-preparation purposes.
            </p>
            <p className="m-0">
              Official notices, examination schedules, registration instructions, syllabi and results should always be
              verified through the relevant official authority.
            </p>
          </div>

          <div id="tos-section-14" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              14. Account Suspension, Restriction and Termination
            </h2>
            <p className="m-0">
              We may restrict, suspend or terminate access to an account or platform feature where reasonably necessary,
              including when:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>A user violates these Terms.</li>
              <li>Fraudulent registration or payment activity is identified.</li>
              <li>Unauthorized account access is suspected.</li>
              <li>A user attempts to compromise platform security.</li>
              <li>Educational content is misused or redistributed without authorization.</li>
              <li>A user harasses or harms another person.</li>
              <li>A legal obligation requires restriction.</li>
              <li>Continued access presents a credible security or operational risk.</li>
            </ul>
            <p className="m-0">
              Where appropriate, we may provide an explanation and an opportunity to raise a concern. Users may contact
              us to request a review of an account restriction or suspension.
            </p>
            <p className="m-0">
              Termination or suspension does not remove obligations that arose before the restriction, including
              applicable payment, intellectual property and legal obligations.
            </p>
          </div>

          <div id="tos-section-15" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              15. Website Availability and Technical Limitations
            </h2>
            <p className="m-0">
              We aim to maintain a reliable and accessible educational platform. However, BrainBuzz Pakistan may
              occasionally experience:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Scheduled maintenance.</li>
              <li>Hosting or infrastructure interruptions.</li>
              <li>Internet connectivity problems.</li>
              <li>Authentication failures.</li>
              <li>Database or storage issues.</li>
              <li>Software updates.</li>
              <li>Technical errors.</li>
              <li>Third-party service interruptions.</li>
              <li>Temporary unavailability of specific features.</li>
            </ul>
            <p className="m-0">We do not guarantee uninterrupted or error-free access at all times.</p>
            <p className="m-0">
              We may modify, update, suspend or discontinue individual features where reasonably necessary for
              maintenance, security, technical improvements or operational reasons. Where reasonably practicable, we
              will aim to minimize disruption to users.
            </p>
          </div>

          <div id="tos-section-16" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              16. Third-Party Services and External Links
            </h2>
            <p className="m-0">BrainBuzz Pakistan may rely on or link to third-party services, including:</p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Google services.</li>
              <li>Firebase services.</li>
              <li>Website hosting and infrastructure providers.</li>
              <li>Educational publishers and resources.</li>
              <li>Examination authorities.</li>
              <li>Other external websites and service providers.</li>
            </ul>
            <p className="m-0">
              Third-party services are governed by their own terms, privacy policies and operational arrangements. We do
              not control every aspect of an independent third-party provider&apos;s services, availability, security or
              content.
            </p>
            <p className="m-0">
              Users should review the applicable terms and privacy policies before using external services. The inclusion
              of an external link does not automatically indicate endorsement, sponsorship or official affiliation.
            </p>
          </div>

          <div id="tos-section-17" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">17. Privacy and Personal Information</h2>
            <p className="m-0">
              Your use of BrainBuzz Pakistan is also governed by our{' '}
              <button
                type="button"
                onClick={() => onNavigate('privacy')}
                className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              >
                Privacy Policy
              </button>
              . The Privacy Policy explains how we collect, use, store, protect and manage personal information,
              including:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Account and registration information.</li>
              <li>Student academic records.</li>
              <li>Quiz attempts and learning progress.</li>
              <li>Parent or guardian information where provided.</li>
              <li>Technical and website usage information.</li>
              <li>Support communications.</li>
              <li>Information processed through third-party providers.</li>
            </ul>
            <p className="m-0">
              Please read the Privacy Policy:{' '}
              <button
                type="button"
                onClick={() => onNavigate('privacy')}
                className="text-[var(--co)] font-bold underline break-all bg-transparent border-0 p-0 cursor-pointer"
              >
                https://brainbuzzpakistan.site.je/privacy-policy/
              </button>
            </p>
            <p className="m-0">
              By using the platform, you acknowledge that your information may be processed as explained in that policy
              and subject to applicable law.
            </p>
          </div>

          <div id="tos-section-18" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">18. Account Deletion and User Requests</h2>
            <p className="m-0">
              Users may request account deletion through the available account deletion facility:{' '}
              <button
                type="button"
                onClick={() => onNavigate('delete-account')}
                className="text-[var(--co)] font-bold underline break-all bg-transparent border-0 p-0 cursor-pointer"
              >
                https://brainbuzzpakistan.site.je/delete-account/
              </button>
            </p>
            <p className="m-0">
              Account deletion and the handling of personal information are subject to our Privacy Policy.
            </p>
            <p className="m-0">
              Deletion of an account does not automatically create an entitlement to a refund for a previously completed
              purchase. Any refund request will be considered under the applicable payment terms, transaction
              circumstances and legal requirements.
            </p>
            <p className="m-0">
              We may retain limited information where reasonably necessary for security, legal obligations, dispute
              resolution or protection of the platform.
            </p>
          </div>

          <div id="tos-section-19" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">19. Limitation of Liability</h2>
            <p className="m-0">
              To the extent permitted by applicable law, BrainBuzz Pakistan and its operator, Orion Fx, will not be
              responsible for losses arising from:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Temporary website unavailability.</li>
              <li>Internet or third-party service interruptions.</li>
              <li>User errors or incorrect account information.</li>
              <li>Unauthorized account access resulting from compromised user credentials.</li>
              <li>Reliance on educational information without checking official sources.</li>
              <li>Changes to examination requirements or official policies.</li>
              <li>Loss of progress resulting from technical issues beyond reasonable operational control.</li>
              <li>Actions or omissions of independent third-party service providers.</li>
            </ul>
            <p className="m-0">
              We do not guarantee that the platform will be free from every error, interruption, security incident or
              technical limitation.
            </p>
            <p className="m-0">
              Nothing in these Terms is intended to exclude liability that cannot lawfully be excluded or to remove any
              mandatory rights available to users under applicable law.
            </p>
          </div>

          <div id="tos-section-20" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">20. Indemnity and Misuse</h2>
            <p className="m-0">
              To the extent permitted by applicable law, users are responsible for their own misuse of the platform and
              violations of these Terms.
            </p>
            <p className="m-0">
              Where a user&apos;s unlawful conduct, unauthorized access, infringement, fraud or deliberate misuse causes
              loss or damage, we reserve the right to pursue appropriate remedies available under applicable law.
            </p>
            <p className="m-0">
              Nothing in this section creates liability for a user where applicable law does not permit it.
            </p>
          </div>

          <div id="tos-section-21" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              21. Changes to the Platform and These Terms
            </h2>
            <p className="m-0">
              We may update or modify BrainBuzz Pakistan&apos;s features, content, educational resources, access
              arrangements and these Terms as the platform develops. Changes may be necessary because of:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>New educational services.</li>
              <li>Changes in examination systems.</li>
              <li>New classes, boards or subjects.</li>
              <li>Changes in pricing or paid packages.</li>
              <li>New technical integrations.</li>
              <li>Security improvements.</li>
              <li>Changes in applicable law.</li>
              <li>Operational requirements.</li>
            </ul>
            <p className="m-0">
              The latest version of these Terms will be published on the official website. The{' '}
              <strong className="text-[var(--ink)]">Last Updated</strong> date will identify the most recent revision.
            </p>
            <p className="m-0">
              Where a material change affects users&apos; rights, purchases or obligations, we will take reasonable steps
              to communicate the change. Where renewed consent is legally required, we will seek it.
            </p>
            <p className="m-0">
              A change to these Terms will not automatically alter the agreed conditions of a completed purchase unless
              the change is required by law or otherwise lawfully agreed.
            </p>
          </div>

          <div id="tos-section-22" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">22. Applicable Law and Dispute Resolution</h2>
            <p className="m-0">
              These Terms are intended to operate in accordance with the applicable laws of Pakistan.
            </p>
            <p className="m-0">
              Any concern or dispute relating to BrainBuzz Pakistan should first be communicated to us so that we may
              attempt to resolve it responsibly. Users may contact the platform operator regarding:
            </p>
            <ul className="list-disc ps-5 m-0 space-y-1">
              <li>Account access.</li>
              <li>Paid access and payment issues.</li>
              <li>Educational content concerns.</li>
              <li>Intellectual property complaints.</li>
              <li>Account suspension or restriction.</li>
              <li>Privacy matters.</li>
              <li>Other platform-related disputes.</li>
            </ul>
            <p className="m-0">
              Nothing in these Terms is intended to remove or restrict any rights or remedies available under applicable
              law.
            </p>
          </div>

          <div id="tos-section-23" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">23. Severability and No Waiver</h2>
            <p className="m-0">
              If any provision of these Terms is found to be invalid or unenforceable under applicable law, the remaining
              provisions will continue to apply to the extent legally permitted.
            </p>
            <p className="m-0">
              Failure to enforce a provision on one occasion does not automatically waive the right to enforce that
              provision later.
            </p>
          </div>

          <div id="tos-section-24" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">24. Entire Agreement</h2>
            <p className="m-0">
              These Terms, together with the Privacy Policy and any additional terms expressly applicable to a
              particular service or purchase, govern your use of BrainBuzz Pakistan.
            </p>
            <p className="m-0">
              If a specific paid package or service has additional conditions, those conditions will apply to the relevant
              facility to the extent they are clearly communicated and legally valid.
            </p>
          </div>

          <div id="tos-section-25" className="space-y-2.5 scroll-mt-24">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">
              25. Contact Us – Support and Legal Inquiries
            </h2>
            <p className="m-0">
              For questions, complaints, requests or concerns relating to these Terms, please contact BrainBuzz Pakistan
              through the official website or the support contact below.
            </p>
            <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5">
              <div>
                <strong className="text-[var(--ink)]">Platform:</strong> BrainBuzz Pakistan
              </div>
              <div>
                <strong className="text-[var(--ink)]">Developer and Operator:</strong> Orion Fx
              </div>
              <div>
                <strong className="text-[var(--ink)]">Official Website:</strong>{' '}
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
                <strong className="text-[var(--ink)]">Email:</strong>{' '}
                <a href="mailto:info@orionfx.net" className="text-[var(--co)] font-bold underline">
                  info@orionfx.net
                </a>
              </div>
              <div>
                <strong className="text-[var(--ink)]">Contact Page:</strong>{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="text-[var(--co)] font-bold underline break-all bg-transparent border-0 p-0 cursor-pointer"
                >
                  https://brainbuzzpakistan.site.je/contact/
                </button>
              </div>
            </div>
            <p className="m-0">
              Please do not include passwords, authentication codes, financial credentials or unnecessary sensitive
              personal information in your support request.
            </p>
          </div>

          <hr className="border-0 border-t border-[var(--ln)] my-2" />

          <div id="tos-faq" className="space-y-4 scroll-mt-24">
            <h2 className="text-xl font-extrabold text-[var(--ink)] m-0">
              Frequently Asked Questions – BrainBuzz Pakistan Terms of Service
            </h2>

            {[
              {
                q: '1. What are the Terms of Service of BrainBuzz Pakistan?',
                a: 'The Terms of Service explain the rules, conditions and responsibilities governing access to BrainBuzz Pakistan, including student accounts, educational content, paid access, user conduct and platform usage.',
              },
              {
                q: '2. Is BrainBuzz Pakistan free to use?',
                a: 'BrainBuzz Pakistan may offer free educational resources and limited practice facilities. Additional class-based examination-preparation access may be offered as a paid package.',
              },
              {
                q: '3. How much does BrainBuzz Pakistan paid class access cost?',
                a: 'The established package price is PKR 299 per selected class, per examination season, subject to the package conditions displayed at purchase.',
              },
              {
                q: '4. Does PKR 299 cover all subjects in a class?',
                a: 'The paid package is intended to cover the eligible subjects included within the purchased class, together with the facilities specified in the package description.',
              },
              {
                q: '5. Do I need to purchase every class separately?',
                a: 'Yes. Paid access is class-specific. A purchase for one class does not automatically provide paid access to another class.',
              },
              {
                q: '6. How long does paid access last?',
                a: 'Paid class access remains available during the examination season specified at purchase and expires at the published end of that season.',
              },
              {
                q: '7. Can I practise MCQs more than once?',
                a: 'Repeated practice is included during the valid paid access period, subject to the available platform facilities and reasonable usage controls.',
              },
              {
                q: '8. Does BrainBuzz Pakistan guarantee examination success?',
                a: 'No. BrainBuzz Pakistan provides educational practice and examination-preparation resources but does not guarantee examination results, admissions, employment or academic success.',
              },
              {
                q: '9. Is BrainBuzz Pakistan officially affiliated with examination boards?',
                a: 'No. BrainBuzz Pakistan is an independent educational platform. It is not an official examination board website unless a formal affiliation is expressly stated.',
              },
              {
                q: '10. Can students under 18 use BrainBuzz Pakistan?',
                a: 'Yes. Students under 18 may use the platform, but a parent or legal guardian should review these Terms and assist with account use and applicable purchases where appropriate.',
              },
              {
                q: '11. Can I share my BrainBuzz Pakistan account?',
                a: 'Accounts are intended for the authorized user. Sharing login credentials or allowing unauthorized access may result in account restrictions.',
              },
              {
                q: '12. What happens if my payment is deducted but paid access is not activated?',
                a: 'Contact support with the relevant transaction information. We will review the payment and determine the appropriate corrective action.',
              },
              {
                q: '13. Can I request a refund?',
                a: 'Refund requests are reviewed according to the payment status, access activation, transaction circumstances and applicable law. A refund is not automatically guaranteed after paid access has been activated and made available.',
              },
              {
                q: '14. Can BrainBuzz Pakistan suspend my account?',
                a: 'Yes. Accounts may be restricted or suspended where reasonably necessary to address fraud, unauthorized access, misuse, security risks or violations of these Terms.',
              },
              {
                q: '15. Who owns BrainBuzz Pakistan?',
                a: 'BrainBuzz Pakistan is designed and developed by Orion Fx. Original platform branding, software, design and educational materials remain subject to their applicable ownership rights.',
              },
            ].map((item) => (
              <div
                key={item.q}
                className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5"
              >
                <h3 className="text-base font-bold text-[var(--ink)] m-0">{item.q}</h3>
                <p className="m-0">{item.a}</p>
              </div>
            ))}

            <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5">
              <h3 className="text-base font-bold text-[var(--ink)] m-0">
                16. How can I contact BrainBuzz Pakistan?
              </h3>
              <p className="m-0">
                You can contact the platform through:{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="text-[var(--co)] font-bold underline break-all bg-transparent border-0 p-0 cursor-pointer"
                >
                  https://brainbuzzpakistan.site.je/contact/
                </button>{' '}
                or email:{' '}
                <a href="mailto:info@orionfx.net" className="text-[var(--co)] font-bold underline">
                  info@orionfx.net
                </a>
                .
              </p>
            </div>
          </div>

          <hr className="border-0 border-t border-[var(--ln)] my-2" />

          <div className="p-5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-2">
            <h2 className="text-lg font-extrabold text-[var(--ink)] m-0">Our Commitment to Students</h2>
            <p className="m-0">
              BrainBuzz Pakistan aims to provide a responsible, accessible and useful educational environment where
              students can practise, learn and prepare for examinations with confidence.
            </p>
            <p className="m-0">
              We encourage honest learning, responsible account use, respect for intellectual property and protection
              of student privacy.
            </p>
            <p className="m-0">
              By using BrainBuzz Pakistan, you agree to follow these Terms and use the platform for its intended
              educational purposes.
            </p>
            <p className="m-0 font-bold text-[var(--ink)]">
              BrainBuzz Pakistan – Learn Smart. Practice More. Achieve Higher.
            </p>
            <p className="m-0 font-bold text-[var(--ink)]">Designed &amp; Developed by Orion Fx.</p>
          </div>

          <div className="pt-1 flex flex-wrap gap-3">
            <button type="button" onClick={() => onNavigate('privacy')} className="bb-btn gh sm">
              {t('Read Privacy Policy', 'پرائیویسی پالیسی پڑھیں')}
            </button>
            <button type="button" onClick={() => onNavigate('delete-account')} className="bb-btn gh sm">
              {t('Delete My Account', 'اکاؤنٹ حذف کریں')}
            </button>
            <button type="button" onClick={() => onNavigate('contact')} className="bb-btn gh sm">
              {t('Contact Support', 'سپورٹ سے رابطہ کریں')}
            </button>
            <a href={assetUrl('pages/terms-of-service.html')} className="bb-btn gh sm no-underline">
              {t('Standalone Terms View', 'علیحدہ شرائط صفحہ')}
            </a>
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
              href="https://brainbuzzpakistan.site.je/"
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="text-[var(--co)] font-bold underline break-all"
            >
              https://brainbuzzpakistan.site.je/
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
                  href="https://brainbuzzpakistan.site.je/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--co)] font-bold underline break-all"
                >
                  https://brainbuzzpakistan.site.je/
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
              href="https://brainbuzzpakistan.site.je/"
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="text-[var(--co)] font-bold underline break-all"
            >
              https://brainbuzzpakistan.site.je/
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
                  href="https://brainbuzzpakistan.site.je/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--co)] font-bold underline break-all"
                >
                  https://brainbuzzpakistan.site.je/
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
