import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  KeyRound,
  LogOut,
  PauseCircle,
  Save,
  Search,
  Shield,
  SlidersHorizontal,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { ALL_GRADES, BOARDS, getGradesForBoard } from '../data/syllabusData';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { trBoard, trGrade, trRole, trStatus } from '../lib/i18n';
import {
  ALL_TEACHER_SECTIONS,
  TEACHER_SECTION_OPTIONS,
  type AccountStatus,
  type PageRoute,
  type TeacherSection,
  type UserProfile,
  type UserRole,
} from '../types';

interface ProfilePageProps {
  onNavigate: (route: PageRoute) => void;
}

type UserFilter = 'all' | 'pending' | 'approved' | 'hold' | 'teacher' | 'parent' | 'student';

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
  const { allUsers, updateUserManagement, deleteManagedUser, refreshData } = useData();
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
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // Own password update state
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdMsg, setPwdMsg] = useState('');
  const [pwdErr, setPwdErr] = useState('');

  // Admin: Manage Users state
  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState<UserFilter>('all');
  const [adminMsg, setAdminMsg] = useState('');
  const [adminErr, setAdminErr] = useState('');
  const [adminBusyUid, setAdminBusyUid] = useState<string | null>(null);
  const [confirmDeleteUid, setConfirmDeleteUid] = useState<string | null>(null);

  // Admin: inline rights & role editor state
  const [editingUid, setEditingUid] = useState<string | null>(null);
  const [editRole, setEditRole] = useState<UserRole>('student');
  const [editStatus, setEditStatus] = useState<AccountStatus>('approved');
  const [editSections, setEditSections] = useState<TeacherSection[]>([...ALL_TEACHER_SECTIONS]);
  const [editBoards, setEditBoards] = useState<string[]>(['All Boards']);
  const [editStandards, setEditStandards] = useState<string[]>(['Grade 9', 'Grade 10']);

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
    }
  }, [profile]);

  const userCounts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let hold = 0;
    let teachers = 0;
    allUsers.forEach((u) => {
      const st = u.status || 'approved';
      if (st === 'pending') pending += 1;
      else if (st === 'hold') hold += 1;
      else approved += 1;
      if (u.role === 'teacher') teachers += 1;
    });
    return { total: allUsers.length, pending, approved, hold, teachers };
  }, [allUsers]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return allUsers.filter((u) => {
      const st = u.status || 'approved';
      if (userFilter === 'pending' && st !== 'pending') return false;
      if (userFilter === 'approved' && st !== 'approved') return false;
      if (userFilter === 'hold' && st !== 'hold') return false;
      if (userFilter === 'teacher' && u.role !== 'teacher') return false;
      if (userFilter === 'parent' && u.role !== 'parent') return false;
      if (userFilter === 'student' && u.role !== 'student') return false;
      if (!q) return true;
      return (
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        (u.requestedRole || '').toLowerCase().includes(q)
      );
    });
  }, [allUsers, userSearch, userFilter]);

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
      await updateMyProfile({
        displayName,
        board,
        grade,
        preferredLanguage,
        parentEmail,
        parentName,
        notifyParent,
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

  const openUserRightsEditor = (u: UserProfile) => {
    if (editingUid === u.uid) {
      setEditingUid(null);
      return;
    }
    setEditingUid(u.uid);
    const defaultRole: UserRole =
      u.role === 'student' && u.requestedRole && u.status === 'pending'
        ? u.requestedRole
        : u.role;
    setEditRole(defaultRole);
    setEditStatus(u.status || 'approved');
    setEditSections(
      u.allowedSections && u.allowedSections.length > 0
        ? [...u.allowedSections]
        : [...ALL_TEACHER_SECTIONS]
    );
    setEditBoards(
      u.allowedBoards && u.allowedBoards.length > 0 ? [...u.allowedBoards] : ['All Boards']
    );
    setEditStandards(
      u.allowedStandards && u.allowedStandards.length > 0
        ? [...u.allowedStandards]
        : ['Grade 9', 'Grade 10']
    );
    setAdminMsg('');
    setAdminErr('');
  };

  const toggleItem = <T,>(item: T, list: T[], setter: (next: T[]) => void) => {
    if (list.includes(item)) setter(list.filter((i) => i !== item));
    else setter([...list, item]);
  };

  const handleQuickApprove = async (u: UserProfile) => {
    setAdminMsg('');
    setAdminErr('');
    setAdminBusyUid(u.uid);
    try {
      const targetRole: UserRole =
        u.role === 'student' && u.requestedRole ? u.requestedRole : u.role;
      await updateUserManagement({
        uid: u.uid,
        role: targetRole,
        status: 'approved',
        allowedStandards:
          targetRole === 'teacher'
            ? u.allowedStandards?.length
              ? u.allowedStandards
              : ['Grade 9', 'Grade 10']
            : u.allowedStandards || [],
        allowedBoards:
          targetRole === 'teacher'
            ? u.allowedBoards?.length
              ? u.allowedBoards
              : ['All Boards']
            : u.allowedBoards || [],
        allowedSections:
          targetRole === 'teacher'
            ? u.allowedSections?.length
              ? u.allowedSections
              : [...ALL_TEACHER_SECTIONS]
            : u.allowedSections || [],
      });
      setAdminMsg(
        t(
          `✓ Approved ${u.displayName} as ${targetRole}.`,
          `✓ ${u.displayName} کو بطور ${trRole(targetRole, true)} منظور کر لیا گیا۔`
        )
      );
    } catch (err) {
      setAdminErr(
        err instanceof Error ? err.message : t('Unable to approve user.', 'صارف کو منظور نہیں کیا جا سکا۔')
      );
    } finally {
      setAdminBusyUid(null);
    }
  };

  const handleQuickHold = async (u: UserProfile) => {
    setAdminMsg('');
    setAdminErr('');
    if (u.uid === user.uid) {
      setAdminErr(
        t(
          'You cannot put your own active admin account on hold.',
          'آپ اپنا فعال ایڈمن اکاؤنٹ ہولڈ پر نہیں رکھ سکتے۔'
        )
      );
      return;
    }
    setAdminBusyUid(u.uid);
    try {
      await updateUserManagement({
        uid: u.uid,
        role: u.role,
        status: 'hold',
        allowedStandards: u.allowedStandards,
        allowedBoards: u.allowedBoards,
        allowedSections: u.allowedSections,
      });
      setAdminMsg(
        t(
          `✓ Account for ${u.displayName} placed On Hold.`,
          `✓ ${u.displayName} کا اکاؤنٹ ہولڈ پر کر دیا گیا۔`
        )
      );
    } catch (err) {
      setAdminErr(
        err instanceof Error ? err.message : t('Unable to hold user.', 'صارف کو ہولڈ نہیں کیا جا سکا۔')
      );
    } finally {
      setAdminBusyUid(null);
    }
  };

  const handleAdminResetPassword = async (u: UserProfile) => {
    setAdminMsg('');
    setAdminErr('');
    setAdminBusyUid(u.uid);
    try {
      await sendUserPasswordReset(u.email);
      setAdminMsg(
        t(
          `✓ Password reset email dispatched to ${u.email}.`,
          `✓ پاس ورڈ ری سیٹ ای میل ${u.email} پر بھیج دی گئی۔`
        )
      );
    } catch (err) {
      setAdminErr(
        err instanceof Error
          ? err.message
          : t('Unable to send password reset email.', 'پاس ورڈ ری سیٹ ای میل نہیں بھیجی جا سکی۔')
      );
    } finally {
      setAdminBusyUid(null);
    }
  };

  const handleSaveUserRights = async (u: UserProfile) => {
    setAdminMsg('');
    setAdminErr('');
    if (editRole === 'teacher' && editStandards.length === 0) {
      setAdminErr(
        t(
          'Select at least one Class / Standard for a teacher account.',
          'ٹیچر اکاؤنٹ کے لیے کم از کم ایک جماعت منتخب کریں۔'
        )
      );
      return;
    }
    if (editRole === 'teacher' && editSections.length === 0) {
      setAdminErr(
        t(
          'Select at least one Studio Section this teacher can manage.',
          'کم از کم ایک اسٹوڈیو سیکشن منتخب کریں جسے یہ ٹیچر سنبھال سکے۔'
        )
      );
      return;
    }
    if (u.uid === user.uid && editStatus === 'hold') {
      setAdminErr(
        t(
          'You cannot put your own active admin account on hold.',
          'آپ اپنا فعال ایڈمن اکاؤنٹ ہولڈ پر نہیں رکھ سکتے۔'
        )
      );
      return;
    }
    setAdminBusyUid(u.uid);
    try {
      await updateUserManagement({
        uid: u.uid,
        role: editRole,
        status: editStatus,
        allowedStandards: editRole === 'teacher' ? editStandards : [],
        allowedBoards: editRole === 'teacher' ? editBoards : [],
        allowedSections: editRole === 'teacher' ? editSections : [],
      });
      setEditingUid(null);
      setAdminMsg(
        t(
          `✓ Saved role, status, and permissions for ${u.displayName}.`,
          `✓ ${u.displayName} کے لیے کردار، اسٹیٹس اور اختیارات محفوظ ہو گئے۔`
        )
      );
    } catch (err) {
      setAdminErr(
        err instanceof Error
          ? err.message
          : t('Unable to update user rights.', 'صارف کے اختیارات اپڈیٹ نہیں ہو سکے۔')
      );
    } finally {
      setAdminBusyUid(null);
    }
  };

  const handleConfirmDeleteUser = async (u: UserProfile) => {
    setAdminMsg('');
    setAdminErr('');
    setAdminBusyUid(u.uid);
    try {
      await deleteManagedUser(u);
      setConfirmDeleteUid(null);
      setEditingUid(null);
      setAdminMsg(
        t(
          `✓ Deleted user record for ${u.displayName} (${u.email}).`,
          `✓ ${u.displayName} (${u.email}) کا ریکارڈ حذف کر دیا گیا۔`
        )
      );
    } catch (err) {
      setAdminErr(
        err instanceof Error ? err.message : t('Unable to delete user.', 'صارف حذف نہیں ہو سکا۔')
      );
    } finally {
      setAdminBusyUid(null);
    }
  };

  const sectionLabelMap = new Map(
    TEACHER_SECTION_OPTIONS.map((s) => [s.id, isUrdu ? s.urduLabel : s.label])
  );

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-8 text-start">
      {/* Personal Profile & Language Panel */}
      <div className="bb-panel a max-w-[780px] mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[var(--ln)]">
          <div>
            <div className="text-xs font-bold text-[var(--co)] uppercase tracking-wider">
              {t('Role:', 'کردار:')} {trRole(profile.role, isUrdu)} · {t('Status:', 'اسٹیٹس:')}{' '}
              {trStatus(accountStatus, isUrdu)}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">{profile.displayName}</h1>
            <p className="text-xs text-[var(--mut)]" dir="ltr">
              {profile.email}
            </p>
          </div>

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

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-bold mb-1.5">{t('Full Name', 'پورا نام')}</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
              maxLength={120}
              className="bb-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold mb-1.5">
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
                className="bb-input"
              >
                {BOARDS.map((b) => (
                  <option key={b.name} value={b.name}>
                    {trBoard(b.name, isUrdu)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold mb-1.5">
                {t('Class / Grade Level', 'جماعت / کلاس')}
              </label>
              <select value={grade} onChange={(e) => setGrade(e.target.value)} className="bb-input">
                {availableGrades.map((g) => (
                  <option key={g} value={g}>
                    {trGrade(g, isUrdu)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold mb-1.5">
              {t('Preferred Study Language', 'پسندیدہ تعلیمی زبان')}
            </label>
            <select
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value === 'Urdu' ? 'Urdu' : 'English')}
              className="bb-input"
            >
              <option value="English">{t('English', 'انگریزی (English)')}</option>
              <option value="Urdu">{t('Urdu (اردو)', 'اردو (Urdu)')}</option>
            </select>
          </div>

          <div className="pt-3 border-t border-[var(--ln)] space-y-4">
            <h2 className="text-lg font-extrabold">
              {t('Parent / Guardian Email Notifications', 'والدین / سرپرست ای میل اطلاعات')}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold mb-1.5">
                  {t('Parent Name', 'والد / سرپرست کا نام')}
                </label>
                <input
                  type="text"
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  placeholder={t('e.g. Mr. Ahmed', 'مثلاً جناب احمد')}
                  maxLength={120}
                  className="bb-input"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1.5">
                  {t('Parent Email Address', 'والدین کا ای میل پتہ')}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={parentEmail}
                  onChange={(e) => setParentEmail(e.target.value)}
                  placeholder="parent@example.com"
                  maxLength={256}
                  className="bb-input"
                />
              </div>
            </div>

            <label className="flex items-center gap-3 cursor-pointer text-sm font-semibold">
              <input
                type="checkbox"
                checked={notifyParent}
                onChange={(e) => setNotifyParent(e.target.checked)}
                className="w-5 h-5 accent-[var(--ok)]"
              />
              <span>
                {t(
                  'Automatically email my parent/guardian whenever new quiz grades are posted',
                  'نئے کوئز نمبر شائع ہونے پر خودکار طور پر میرے والدین کو ای میل بھیجیں'
                )}
              </span>
            </label>
          </div>

          <div className="pt-3 border-t border-[var(--ln)] flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold">{t('Appearance Theme', 'ظاہری تھیم')}</div>
              <div className="text-xs text-[var(--mut)]">
                {theme === 'dark'
                  ? t('Currently using Dark Mode', 'اس وقت ڈارک موڈ فعال ہے')
                  : t('Currently using Light Mode', 'اس وقت لائٹ موڈ فعال ہے')}
              </div>
            </div>
            <button type="button" onClick={toggleTheme} className="bb-btn gh sm">
              {theme === 'dark'
                ? t('Switch to Light Mode', 'لائٹ موڈ میں تبدیل کریں')
                : t('Switch to Dark Mode', 'ڈارک موڈ میں تبدیل کریں')}
            </button>
          </div>

          {statusMsg && <p className="text-sm font-bold text-emerald-500">{statusMsg}</p>}

          <div className="pt-2">
            <button type="submit" disabled={saving} className="bb-btn">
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
        <div className="pt-5 border-t border-[var(--ln)] space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[var(--sk)]" />
              <h2 className="text-base font-extrabold m-0">
                {t('Password & Security', 'پاس ورڈ اور سیکیورٹی')}
              </h2>
            </div>
            <button
              type="button"
              onClick={handleSendOwnResetLink}
              disabled={pwdSaving}
              className="bb-btn gh sm text-xs"
            >
              {t('Send Password Reset Email', 'پاس ورڈ ری سیٹ ای میل بھیجیں')}
            </button>
          </div>

          {hasPasswordProvider && (
            <form onSubmit={handleChangeOwnPassword} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
              <div>
                <label className="block text-xs font-bold mb-1">
                  {t('Current Password', 'موجودہ پاس ورڈ')}
                </label>
                <input
                  type="password"
                  required
                  value={currentPwd}
                  onChange={(e) => setCurrentPwd(e.target.value)}
                  className="bb-input text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">
                  {t('New Password', 'نیا پاس ورڈ')}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  className="bb-input text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">
                  {t('Confirm New', 'نئے کی تصدیق')}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPwd}
                  onChange={(e) => setConfirmPwd(e.target.value)}
                  className="bb-input text-xs"
                />
              </div>
              <button type="submit" disabled={pwdSaving} className="bb-btn te sm">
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

      {/* ADMIN SECTION: MANAGE USERS (Approve, Hold, Delete, Password Reset, Teacher Section Rights) */}
      {isAdmin && (
        <div className="bb-panel a max-w-[1120px] mx-auto space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[var(--ln)]">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
                <Shield className="w-4 h-4" />
                <span>{t('Administrator Control', 'ایڈمنسٹریٹر کنٹرول')}</span>
              </div>
              <h2 className="text-2xl font-extrabold m-0 flex items-center gap-2">
                <Users className="w-6 h-6 text-[var(--te)]" />
                <span>
                  {t(
                    'Manage Users & Teacher Section Rights',
                    'صارفین کا انتظام اور ٹیچر سیکشن اختیارات'
                  )}
                </span>
              </h2>
              <p className="text-xs text-[var(--mut)] m-0">
                {t(
                  'Approve pending registrations, hold or delete accounts, send password resets, and assign exact Studio sections, boards, and grades teachers can manage.',
                  'زیر التواء رجسٹریشن منظور کریں، اکاؤنٹس ہولڈ یا حذف کریں، پاس ورڈ ری سیٹ بھیجیں اور اساتذہ کے لیے اسٹوڈیو سیکشنز، بورڈز اور جماعتیں مقرر کریں۔'
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void refreshData()}
              className="bb-btn gh sm"
            >
              {t('Refresh Users', 'فہرست تازہ کریں')}
            </button>
          </div>

          {/* Overview Counters */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="p-3 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)]">
              <div className="text-[11px] font-bold text-[var(--mut)]">{t('Total Users', 'کل صارفین')}</div>
              <div className="text-xl font-extrabold tabular-nums">{userCounts.total}</div>
            </div>
            <div className="p-3 rounded-2xl border border-amber-500/40 bg-amber-500/10">
              <div className="text-[11px] font-bold text-amber-500">
                {t('Pending Approval', 'منظوری کے منتظر')}
              </div>
              <div className="text-xl font-extrabold tabular-nums text-amber-500">{userCounts.pending}</div>
            </div>
            <div className="p-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10">
              <div className="text-[11px] font-bold text-emerald-500">{t('Approved', 'منظور شدہ')}</div>
              <div className="text-xl font-extrabold tabular-nums text-emerald-500">{userCounts.approved}</div>
            </div>
            <div className="p-3 rounded-2xl border border-rose-500/40 bg-rose-500/10">
              <div className="text-[11px] font-bold text-rose-500">{t('On Hold', 'روکے گئے')}</div>
              <div className="text-xl font-extrabold tabular-nums text-rose-500">{userCounts.hold}</div>
            </div>
            <div className="p-3 rounded-2xl border border-[var(--te)]/40 bg-[var(--te)]/10">
              <div className="text-[11px] font-bold text-[var(--te)]">{t('Teachers', 'اساتذہ')}</div>
              <div className="text-xl font-extrabold tabular-nums text-[var(--te)]">{userCounts.teachers}</div>
            </div>
          </div>

          {/* Search & Filter Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[230px]">
              <Search className="w-4 h-4 text-[var(--mut)] absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder={t(
                  'Search users by name, email, or role...',
                  'نام، ای میل یا کردار سے صارف تلاش کریں...'
                )}
                className="bb-input text-sm ps-9"
              />
            </div>

            <div className="inline-flex flex-wrap gap-1 p-1 rounded-full" style={{ background: 'var(--track)' }}>
              {(
                [
                  ['all', t('All', 'سب')],
                  ['pending', `${t('Pending', 'زیر التواء')} (${userCounts.pending})`],
                  ['approved', t('Approved', 'منظور شدہ')],
                  ['hold', `${t('Hold', 'ہولڈ')} (${userCounts.hold})`],
                  ['teacher', t('Teachers', 'اساتذہ')],
                  ['parent', t('Parents', 'والدین')],
                  ['student', t('Students', 'طلباء')],
                ] as Array<[UserFilter, string]>
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setUserFilter(key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border-0 cursor-pointer transition-all ${
                    userFilter === key
                      ? 'bg-[var(--surface)] text-[var(--co)] shadow-sm'
                      : 'bg-transparent text-[var(--mut)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {adminErr && (
            <div className="p-3 rounded-xl border border-rose-500/40 bg-rose-500/10 text-xs font-bold text-rose-500">
              {adminErr}
            </div>
          )}
          {adminMsg && (
            <div className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs font-bold text-emerald-500">
              {adminMsg}
            </div>
          )}

          {/* User Rows */}
          {filteredUsers.length === 0 ? (
            <p className="text-sm text-[var(--mut)] py-6 text-center m-0">
              {t('No users match the selected filter.', 'منتخب فلٹر کے مطابق کوئی صارف نہیں ملا۔')}
            </p>
          ) : (
            <div className="space-y-3">
              {filteredUsers.map((u) => {
                const st: AccountStatus = u.status || 'approved';
                const isSelf = u.uid === user.uid;
                const isEditingThis = editingUid === u.uid;
                const isConfirmingDelete = confirmDeleteUid === u.uid;
                const busy = adminBusyUid === u.uid;

                return (
                  <div
                    key={u.uid}
                    className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1 min-w-[240px] flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-extrabold text-base">{u.displayName}</span>
                          <span className="text-[11px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-[var(--surface)] border border-[var(--ln)] text-[var(--co)]">
                            {trRole(u.role, isUrdu)}
                          </span>
                          {u.requestedRole && u.requestedRole !== u.role && (
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-500">
                              {t('Requested:', 'درخواست کردہ:')} {trRole(u.requestedRole, isUrdu)}
                            </span>
                          )}
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md ${
                              st === 'approved'
                                ? 'bg-emerald-500/15 text-emerald-500'
                                : st === 'hold'
                                ? 'bg-rose-500/15 text-rose-500'
                                : 'bg-amber-500/15 text-amber-500'
                            }`}
                          >
                            {st === 'approved' ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : st === 'hold' ? (
                              <PauseCircle className="w-3 h-3" />
                            ) : (
                              <Clock className="w-3 h-3" />
                            )}
                            <span>{trStatus(st, isUrdu)}</span>
                          </span>
                          {isSelf && (
                            <span className="text-[11px] font-bold text-[var(--te)]">
                              {t('(You)', '(آپ)')}
                            </span>
                          )}
                        </div>

                        <div className="text-xs text-[var(--mut)]">
                          <span dir="ltr">{u.email}</span> · {trBoard(u.board, isUrdu)} ·{' '}
                          {trGrade(u.grade, isUrdu)}
                        </div>

                        {u.role === 'teacher' && (
                          <div className="text-xs text-[var(--te)] font-semibold space-y-0.5 pt-1">
                            <div>
                              {t('Sections:', 'سیکشنز:')}{' '}
                              {u.allowedSections?.length
                                ? u.allowedSections
                                    .map((secId) => sectionLabelMap.get(secId) || secId)
                                    .join('، ')
                                : t('All Studio Sections', 'تمام اسٹوڈیو سیکشنز')}
                            </div>
                            <div>
                              {t('Grades:', 'جماعتیں:')}{' '}
                              {u.allowedStandards?.length
                                ? u.allowedStandards.map((g) => trGrade(g, isUrdu)).join('، ')
                                : t('Unassigned', 'غیر تفویض کردہ')}{' '}
                              · {t('Boards:', 'بورڈز:')}{' '}
                              {u.allowedBoards?.length
                                ? u.allowedBoards
                                    .map((b) =>
                                      b === 'All Boards' ? t('All Boards', 'تمام بورڈز') : trBoard(b, isUrdu)
                                    )
                                    .join('، ')
                                : t('All Boards', 'تمام بورڈز')}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Quick Action Buttons */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {st !== 'approved' && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleQuickApprove(u)}
                            className="bb-btn te sm text-xs py-1.5 px-3"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>{t('Approve', 'منظور کریں')}</span>
                          </button>
                        )}

                        {st !== 'hold' && !isSelf && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleQuickHold(u)}
                            className="bb-btn gh sm text-xs py-1.5 px-3 text-amber-500 border-amber-500/40"
                          >
                            <PauseCircle className="w-3.5 h-3.5" />
                            <span>{t('Hold', 'ہولڈ کریں')}</span>
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => openUserRightsEditor(u)}
                          className="bb-btn gh sm text-xs py-1.5 px-3"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                          <span>
                            {isEditingThis
                              ? t('Close Rights', 'اختیارات بند کریں')
                              : t('Assign Rights & Role', 'اختیارات اور کردار مقرر کریں')}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleAdminResetPassword(u)}
                          title={t('Send Firebase password reset email', 'پاس ورڈ ری سیٹ ای میل بھیجیں')}
                          className="bb-btn gh sm text-xs py-1.5 px-3"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          <span>{t('Reset Password', 'پاس ورڈ ری سیٹ')}</span>
                        </button>

                        {!isSelf && !isConfirmingDelete && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setConfirmDeleteUid(u.uid)}
                            aria-label={`${t('Delete', 'حذف کریں')} ${u.displayName}`}
                            className="p-2 rounded-xl bg-rose-500/15 text-rose-500 border-0 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}

                        {!isSelf && isConfirmingDelete && (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleConfirmDeleteUser(u)}
                              className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold border-0 cursor-pointer"
                            >
                              {busy
                                ? t('Deleting...', 'حذف ہو رہا ہے...')
                                : t('Confirm Delete', 'حذف کی تصدیق کریں')}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteUid(null)}
                              className="bb-btn gh sm text-xs py-1 px-2.5"
                            >
                              {t('Cancel', 'منسوخ کریں')}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Inline Role & Teacher Rights Assignment Drawer */}
                    {isEditingThis && (
                      <div className="p-4 rounded-2xl border border-[var(--co)] bg-[var(--surface)] space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label className="block text-xs font-bold mb-1">
                              {t('Assigned Role', 'تفویض کردہ کردار')}
                            </label>
                            <select
                              value={editRole}
                              onChange={(e) => setEditRole(e.target.value as UserRole)}
                              disabled={isSelf}
                              className="bb-input text-sm font-bold"
                            >
                              <option value="student">{t('Student', 'طالب علم')}</option>
                              <option value="teacher">{t('Teacher', 'استاد / ٹیچر')}</option>
                              <option value="parent">{t('Parent', 'والدین')}</option>
                              <option value="admin">{t('Admin', 'ایڈمن')}</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-bold mb-1">
                              {t('Account Status', 'اکاؤنٹ اسٹیٹس')}
                            </label>
                            <select
                              value={editStatus}
                              onChange={(e) => setEditStatus(e.target.value as AccountStatus)}
                              disabled={isSelf}
                              className="bb-input text-sm font-bold"
                            >
                              <option value="approved">{t('Approved (Active)', 'منظور شدہ (فعال)')}</option>
                              <option value="pending">{t('Pending Approval', 'منظوری کے منتظر')}</option>
                              <option value="hold">{t('Hold (Paused Access)', 'ہولڈ (عارضی معطل)')}</option>
                            </select>
                          </div>
                        </div>

                        {editRole === 'teacher' && (
                          <div className="space-y-4 pt-2 border-t border-[var(--ln)]">
                            {/* Studio Sections Teacher Can Manage */}
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <label className="text-xs font-extrabold text-[var(--co)] uppercase tracking-wider">
                                  {t(
                                    `Assign Studio Sections Teacher Can Manage (${editSections.length}/5)`,
                                    `ٹیچر کے لیے اسٹوڈیو سیکشنز مقرر کریں (${editSections.length}/5)`
                                  )}
                                </label>
                                <div className="flex gap-2 text-xs">
                                  <button
                                    type="button"
                                    onClick={() => setEditSections([...ALL_TEACHER_SECTIONS])}
                                    className="font-bold text-[var(--te)] bg-transparent border-0 cursor-pointer"
                                  >
                                    {t('All Sections', 'تمام سیکشنز')}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditSections([])}
                                    className="font-bold text-[var(--mut)] bg-transparent border-0 cursor-pointer"
                                  >
                                    {t('Clear', 'صاف کریں')}
                                  </button>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                {TEACHER_SECTION_OPTIONS.map((sec) => {
                                  const checked = editSections.includes(sec.id);
                                  return (
                                    <label
                                      key={sec.id}
                                      className={`p-2.5 rounded-xl border cursor-pointer flex items-start gap-2.5 ${
                                        checked
                                          ? 'border-[var(--co)] bg-[var(--co)]/10'
                                          : 'border-[var(--ln)] bg-[var(--surface-alt)]'
                                      }`}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() =>
                                          toggleItem(sec.id, editSections, setEditSections)
                                        }
                                        className="w-4 h-4 mt-0.5 accent-[var(--co)]"
                                      />
                                      <div className="text-xs leading-snug">
                                        <div className="font-extrabold">
                                          {isUrdu ? sec.urduLabel : sec.label}
                                        </div>
                                        <div className="text-[11px] text-[var(--mut)]">
                                          {isUrdu ? sec.urduDescription : sec.description}
                                        </div>
                                      </div>
                                    </label>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Allowed Boards */}
                            <div>
                              <label className="block text-xs font-bold mb-1.5">
                                {t(
                                  `Allowed Exam Boards (${editBoards.length} selected)`,
                                  `مجاز تعلیمی بورڈز (${editBoards.length} منتخب)`
                                )}
                              </label>
                              <div className="flex flex-wrap gap-2">
                                <label className="flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={editBoards.includes('All Boards')}
                                    onChange={() => {
                                      if (editBoards.includes('All Boards')) {
                                        setEditBoards([]);
                                      } else {
                                        setEditBoards(['All Boards']);
                                      }
                                    }}
                                    className="w-3.5 h-3.5 accent-[var(--te)]"
                                  />
                                  <span>{t('All Boards', 'تمام بورڈز')}</span>
                                </label>
                                {BOARDS.map((b) => {
                                  const checked = editBoards.includes(b.name);
                                  return (
                                    <label
                                      key={b.name}
                                      className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] cursor-pointer"
                                    >
                                      <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() => {
                                          const withoutAll = editBoards.filter((x) => x !== 'All Boards');
                                          toggleItem(b.name, withoutAll, setEditBoards);
                                        }}
                                        className="w-3.5 h-3.5 accent-[var(--te)]"
                                      />
                                      <span>{isUrdu ? trBoard(b.name, true) : b.shortName}</span>
                                    </label>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Allowed Classes / Standards */}
                            <div>
                              <div className="flex items-center justify-between mb-1.5">
                                <label className="text-xs font-bold">
                                  {t(
                                    `Allowed Classes / Standards (${editStandards.length} selected)`,
                                    `مجاز جماعتیں / کلاسز (${editStandards.length} منتخب)`
                                  )}
                                </label>
                                <div className="flex gap-2 text-xs">
                                  <button
                                    type="button"
                                    onClick={() => setEditStandards([...ALL_GRADES])}
                                    className="font-bold text-[var(--te)] bg-transparent border-0 cursor-pointer"
                                  >
                                    {t('Select All', 'سب منتخب کریں')}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditStandards([])}
                                    className="font-bold text-[var(--mut)] bg-transparent border-0 cursor-pointer"
                                  >
                                    {t('Clear', 'صاف کریں')}
                                  </button>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] max-h-[180px] overflow-y-auto">
                                {ALL_GRADES.map((std) => (
                                  <label
                                    key={std}
                                    className="flex items-center gap-2 text-xs font-semibold cursor-pointer"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={editStandards.includes(std)}
                                      onChange={() =>
                                        toggleItem(std, editStandards, setEditStandards)
                                      }
                                      className="w-4 h-4 accent-[var(--co)]"
                                    />
                                    <span>{trGrade(std, isUrdu)}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="flex flex-wrap gap-2 pt-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleSaveUserRights(u)}
                            className="bb-btn sm"
                          >
                            <Save className="w-4 h-4" />
                            <span>
                              {busy
                                ? t('Saving...', 'محفوظ ہو رہا ہے...')
                                : t('Save Rights & Role', 'اختیارات اور کردار محفوظ کریں')}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingUid(null)}
                            className="bb-btn gh sm"
                          >
                            {t('Cancel', 'منسوخ کریں')}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
