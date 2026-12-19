import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyRound,
  LogOut,
  Save,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { AdminUserManagementSection } from '../components/AdminUserManagementSection';
import { PAYMENT_METHOD_OPTIONS } from '../components/StudentOnboardingForm';
import { ALL_GRADES, BOARDS, getGradesForBoard } from '../data/syllabusData';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { trBoard, trGrade, trRole, trStatus } from '../lib/i18n';
import {
  ALL_TEACHER_SECTIONS,
  TEACHER_SECTION_OPTIONS,
  type PageRoute,
  type PaymentMethod,
  type TeacherAccount,
  type TeacherSection,
} from '../types';

interface ProfilePageProps {
  onNavigate: (route: PageRoute) => void;
}

type AdminProfileSection = 'all' | 'profile' | 'teacher-setup' | 'user-management';

export const ProfilePage: React.FC<ProfilePageProps> = ({ onNavigate }) => {
  const {
    user,
    profile,
    isAdmin,
    accountStatus,
    isAccountApproved,
    updateMyProfile,
    sendUserPasswordReset,
    changeMyPassword,
    logout,
  } = useAuth();
  const {
    teacherAccounts,
    createTeacherAccount,
    updateTeacherAccount,
    deleteTeacherAccount,
  } = useData();
  const { theme, toggleTheme } = useTheme();
  const { setLang, isUrdu, t } = useLanguage();

  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [board, setBoard] = useState(profile?.board || 'Federal Board');
  const [grade, setGrade] = useState(profile?.grade || 'Grade 10');
  const [preferredLanguage, setPreferredLanguage] = useState<'English' | 'Urdu'>(
    profile?.preferredLanguage || 'English'
  );
  const [parentName, setParentName] = useState(profile?.parentName || '');
  const [parentEmail, setParentEmail] = useState(profile?.parentEmail || '');
  const [notifyParent, setNotifyParent] = useState(Boolean(profile?.notifyParent));
  const [schoolName, setSchoolName] = useState(profile?.schoolName || '');
  const [studentWhatsapp, setStudentWhatsapp] = useState(profile?.studentWhatsapp || '');
  const [guardianWhatsapp, setGuardianWhatsapp] = useState(profile?.guardianWhatsapp || '');
  const [sessionYear, setSessionYear] = useState(profile?.sessionYear || '2026-2027');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | ''>(
    profile?.paymentMethod || ''
  );
  const [paymentReference, setPaymentReference] = useState(profile?.paymentReference || '');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // Own password update state
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdMsg, setPwdMsg] = useState('');
  const [pwdErr, setPwdErr] = useState('');

  // Admin: Section Switcher
  const [adminSection, setAdminSection] = useState<AdminProfileSection>('all');

  // Admin: Create Teacher Account & Assign Standards state
  const [tName, setTName] = useState('');
  const [tEmail, setTEmail] = useState('');
  const [tStandards, setTStandards] = useState<string[]>(['Grade 9', 'Grade 10']);
  const [tBoards, setTBoards] = useState<string[]>([
    'Federal Board',
    'Sindh Board',
    'Punjab Board',
  ]);
  const [tSections, setTSections] = useState<TeacherSection[]>([...ALL_TEACHER_SECTIONS]);
  const [tMsg, setTMsg] = useState('');
  const [tError, setTError] = useState('');
  const [tSaving, setTSaving] = useState(false);

  // Admin: Edit existing teacher standards inline state
  const [editingTeacher, setEditingTeacher] = useState<TeacherAccount | null>(null);
  const [editTeacherStandards, setEditTeacherStandards] = useState<string[]>([]);
  const [editTeacherSections, setEditTeacherSections] = useState<TeacherSection[]>([
    ...ALL_TEACHER_SECTIONS,
  ]);

  const availableGrades = useMemo(() => getGradesForBoard(board), [board]);
  const hasPasswordProvider = Boolean(
    user?.providerData?.some((p) => p.providerId === 'password')
  );

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setBoard(profile.board);
      setGrade(profile.grade);
      setPreferredLanguage(profile.preferredLanguage || 'English');
      setParentName(profile.parentName || '');
      setParentEmail(profile.parentEmail || '');
      setNotifyParent(Boolean(profile.notifyParent));
      setSchoolName(profile.schoolName || '');
      setStudentWhatsapp(profile.studentWhatsapp || '');
      setGuardianWhatsapp(profile.guardianWhatsapp || '');
      setSessionYear(profile.sessionYear || '2026-2027');
      setPaymentMethod(profile.paymentMethod || '');
      setPaymentReference(profile.paymentReference || '');
    }
  }, [profile]);

  if (!user || !profile) {
    return (
      <section className="w-full px-4 sm:px-6 lg:px-10 py-12">
        <div className="bb-panel a max-w-md mx-auto text-center space-y-4">
          <h2 className="text-2xl font-extrabold">{t('Profile Settings', 'پروفائل سیٹنگز')}</h2>
          <p className="text-sm text-[var(--mut)]">
            {t(
              'Please sign in to manage your profile and language preferences.',
              'اپنی پروفائل اور زبان کی ترجیحات ترتیب دینے کے لیے سائن ان کریں۔'
            )}
          </p>
          <button type="button" onClick={() => onNavigate('login')} className="bb-btn">
            {t('Sign In →', 'سائن ان کریں ←')}
          </button>
        </div>
      </section>
    );
  }

  if (!isAccountApproved) {
    return (
      <section className="w-full px-4 sm:px-6 lg:px-10 py-12">
        <div className="bb-panel a max-w-md mx-auto text-center space-y-4">
          <h2 className="text-2xl font-extrabold">
            {accountStatus === 'hold'
              ? t('Account On Hold', 'اکاؤنٹ عارضی طور پر بند ہے')
              : t('Pending Admin Approval', 'ایڈمن کی منظوری درکار ہے')}
          </h2>
          <p className="text-sm text-[var(--mut)]">
            {accountStatus === 'hold'
              ? t(
                  'Your account is currently on hold. Contact an administrator for assistance.',
                  'آپ کا اکاؤنٹ فی الحال روکا ہوا ہے۔ مدد کے لیے ایڈمنسٹریٹر سے رابطہ کریں۔'
                )
              : t(
                  'Your account is awaiting administrator approval in Manage Users.',
                  'آپ کا اکاؤنٹ ایڈمنسٹریٹر کی منظوری کا منتظر ہے۔'
                )}
          </p>
          <button
            type="button"
            onClick={async () => {
              await logout();
              onNavigate('home');
            }}
            className="bb-btn gh sm"
          >
            <LogOut className="w-4 h-4" />
            <span>{t('Sign Out', 'لاگ آؤٹ')}</span>
          </button>
        </div>
      </section>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    try {
      const formCompleted =
        profile.role === 'student'
          ? Boolean(
              displayName.trim() &&
                grade.trim() &&
                schoolName.trim() &&
                studentWhatsapp.trim() &&
                parentName.trim() &&
                guardianWhatsapp.trim() &&
                sessionYear.trim() &&
                paymentMethod
            )
          : profile.studentFormCompleted;
      await updateMyProfile({
        displayName,
        board,
        grade,
        preferredLanguage,
        parentEmail,
        parentName,
        notifyParent,
        schoolName,
        studentWhatsapp,
        guardianWhatsapp,
        sessionYear,
        paymentMethod,
        paymentReference,
        studentFormCompleted: formCompleted,
      });
      setLang(preferredLanguage === 'Urdu' ? 'ur' : 'en');
      setStatusMsg(
        t('✓ Profile and language preferences saved.', '✓ پروفائل اور زبان کی ترجیحات محفوظ ہو گئیں۔')
      );
    } catch (err) {
      setStatusMsg(
        err instanceof Error ? err.message : t('Unable to save profile.', 'پروفائل محفوظ نہیں ہو سکی۔')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleChangeOwnPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg('');
    setPwdErr('');
    if (newPwd.length < 6) {
      setPwdErr(
        t('New password must be at least 6 characters.', 'نیا پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے۔')
      );
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdErr(
        t(
          'New password and confirmation do not match.',
          'نیا پاس ورڈ اور تصدیقی پاس ورڈ آپس میں مطابقت نہیں رکھتے۔'
        )
      );
      return;
    }
    setPwdSaving(true);
    try {
      await changeMyPassword(currentPwd, newPwd);
      setCurrentPwd('');
      setNewPwd('');
      setConfirmPwd('');
      setPwdMsg(t('✓ Password updated successfully.', '✓ پاس ورڈ کامیابی سے تبدیل ہو گیا۔'));
    } catch (err) {
      setPwdErr(
        err instanceof Error
          ? err.message
          : t('Failed to update password.', 'پاس ورڈ اپڈیٹ نہیں ہو سکا۔')
      );
    } finally {
      setPwdSaving(false);
    }
  };

  const handleSendOwnResetLink = async () => {
    setPwdMsg('');
    setPwdErr('');
    setPwdSaving(true);
    try {
      await sendUserPasswordReset(profile.email);
      setPwdMsg(
        t(
          `✓ Password reset link sent to ${profile.email}.`,
          `✓ پاس ورڈ ری سیٹ لنک ${profile.email} پر بھیج دیا گیا ہے۔`
        )
      );
    } catch (err) {
      setPwdErr(
        err instanceof Error
          ? err.message
          : t('Unable to send reset link.', 'ری سیٹ لنک بھیجنے میں ناکامی ہوئی۔')
      );
    } finally {
      setPwdSaving(false);
    }
  };

  const toggleItem = <T,>(item: T, list: T[], setter: (next: T[]) => void) => {
    if (list.includes(item)) setter(list.filter((i) => i !== item));
    else setter([...list, item]);
  };

  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setTMsg('');
    setTError('');
    setTSaving(true);
    try {
      await createTeacherAccount({
        email: tEmail,
        displayName: tName,
        allowedStandards: tStandards,
        allowedBoards: tBoards,
        allowedSections: tSections,
      });
      setTMsg(
        t(
          `✓ Teacher account created for ${tEmail.trim().toLowerCase()} with access to ${tStandards.join(', ')}.`,
          `✓ ${tEmail.trim().toLowerCase()} کے لیے ٹیچر اکاؤنٹ ${tStandards.map((g) => trGrade(g, true)).join('، ')} تک رسائی کے ساتھ بنا دیا گیا ہے۔`
        )
      );
      setTName('');
      setTEmail('');
    } catch (err) {
      setTError(
        err instanceof Error
          ? err.message
          : t('Failed to create teacher account.', 'ٹیچر اکاؤنٹ بنانے میں ناکامی ہوئی۔')
      );
    } finally {
      setTSaving(false);
    }
  };

  const handleSaveEditedTeacher = async () => {
    if (!editingTeacher || editTeacherStandards.length === 0) return;
    await updateTeacherAccount({
      email: editingTeacher.email,
      displayName: editingTeacher.displayName,
      allowedStandards: editTeacherStandards,
      allowedBoards: editingTeacher.allowedBoards,
      allowedSections: editTeacherSections,
      active: editingTeacher.active,
    });
    setEditingTeacher(null);
    setTMsg(
      t(
        `✓ Updated assigned standards & sections for ${editingTeacher.displayName}.`,
        `✓ ${editingTeacher.displayName} کے لیے تفویض کردہ جماعتیں اور سیکشنز اپڈیٹ ہو گئے۔`
      )
    );
  };

  const sectionLabelMap = new Map(
    TEACHER_SECTION_OPTIONS.map((s) => [s.id, isUrdu ? s.urduLabel : s.label])
  );

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-6 space-y-5 text-start">
      {isAdmin && (
        <div className="max-w-[1120px] mx-auto flex flex-wrap items-center justify-between gap-2 p-2 rounded-2xl border border-[var(--ln)] bg-[var(--surface)]">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', t('All Sections', 'تمام سیکشنز')],
                ['profile', t('Profile & Language', 'پروفائل اور زبان')],
                [
                  'teacher-setup',
                  t('Create Teacher & Standards', 'ٹیچر اکاؤنٹ اور جماعتیں'),
                ],
                [
                  'user-management',
                  t('User Management (Students, Teachers, Parents)', 'صارفین کا انتظام (طلباء، اساتذہ، والدین)'),
                ],
              ] as Array<[AdminProfileSection, string]>
            ).map(([secKey, label]) => (
              <button
                key={secKey}
                type="button"
                onClick={() => setAdminSection(secKey)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border-0 cursor-pointer transition-all ${
                  adminSection === secKey
                    ? 'bg-[var(--co)] text-white shadow-sm'
                    : 'bg-transparent text-[var(--mut)] hover:text-[var(--ink)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Personal Profile & Language Panel */}
      {(!isAdmin || adminSection === 'all' || adminSection === 'profile') && (
      <div className={`bb-panel a p-4 sm:p-5 ${isAdmin ? 'max-w-[1120px]' : 'max-w-[780px]'} mx-auto space-y-3`}>
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[var(--ln)]">
          <div>
            <div className="text-[11px] font-bold text-[var(--co)] uppercase tracking-wide">
              {t('Role:', 'کردار:')} {trRole(profile.role, isUrdu)} · {t('Status:', 'اسٹیٹس:')}{' '}
              {trStatus(accountStatus, isUrdu)}
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold m-0 mt-0.5">
              {isAdmin ? t('Admin', 'ایڈمن') : profile.displayName}
            </h1>
            {!isAdmin && (
              <p className="text-xs text-[var(--mut)] m-0" dir="ltr">
                {profile.email}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={async () => {
              await logout();
              onNavigate('home');
            }}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface-alt)] text-[var(--ink)] hover:border-[var(--co)] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t('Sign Out', 'لاگ آؤٹ')}</span>
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-2.5">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
              {t('Full Name', 'پورا نام')}
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
              maxLength={120}
              className="bb-input bb-input-sm h-9"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                {t('Primary Exam Board', 'بنیادی تعلیمی بورڈ')}
              </label>
              <select
                value={board}
                onChange={(e) => {
                  const nextBoard = e.target.value;
                  setBoard(nextBoard);
                  const nextGrades = getGradesForBoard(nextBoard);
                  if (!nextGrades.includes(grade)) {
                    setGrade(nextGrades[0] || 'General');
                  }
                }}
                className="bb-input bb-input-sm h-9"
              >
                {BOARDS.map((b) => (
                  <option key={b.name} value={b.name}>
                    {trBoard(b.name, isUrdu)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                {t('Class / Grade Level', 'جماعت / کلاس')}
              </label>
              <select value={grade} onChange={(e) => setGrade(e.target.value)} className="bb-input bb-input-sm h-9">
                {availableGrades.map((g) => (
                  <option key={g} value={g}>
                    {trGrade(g, isUrdu)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
              {t('Preferred Study Language', 'پسندیدہ تعلیمی زبان')}
            </label>
            <select
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value === 'Urdu' ? 'Urdu' : 'English')}
              className="bb-input bb-input-sm h-9"
            >
              <option value="English">{t('English', 'انگریزی (English)')}</option>
              <option value="Urdu">{t('Urdu (اردو)', 'اردو (Urdu)')}</option>
            </select>
          </div>

          {!isAdmin && (
          <div className="pt-2.5 border-t border-[var(--ln)] space-y-2.5">
            <h2 className="text-base font-extrabold m-0">
              {t('Student, Guardian & Payment Information', 'طالب علم، سرپرست اور ادائیگی کی معلومات')}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('School / College Name', 'اسکول / کالج کا نام')}
                </label>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder={t('e.g. Beaconhouse / Govt. High School', 'مثلاً گورنمنٹ ہائی اسکول')}
                  maxLength={150}
                  className="bb-input bb-input-sm h-9"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('Session Year', 'سیشن سال')}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={sessionYear}
                  onChange={(e) => setSessionYear(e.target.value)}
                  placeholder="2026-2027"
                  maxLength={30}
                  className="bb-input bb-input-sm h-9"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t("Student's WhatsApp No", 'طالب علم کا واٹس ایپ نمبر')}
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={studentWhatsapp}
                  onChange={(e) => setStudentWhatsapp(e.target.value)}
                  placeholder="+92 300 1234567"
                  maxLength={30}
                  className="bb-input bb-input-sm h-9"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t("Guardian's Name", 'والد / سرپرست کا نام')}
                </label>
                <input
                  type="text"
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  placeholder={t('e.g. Mr. Ahmed', 'مثلاً جناب احمد')}
                  maxLength={120}
                  className="bb-input bb-input-sm h-9"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t("Guardian's WhatsApp No", 'سرپرست کا واٹس ایپ نمبر')}
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={guardianWhatsapp}
                  onChange={(e) => setGuardianWhatsapp(e.target.value)}
                  placeholder="+92 300 7654321"
                  maxLength={30}
                  className="bb-input bb-input-sm h-9"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('Guardian / Parent Email Address', 'والدین کا ای میل پتہ')}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={parentEmail}
                  onChange={(e) => setParentEmail(e.target.value)}
                  placeholder="parent@example.com"
                  maxLength={256}
                  className="bb-input bb-input-sm h-9"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('Payment Method', 'ادائیگی کا طریقہ')}
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod | '')}
                  className="bb-input bb-input-sm h-9"
                >
                  <option value="">{t('Select Payment Method', 'ادائیگی کا طریقہ منتخب کریں')}</option>
                  {PAYMENT_METHOD_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {isUrdu ? opt.urduLabel : opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('Payment Account / Reference (Optional)', 'ادائیگی اکاؤنٹ / ریفرنس (اختیاری)')}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder={t('Account no / IBAN / Transaction ID', 'اکاؤنٹ نمبر / IBAN / ٹرانزیکشن ID')}
                  maxLength={100}
                  className="bb-input bb-input-sm h-9"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer text-xs font-bold">
              <input
                type="checkbox"
                checked={notifyParent}
                onChange={(e) => setNotifyParent(e.target.checked)}
                className="w-4 h-4 accent-[var(--ok)]"
              />
              <span>
                {t(
                  'Automatically email my parent/guardian whenever new quiz grades are posted',
                  'نئے کوئز نمبر شائع ہونے پر خودکار طور پر میرے والدین کو ای میل بھیجیں'
                )}
              </span>
            </label>
          </div>
          )}

          <div className="pt-2.5 border-t border-[var(--ln)] flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold">{t('Appearance Theme', 'ظاہری تھیم')}</div>
              <div className="text-[11px] text-[var(--mut)]">
                {theme === 'dark'
                  ? t('Currently using Dark Mode', 'اس وقت ڈارک موڈ فعال ہے')
                  : t('Currently using Light Mode', 'اس وقت لائٹ موڈ فعال ہے')}
              </div>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center h-8 px-3 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface-alt)] text-[var(--ink)] hover:border-[var(--co)] cursor-pointer"
            >
              {theme === 'dark'
                ? t('Switch to Light Mode', 'لائٹ موڈ میں تبدیل کریں')
                : t('Switch to Dark Mode', 'ڈارک موڈ میں تبدیل کریں')}
            </button>
          </div>

          {statusMsg && <p className="text-xs font-bold text-emerald-500 m-0">{statusMsg}</p>}

          <div className="pt-1">
            <button type="submit" disabled={saving} className="bb-btn sm">
              <Save className="w-4 h-4" />
              <span>
                {saving
                  ? t('Saving...', 'محفوظ ہو رہا ہے...')
                  : t('Save Profile', 'پروفائل محفوظ کریں')}
              </span>
            </button>
          </div>
        </form>

        {/* Account Password Security */}
        <div className="pt-3 border-t border-[var(--ln)] space-y-2.5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[var(--sk)]" />
              <h2 className="text-sm font-extrabold m-0">
                {t('Password & Security', 'پاس ورڈ اور سیکیورٹی')}
              </h2>
            </div>
            <button
              type="button"
              onClick={handleSendOwnResetLink}
              disabled={pwdSaving}
              className="inline-flex items-center h-8 px-3 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface-alt)] text-[var(--ink)] hover:border-[var(--co)] cursor-pointer disabled:opacity-60"
            >
              {t('Send Password Reset Email', 'پاس ورڈ ری سیٹ ای میل بھیجیں')}
            </button>
          </div>

          {hasPasswordProvider && (
            <form onSubmit={handleChangeOwnPassword} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('Current Password', 'موجودہ پاس ورڈ')}
                </label>
                <input
                  type="password"
                  required
                  value={currentPwd}
                  onChange={(e) => setCurrentPwd(e.target.value)}
                  className="bb-input bb-input-sm h-9"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('New Password', 'نیا پاس ورڈ')}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  className="bb-input bb-input-sm h-9"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('Confirm New', 'نئے کی تصدیق')}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPwd}
                  onChange={(e) => setConfirmPwd(e.target.value)}
                  className="bb-input bb-input-sm h-9"
                />
              </div>
              <button type="submit" disabled={pwdSaving} className="bb-btn te sm h-9">
                {pwdSaving
                  ? t('Updating...', 'اپڈیٹ ہو رہا ہے...')
                  : t('Update Password', 'پاس ورڈ تبدیل کریں')}
              </button>
            </form>
          )}

          {pwdErr && <p className="text-xs font-bold text-rose-500 m-0">{pwdErr}</p>}
          {pwdMsg && <p className="text-xs font-bold text-emerald-500 m-0">{pwdMsg}</p>}
        </div>
      </div>
      )}

      {/* ADMIN SECTION 1: CREATE TEACHER ACCOUNT & ASSIGN STANDARDS */}
      {isAdmin && (adminSection === 'all' || adminSection === 'teacher-setup') && (
        <div className="max-w-[1120px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form onSubmit={handleCreateTeacher} className="bb-panel a lg:col-span-6 p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center gap-2 pb-2 border-b border-[var(--ln)]">
              <UserPlus className="w-4 h-4 text-[var(--co)] shrink-0" />
              <h2 className="text-lg font-extrabold m-0">
                {t(
                  'Create Teacher Account & Assign Standards',
                  'ٹیچر اکاؤنٹ بنائیں اور جماعتیں مقرر کریں'
                )}
              </h2>
            </div>
            <p className="text-xs text-[var(--mut)] m-0">
              {t(
                "Enter the teacher's Google email and tick which standards/grades and sections they are authorized to manage. When they sign in, their Teacher dashboard activates automatically.",
                'استاد کا گوگل ای میل درج کریں اور وہ جماعتیں و سیکشنز منتخب کریں جن کے لیے وہ سوالات شامل کر سکیں۔ سائن ان کرنے پر ان کا ٹیچر ڈیش بورڈ خودکار فعال ہو جائے گا۔'
              )}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('Teacher Full Name', 'استاد کا پورا نام')}
                </label>
                <input
                  type="text"
                  required
                  value={tName}
                  onChange={(e) => setTName(e.target.value)}
                  placeholder={t('e.g. Prof. Ayesha Khan', 'مثلاً پروفیسر عائشہ خان')}
                  className="bb-input bb-input-sm h-9"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('Teacher Google Email', 'استاد کا گوگل ای میل')}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  required
                  value={tEmail}
                  onChange={(e) => setTEmail(e.target.value)}
                  placeholder="teacher@gmail.com"
                  className="bb-input bb-input-sm h-9"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold uppercase tracking-wide text-[var(--mut)]">
                  {t(
                    `Assign Standards / Grades (${tStandards.length} selected)`,
                    `جماعتیں تفویض کریں (${tStandards.length} منتخب)`
                  )}
                </label>
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setTStandards([...ALL_GRADES])}
                    className="font-bold text-[var(--te)] bg-transparent border-0 cursor-pointer p-0"
                  >
                    {t('Select All', 'سب منتخب کریں')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTStandards([])}
                    className="font-bold text-[var(--mut)] bg-transparent border-0 cursor-pointer p-0"
                  >
                    {t('Clear', 'صاف کریں')}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-2.5 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] max-h-[190px] overflow-y-auto">
                {ALL_GRADES.map((std) => (
                  <label
                    key={std}
                    className="flex items-center gap-2 text-xs font-semibold cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={tStandards.includes(std)}
                      onChange={() => toggleItem(std, tStandards, setTStandards)}
                      className="w-3.5 h-3.5 accent-[var(--co)]"
                    />
                    <span>{trGrade(std, isUrdu)}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                {t('Allowed Boards', 'مجاز تعلیمی بورڈز')}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {BOARDS.map((b) => {
                  const checked = tBoards.includes(b.name);
                  return (
                    <label
                      key={b.name}
                      className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg border border-[var(--ln)] bg-[var(--surface-alt)] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleItem(b.name, tBoards, setTBoards)}
                        className="w-3.5 h-3.5 accent-[var(--te)]"
                      />
                      <span>{isUrdu ? trBoard(b.name, true) : b.shortName}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                {t(
                  `Allowed Studio Sections (${tSections.length}/5)`,
                  `مجاز اسٹوڈیو سیکشنز (${tSections.length}/5)`
                )}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {TEACHER_SECTION_OPTIONS.map((sec) => {
                  const checked = tSections.includes(sec.id);
                  return (
                    <label
                      key={sec.id}
                      className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg border border-[var(--ln)] bg-[var(--surface-alt)] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          toggleItem(sec.id, tSections, (next) =>
                            setTSections(next as TeacherSection[])
                          )
                        }
                        className="w-3.5 h-3.5 accent-[var(--co)]"
                      />
                      <span>{isUrdu ? sec.urduLabel : sec.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {tError && <p className="text-xs font-bold text-rose-500 m-0">{tError}</p>}
            {tMsg && <p className="text-xs font-bold text-emerald-500 m-0">{tMsg}</p>}

            <button type="submit" disabled={tSaving} className="bb-btn sm">
              <ShieldCheck className="w-4 h-4" />
              <span>
                {tSaving
                  ? t('Creating Account...', 'اکاؤنٹ بنایا جا رہا ہے...')
                  : t('Create Teacher & Assign Standards', 'ٹیچر بنائیں اور جماعتیں مقرر کریں')}
              </span>
            </button>
          </form>

          {/* Existing Teacher Accounts List */}
          <div className="bb-panel a lg:col-span-6 p-4 sm:p-5 space-y-2.5">
            <div className="pb-2 border-b border-[var(--ln)]">
              <h2 className="text-lg font-extrabold m-0">
                {t(
                  `Teacher Accounts & Assigned Standards (${teacherAccounts.length})`,
                  `ٹیچر اکاؤنٹس اور تفویض کردہ جماعتیں (${teacherAccounts.length})`
                )}
              </h2>
            </div>
            {teacherAccounts.length === 0 ? (
              <p className="text-xs text-[var(--mut)] m-0">
                {t(
                  'No teacher accounts created yet. Use the form to create a teacher account and assign their standards.',
                  'ابھی کوئی ٹیچر اکاؤنٹ نہیں بنایا گیا۔ نیا اکاؤنٹ بنانے اور جماعتیں تفویض کرنے کے لیے فارم استعمال کریں۔'
                )}
              </p>
            ) : (
              <div className="space-y-2 max-h-[460px] overflow-y-auto pe-1">
                {teacherAccounts.map((acc) => (
                  <div
                    key={acc.email}
                    className="p-2.5 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-1.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-sm">{acc.displayName}</div>
                        <div className="text-xs text-[var(--mut)]" dir="ltr">
                          {acc.email}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTeacher(acc);
                            setEditTeacherStandards([...acc.allowedStandards]);
                            setEditTeacherSections(
                              acc.allowedSections?.length
                                ? [...acc.allowedSections]
                                : [...ALL_TEACHER_SECTIONS]
                            );
                          }}
                          className="inline-flex items-center h-7 px-2.5 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--co)] cursor-pointer"
                        >
                          {t('Edit Rights', 'اختیارات میں ترمیم')}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTeacherAccount(acc.email)}
                          aria-label={t('Delete teacher account', 'ٹیچر اکاؤنٹ حذف کریں')}
                          className="inline-flex items-center justify-center h-7 px-2 rounded-lg bg-rose-500/15 text-rose-500 border-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="text-[11px] text-[var(--te)] font-semibold">
                      {t('Standards:', 'جماعتیں:')}{' '}
                      {acc.allowedStandards.map((g) => trGrade(g, isUrdu)).join('، ')}
                      {acc.allowedSections?.length
                        ? ` · ${t('Sections:', 'سیکشنز:')} ${acc.allowedSections
                            .map((id) => sectionLabelMap.get(id) || id)
                            .join('، ')}`
                        : ''}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {editingTeacher && (
              <div className="p-3 rounded-xl border border-[var(--co)] bg-[var(--surface)] space-y-2.5">
                <div className="font-bold text-xs uppercase tracking-wide text-[var(--co)]">
                  {t(
                    `Edit Rights & Standards for ${editingTeacher.displayName}`,
                    `${editingTeacher.displayName} کے اختیارات اور جماعتیں تبدیل کریں`
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {TEACHER_SECTION_OPTIONS.map((sec) => (
                    <label
                      key={sec.id}
                      className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={editTeacherSections.includes(sec.id)}
                        onChange={() =>
                          toggleItem(sec.id, editTeacherSections, (next) =>
                            setEditTeacherSections(next as TeacherSection[])
                          )
                        }
                        className="w-3.5 h-3.5 accent-[var(--te)]"
                      />
                      <span>{isUrdu ? sec.urduLabel : sec.label}</span>
                    </label>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2 max-h-[160px] overflow-y-auto p-2 rounded-lg border border-[var(--ln)] bg-[var(--surface-alt)]">
                  {ALL_GRADES.map((std) => (
                    <label
                      key={std}
                      className="flex items-center gap-2 text-xs font-semibold cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={editTeacherStandards.includes(std)}
                        onChange={() =>
                          toggleItem(std, editTeacherStandards, setEditTeacherStandards)
                        }
                        className="w-3.5 h-3.5 accent-[var(--co)]"
                      />
                      <span>{trGrade(std, isUrdu)}</span>
                    </label>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={handleSaveEditedTeacher} className="bb-btn sm">
                    {t('Save Rights', 'اختیارات محفوظ کریں')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingTeacher(null)}
                    className="bb-btn gh sm"
                  >
                    {t('Cancel', 'منسوخ کریں')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ADMIN SECTION 2: USER MANAGEMENT (Students, Teachers, Parents) */}
      {isAdmin && (adminSection === 'all' || adminSection === 'user-management') && (
        <div className="max-w-[1120px] mx-auto">
          <AdminUserManagementSection />
        </div>
      )}
    </section>
  );
};
