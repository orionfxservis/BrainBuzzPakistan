import React, { useState } from 'react';
import { AlertTriangle, FileText, ShieldCheck, Trash2 } from 'lucide-react';
import { PageBanner } from '../components/ui/PlatformUI';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import type { PageRoute } from '../types';

interface LegalPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const PrivacyPolicyPage: React.FC<LegalPageProps> = ({ onNavigate }) => {
  const { t } = useLanguage();

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-6 text-start">
      <div className="max-w-[920px] mx-auto space-y-6">
        <PageBanner
          eyebrow={t('Legal & Privacy', 'پرائیویسی اور ڈیٹا تحفظ')}
          eyebrowColor="var(--te)"
          icon={<ShieldCheck className="w-4 h-4" />}
          title={t('Privacy Policy — BrainBuzzPakistan', 'پرائیویسی پالیسی — BrainBuzzPakistan')}
          description={t(
            'Effective Date: 2026 · How BrainBuzzPakistan collects, protects, and lets you control your student profile, quiz history, and bookmarks.',
            'موثر تاریخ: 2026 · BrainBuzzPakistan آپ کے اسٹوڈنٹ پروفائل، کوئز ہسٹری اور بُک مارکس کے ڈیٹا کو کیسے محفوظ رکھتا ہے۔'
          )}
        />

        <div className="bb-panel a space-y-5 text-sm text-[var(--mut)] leading-relaxed">
          <div>
            <h2 className="text-base font-extrabold text-[var(--ink)] mb-1">
              {t('1. Information We Collect', '1. ہم کون سی معلومات اکٹھی کرتے ہیں')}
            </h2>
            <p className="m-0">
              {t(
                'When you sign in with Google, BrainBuzzPakistan stores your basic profile information (display name, email address, selected exam board, class level, and UI language preference), your quiz and Daily Challenge attempt scores, saved MCQ bookmarks, and optional parent/guardian email details if you enable grade alerts.',
                'جب آپ گوگل کے ذریعے سائن ان کرتے ہیں تو BrainBuzzPakistan آپ کی بنیادی پروفائل معلومات (نام، ای میل، منتخب تعلیمی بورڈ، جماعت اور زبان)، کوئز و ڈیلی چیلنج کے اسکور، محفوظ کردہ MCQs بُک مارکس، اور اگر آپ نے فعال کیا ہو تو والدین کی ای میل محفوظ کرتا ہے۔'
              )}
            </p>
          </div>

          <div>
            <h2 className="text-base font-extrabold text-[var(--ink)] mb-1">
              {t('2. How We Use Your Data & Leaderboard Privacy', '2. ڈیٹا کا استعمال اور لیڈربورڈ پرائیویسی')}
            </h2>
            <p className="m-0">
              {t(
                'Your records are used strictly to generate instant quiz feedback, display subject analytics in your student dashboard, calculate Daily Challenge streaks and earned points, produce downloadable PDF scorecards, and answer messages submitted through Contact Us. Public leaderboard rankings only show your first/display name, board, points, and badges — your email address is never displayed publicly.',
                'آپ کا ڈیٹا صرف فوری کوئز رزلٹ، ڈیش بورڈ اینالیٹکس، ڈیلی چیلنج اسٹرک، PDF اسکورکارڈز اور آپ کے رابطہ پیغامات کا جواب دینے کے لیے استعمال ہوتا ہے۔ عوامی لیڈربورڈ پر صرف آپ کا نام، بورڈ، پوائنٹس اور بیجز نظر آتے ہیں — آپ کا ای میل کبھی ظاہر نہیں کیا جاتا۔'
              )}
            </p>
          </div>

          <div>
            <h2 className="text-base font-extrabold text-[var(--ink)] mb-1">
              {t('3. Cloud Storage & Role Security', '3. کلاؤڈ تحفظ اور رول سیکیورٹی')}
            </h2>
            <p className="m-0">
              {t(
                'All account data and learning records are hosted securely on Google Firebase (Authentication and Cloud Firestore) protected by server-enforced Security Rules. Administrative and teacher permissions are verified on the server, never solely on the browser.',
                'تمام اکاؤنٹ اور تعلیمی ڈیٹا Google Firebase (Authentication اور Cloud Firestore) پر سرور سیکیورٹی رولز کے تحت محفوظ رہتا ہے۔'
              )}
            </p>
          </div>

          <div>
            <h2 className="text-base font-extrabold text-[var(--ink)] mb-1">
              {t('4. Data Control & Account Deletion', '4. ڈیٹا پر اختیار اور اکاؤنٹ حذف کرنا')}
            </h2>
            <p className="m-0">
              {t(
                'We never sell personal data to third parties. You may update your board, class, language, or notification preferences at any time from your Profile, or permanently remove your account and quiz records via the ',
                'ہم ذاتی ڈیٹا کسی تیسرے فریق کو فروخت نہیں کرتے۔ آپ کسی بھی وقت اپنے پروفائل سے ترجیحات تبدیل کر سکتے ہیں یا مستقل طور پر اپنا اکاؤنٹ حذف کر سکتے ہیں: '
              )}
              <button
                type="button"
                onClick={() => onNavigate('delete-account')}
                className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              >
                {t('Delete My Account', 'میرا اکاؤنٹ حذف کریں')}
              </button>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export const TermsOfServicePage: React.FC<LegalPageProps> = ({ onNavigate }) => {
  const { t } = useLanguage();

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-6 text-start">
      <div className="max-w-[920px] mx-auto space-y-6">
        <PageBanner
          eyebrow={t('Platform Terms', 'پلیٹ فارم کی شرائط')}
          eyebrowColor="var(--co)"
          icon={<FileText className="w-4 h-4" />}
          title={t('Terms of Service — BrainBuzzPakistan', 'سروس کی شرائط — BrainBuzzPakistan')}
          description={t(
            'Effective Date: 2026 · Guidelines governing student, teacher, and visitor use of BrainBuzzPakistan.',
            'موثر تاریخ: 2026 · BrainBuzzPakistan پر طلباء، اساتذہ اور صارفین کے لیے استعمال کے قواعد و ضوابط۔'
          )}
        />

        <div className="bb-panel a space-y-5 text-sm text-[var(--mut)] leading-relaxed">
          <div>
            <h2 className="text-base font-extrabold text-[var(--ink)] mb-1">
              {t('1. Independent Educational Purpose', '1. خودمختار تعلیمی مقصد')}
            </h2>
            <p className="m-0">
              {t(
                'BrainBuzzPakistan is an independent, privately run study platform and private testing service. It does not represent any government entity and is not affiliated with, endorsed by, or operated by the Government of Pakistan, FPSC, PPSC, FIA, NTS, or any educational board. All MCQs, mock tests, study notes, and past papers are provided solely for student preparation.',
                'BrainBuzzPakistan ایک خودمختار اور نجی تعلیمی و پریکٹس پلیٹ فارم ہے۔ اس کا حکومتِ پاکستان، FPSC، PPSC، FIA، NTS یا کسی تعلیمی بورڈ سے کوئی الحاق نہیں۔ تمام MCQs، ماک ٹیسٹ اور نوٹس صرف تعلیمی تیاری کے لیے ہیں۔'
              )}
            </p>
          </div>

          <div>
            <h2 className="text-base font-extrabold text-[var(--ink)] mb-1">
              {t('2. Verification of Official Notices', '2. سرکاری اعلانات کی تصدیق')}
            </h2>
            <p className="m-0">
              {t(
                'We do not accept job applications, conduct official recruitment exams, or issue official board/commission results. Students and candidates must always verify official exam dates, job announcements, syllabi, and results directly on official portals such as fpsc.gov.pk, ppsc.gop.pk, fia.gov.pk, and the National Jobs Portal.',
                'ہم ملازمت کی درخواستیں وصول نہیں کرتے اور نہ ہی سرکاری امتحانات یا نتائج جاری کرتے ہیں۔ امیدوار سرکاری اعلانات اور نتائج ہمیشہ fpsc.gov.pk، ppsc.gop.pk، fia.gov.pk اور متعلقہ بورڈز کی ویب سائٹس سے تصدیق کریں۔'
              )}
            </p>
          </div>

          <div>
            <h2 className="text-base font-extrabold text-[var(--ink)] mb-1">
              {t('3. Academic Content & Fair Use', '3. تعلیمی مواد اور منصفانہ استعمال')}
            </h2>
            <p className="m-0">
              {t(
                'Teachers and administrators must only publish accurate academic MCQs, study notes, and past paper references within their authorized standards. Automated scraping, spam submissions via Contact Us, or misuse of student accounts is prohibited.',
                'اساتذہ اور منتظمین صرف درست اور معیاری تعلیمی مواد شائع کرنے کے پابند ہیں۔ خودکار اسکریپنگ یا اکاؤنٹس کا غلط استعمال ممنوع ہے۔'
              )}
            </p>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <button type="button" onClick={() => onNavigate('privacy')} className="bb-btn gh sm">
              {t('Read Privacy Policy', 'پرائیویسی پالیسی پڑھیں')}
            </button>
            <button type="button" onClick={() => onNavigate('about')} className="bb-btn gh sm">
              {t('About BrainBuzzPakistan', 'ہمارا تعارف')}
            </button>
          </div>
        </div>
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
