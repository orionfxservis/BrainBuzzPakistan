import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  KeyRound,
  PauseCircle,
  Save,
  Search,
  Shield,
  SlidersHorizontal,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { ALL_GRADES, BOARDS } from '../data/syllabusData';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { trBoard, trGrade, trRole, trStatus } from '../lib/i18n';
import {
  ALL_TEACHER_SECTIONS,
  TEACHER_SECTION_OPTIONS,
  type AccountStatus,
  type TeacherSection,
  type UserProfile,
  type UserRole,
} from '../types';

type UserFilter = 'all' | 'pending' | 'approved' | 'hold' | 'teacher' | 'parent' | 'student';

export const AdminUserManagementSection: React.FC = () => {
  const { user, sendUserPasswordReset } = useAuth();
  const { allUsers, updateUserManagement, deleteManagedUser, refreshData } = useData();
  const { isUrdu, t } = useLanguage();

  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState<UserFilter>('all');
  const [adminMsg, setAdminMsg] = useState('');
  const [adminErr, setAdminErr] = useState('');
  const [adminBusyUid, setAdminBusyUid] = useState<string | null>(null);
  const [confirmDeleteUid, setConfirmDeleteUid] = useState<string | null>(null);

  const [editingUid, setEditingUid] = useState<string | null>(null);
  const [editRole, setEditRole] = useState<UserRole>('student');
  const [editStatus, setEditStatus] = useState<AccountStatus>('approved');
  const [editSections, setEditSections] = useState<TeacherSection[]>([...ALL_TEACHER_SECTIONS]);
  const [editBoards, setEditBoards] = useState<string[]>(['All Boards']);
  const [editStandards, setEditStandards] = useState<string[]>(['Grade 9', 'Grade 10']);

  const sectionLabelMap = useMemo(
    () => new Map(TEACHER_SECTION_OPTIONS.map((s) => [s.id, isUrdu ? s.urduLabel : s.label])),
    [isUrdu]
  );

  const userCounts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let hold = 0;
    let students = 0;
    let teachers = 0;
    let parents = 0;
    allUsers.forEach((u) => {
      const st = u.status || 'approved';
      if (st === 'pending') pending += 1;
      else if (st === 'hold') hold += 1;
      else approved += 1;
      if (u.role === 'student') students += 1;
      else if (u.role === 'teacher') teachers += 1;
      else if (u.role === 'parent') parents += 1;
    });
    return { total: allUsers.length, pending, approved, hold, students, teachers, parents };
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
        (u.requestedRole || '').toLowerCase().includes(q) ||
        (u.schoolName || '').toLowerCase().includes(q) ||
        (u.sessionYear || '').toLowerCase().includes(q)
      );
    });
  }, [allUsers, userSearch, userFilter]);

  const toggleItem = <T,>(item: T, list: T[], setter: (next: T[]) => void) => {
    if (list.includes(item)) setter(list.filter((i) => i !== item));
    else setter([...list, item]);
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
    if (user && u.uid === user.uid) {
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
    if (user && u.uid === user.uid && editStatus === 'hold') {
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

  return (
    <div className="bb-panel a p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--ln)]">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[var(--co)]">
            <Shield className="w-3.5 h-3.5" />
            <span>
              {t(
                'User Management · Students, Teachers & Parents',
                'صارفین کا انتظام · طلباء، اساتذہ اور والدین'
              )}
            </span>
          </div>
          <h2 className="text-lg font-extrabold m-0 flex items-center gap-2">
            <Users className="w-5 h-5 text-[var(--te)]" />
            <span>
              {t(
                'Manage Users & Teacher Section Rights',
                'صارفین کا انتظام اور ٹیچر سیکشن اختیارات'
              )}
            </span>
          </h2>
          <p className="text-xs text-[var(--mut)] m-0">
            {t(
              'Manage Students, Teachers, and Parents: approve pending registrations, hold or delete accounts, send password resets, and assign exact Studio sections, boards, and grades.',
              'طلباء، اساتذہ اور والدین کا انتظام کریں: زیر التواء رجسٹریشن منظور کریں، اکاؤنٹس ہولڈ یا حذف کریں، پاس ورڈ ری سیٹ بھیجیں اور اسٹوڈیو سیکشنز، بورڈز اور جماعتیں مقرر کریں۔'
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refreshData()}
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface-alt)] text-[var(--ink)] hover:border-[var(--co)] cursor-pointer"
        >
          {t('Refresh Users', 'فہرست تازہ کریں')}
        </button>
      </div>

      {/* Overview Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        <button
          type="button"
          onClick={() => setUserFilter('all')}
          className={`p-2.5 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] text-start cursor-pointer transition-all ${
            userFilter === 'all' ? 'ring-2 ring-[var(--co)]/40' : ''
          }`}
        >
          <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--mut)]">
            {t('Total Users', 'کل صارفین')}
          </div>
          <div className="text-lg font-extrabold tabular-nums text-[var(--ink)]">{userCounts.total}</div>
        </button>
        <button
          type="button"
          onClick={() => setUserFilter('pending')}
          className={`p-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-start cursor-pointer transition-all ${
            userFilter === 'pending' ? 'ring-2 ring-amber-500/50' : ''
          }`}
        >
          <div className="text-[10px] font-bold uppercase tracking-wide text-amber-500">
            {t('Pending Approval', 'منظوری کے منتظر')}
          </div>
          <div className="text-lg font-extrabold tabular-nums text-amber-500">{userCounts.pending}</div>
        </button>
        <button
          type="button"
          onClick={() => setUserFilter('approved')}
          className={`p-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-start cursor-pointer transition-all ${
            userFilter === 'approved' ? 'ring-2 ring-emerald-500/50' : ''
          }`}
        >
          <div className="text-[10px] font-bold uppercase tracking-wide text-emerald-500">
            {t('Approved', 'منظور شدہ')}
          </div>
          <div className="text-lg font-extrabold tabular-nums text-emerald-500">{userCounts.approved}</div>
        </button>
        <button
          type="button"
          onClick={() => setUserFilter('hold')}
          className={`p-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-start cursor-pointer transition-all ${
            userFilter === 'hold' ? 'ring-2 ring-rose-500/50' : ''
          }`}
        >
          <div className="text-[10px] font-bold uppercase tracking-wide text-rose-500">
            {t('On Hold', 'روکے گئے')}
          </div>
          <div className="text-lg font-extrabold tabular-nums text-rose-500">{userCounts.hold}</div>
        </button>
        <button
          type="button"
          onClick={() => setUserFilter('student')}
          className={`p-2.5 rounded-xl border border-[var(--co)]/40 bg-[var(--co)]/10 text-start cursor-pointer transition-all ${
            userFilter === 'student' ? 'ring-2 ring-[var(--co)]/50' : ''
          }`}
        >
          <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--co)]">
            {t('Students', 'طلباء')}
          </div>
          <div className="text-lg font-extrabold tabular-nums text-[var(--co)]">{userCounts.students}</div>
        </button>
        <button
          type="button"
          onClick={() => setUserFilter('teacher')}
          className={`p-2.5 rounded-xl border border-[var(--te)]/40 bg-[var(--te)]/10 text-start cursor-pointer transition-all ${
            userFilter === 'teacher' ? 'ring-2 ring-[var(--te)]/50' : ''
          }`}
        >
          <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--te)]">
            {t('Teachers', 'اساتذہ')}
          </div>
          <div className="text-lg font-extrabold tabular-nums text-[var(--te)]">{userCounts.teachers}</div>
        </button>
        <button
          type="button"
          onClick={() => setUserFilter('parent')}
          className={`p-2.5 rounded-xl border border-[var(--sk)]/40 bg-[var(--sk)]/10 text-start cursor-pointer transition-all ${
            userFilter === 'parent' ? 'ring-2 ring-[var(--sk)]/50' : ''
          }`}
        >
          <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--sk)]">
            {t('Parents', 'والدین')}
          </div>
          <div className="text-lg font-extrabold tabular-nums text-[var(--sk)]">{userCounts.parents}</div>
        </button>
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="relative flex-1 min-w-[230px]">
          <Search className="w-3.5 h-3.5 text-[var(--mut)] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            placeholder={t(
              'Search users by name, email, school, session, or role...',
              'نام، ای میل، اسکول، سیشن یا کردار سے صارف تلاش کریں...'
            )}
            className="bb-input bb-input-sm bb-has-icon h-8 text-xs"
          />
        </div>

        <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl" style={{ background: 'var(--track)' }}>
          {(
            [
              ['all', t('All', 'سب')],
              ['pending', `${t('Pending', 'زیر التواء')} (${userCounts.pending})`],
              ['approved', t('Approved', 'منظور شدہ')],
              ['hold', `${t('Hold', 'ہولڈ')} (${userCounts.hold})`],
              ['student', t('Students', 'طلباء')],
              ['teacher', t('Teachers', 'اساتذہ')],
              ['parent', t('Parents', 'والدین')],
            ] as Array<[UserFilter, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setUserFilter(key)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold border-0 cursor-pointer transition-all ${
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
        <div className="p-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-xs font-bold text-rose-500">
          {adminErr}
        </div>
      )}
      {adminMsg && (
        <div className="p-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs font-bold text-emerald-500">
          {adminMsg}
        </div>
      )}

      {/* User Rows */}
      {filteredUsers.length === 0 ? (
        <p className="text-xs text-[var(--mut)] py-6 text-center m-0">
          {t('No users match the selected filter.', 'منتخب فلٹر کے مطابق کوئی صارف نہیں ملا۔')}
        </p>
      ) : (
        <div className="space-y-2">
          {filteredUsers.map((u) => {
            const st: AccountStatus = u.status || 'approved';
            const isSelf = Boolean(user && u.uid === user.uid);
            const isEditingThis = editingUid === u.uid;
            const isConfirmingDelete = confirmDeleteUid === u.uid;
            const busy = adminBusyUid === u.uid;

            return (
              <div
                key={u.uid}
                className="p-2.5 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-0.5 min-w-[240px] flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-extrabold text-sm">
                        {u.role === 'admin' ? t('Admin', 'ایڈمن') : u.displayName}
                      </span>
                      <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--ln)] text-[var(--co)]">
                        {trRole(u.role, isUrdu)}
                      </span>
                      {u.requestedRole && u.requestedRole !== u.role && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-500">
                          {t('Requested:', 'درخواست کردہ:')} {trRole(u.requestedRole, isUrdu)}
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded ${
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
                        <span className="text-[10px] font-bold text-[var(--te)]">
                          {t('(You)', '(آپ)')}
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-[var(--mut)]">
                      {u.role !== 'admin' && (
                        <>
                          <span dir="ltr">{u.email}</span> ·{' '}
                        </>
                      )}
                      {trBoard(u.board, isUrdu)} · {trGrade(u.grade, isUrdu)}
                    </div>

                    {u.role === 'student' &&
                      (u.schoolName ||
                        u.studentWhatsapp ||
                        u.parentName ||
                        u.guardianWhatsapp ||
                        u.sessionYear ||
                        u.paymentMethod) && (
                        <div className="text-[11px] text-[var(--mut)] flex flex-wrap gap-x-3 gap-y-0.5 pt-0.5">
                          {u.schoolName && (
                            <span>
                              <strong className="text-[var(--ink)]">{t('School:', 'اسکول:')}</strong>{' '}
                              {u.schoolName}
                            </span>
                          )}
                          {u.sessionYear && (
                            <span>
                              <strong className="text-[var(--ink)]">{t('Session:', 'سیشن:')}</strong>{' '}
                              {u.sessionYear}
                            </span>
                          )}
                          {u.studentWhatsapp && (
                            <span dir="ltr">
                              <strong className="text-[var(--ink)]">{t('Student WA:', 'طالب علم WA:')}</strong>{' '}
                              {u.studentWhatsapp}
                            </span>
                          )}
                          {(u.parentName || u.guardianWhatsapp) && (
                            <span>
                              <strong className="text-[var(--ink)]">{t('Guardian:', 'سرپرست:')}</strong>{' '}
                              {u.parentName || '—'}
                              {u.guardianWhatsapp ? (
                                <>
                                  {' '}
                                  (<span dir="ltr">{u.guardianWhatsapp}</span>)
                                </>
                              ) : null}
                            </span>
                          )}
                          {u.paymentMethod && (
                            <span className="text-[var(--co)] font-bold">
                              {t('Payment:', 'ادائیگی:')} {u.paymentMethod}
                              {u.paymentReference ? ` (${u.paymentReference})` : ''}
                            </span>
                          )}
                        </div>
                      )}

                    {u.role === 'teacher' && (
                      <div className="text-[11px] text-[var(--te)] font-semibold space-y-0.5 pt-0.5">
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
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {st !== 'approved' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleQuickApprove(u)}
                        className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold bg-[var(--te)] text-white border-0 cursor-pointer hover:opacity-90 disabled:opacity-60"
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
                        className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold border border-amber-500/40 bg-[var(--surface)] text-amber-500 cursor-pointer disabled:opacity-60"
                      >
                        <PauseCircle className="w-3.5 h-3.5" />
                        <span>{t('Hold', 'ہولڈ کریں')}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => openUserRightsEditor(u)}
                      className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--co)] cursor-pointer disabled:opacity-60"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--co)]" />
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
                      className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface)] text-[var(--mut)] hover:text-[var(--ink)] cursor-pointer disabled:opacity-60"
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
                        className="inline-flex items-center justify-center h-7 px-2 rounded-lg bg-rose-500/15 text-rose-500 border-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {!isSelf && isConfirmingDelete && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleConfirmDeleteUser(u)}
                          className="h-7 px-2.5 rounded-lg bg-rose-600 text-white text-xs font-bold border-0 cursor-pointer"
                        >
                          {busy
                            ? t('Deleting...', 'حذف ہو رہا ہے...')
                            : t('Confirm Delete', 'حذف کی تصدیق کریں')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteUid(null)}
                          className="inline-flex items-center h-7 px-2.5 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] cursor-pointer"
                        >
                          {t('Cancel', 'منسوخ کریں')}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Inline Role & Teacher Rights Assignment Drawer */}
                {isEditingThis && (
                  <div className="p-3 rounded-xl border border-[var(--co)] bg-[var(--surface)] space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                          {t('Assigned Role', 'تفویض کردہ کردار')}
                        </label>
                        <select
                          value={editRole}
                          onChange={(e) => setEditRole(e.target.value as UserRole)}
                          disabled={isSelf}
                          className="bb-input bb-input-sm h-9 font-bold"
                        >
                          <option value="student">{t('Student', 'طالب علم')}</option>
                          <option value="teacher">{t('Teacher', 'استاد / ٹیچر')}</option>
                          <option value="parent">{t('Parent', 'والدین')}</option>
                          <option value="admin">{t('Admin', 'ایڈمن')}</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                          {t('Account Status', 'اکاؤنٹ اسٹیٹس')}
                        </label>
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value as AccountStatus)}
                          disabled={isSelf}
                          className="bb-input bb-input-sm h-9 font-bold"
                        >
                          <option value="approved">{t('Approved (Active)', 'منظور شدہ (فعال)')}</option>
                          <option value="pending">{t('Pending Approval', 'منظوری کے منتظر')}</option>
                          <option value="hold">{t('Hold (Paused Access)', 'ہولڈ (عارضی معطل)')}</option>
                        </select>
                      </div>
                    </div>

                    {editRole === 'teacher' && (
                      <div className="space-y-2.5 pt-2 border-t border-[var(--ln)]">
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="text-[11px] font-bold uppercase tracking-wide text-[var(--co)]">
                              {t(
                                `Assign Studio Sections Teacher Can Manage (${editSections.length}/5)`,
                                `ٹیچر کے لیے اسٹوڈیو سیکشنز مقرر کریں (${editSections.length}/5)`
                              )}
                            </label>
                            <div className="flex gap-2 text-xs">
                              <button
                                type="button"
                                onClick={() => setEditSections([...ALL_TEACHER_SECTIONS])}
                                className="font-bold text-[var(--te)] bg-transparent border-0 cursor-pointer p-0"
                              >
                                {t('All Sections', 'تمام سیکشنز')}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditSections([])}
                                className="font-bold text-[var(--mut)] bg-transparent border-0 cursor-pointer p-0"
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
                                  className={`p-2 rounded-xl border cursor-pointer flex items-start gap-2 ${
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
                                    className="w-3.5 h-3.5 mt-0.5 accent-[var(--co)]"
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

                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                            {t(
                              `Allowed Exam Boards (${editBoards.length} selected)`,
                              `مجاز تعلیمی بورڈز (${editBoards.length} منتخب)`
                            )}
                          </label>
                          <div className="flex flex-wrap gap-1.5">
                            <label className="flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg border border-[var(--ln)] bg-[var(--surface-alt)] cursor-pointer">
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
                                  className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg border border-[var(--ln)] bg-[var(--surface-alt)] cursor-pointer"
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

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-[11px] font-bold uppercase tracking-wide text-[var(--mut)]">
                              {t(
                                `Allowed Classes / Standards (${editStandards.length} selected)`,
                                `مجاز جماعتیں / کلاسز (${editStandards.length} منتخب)`
                              )}
                            </label>
                            <div className="flex gap-2 text-xs">
                              <button
                                type="button"
                                onClick={() => setEditStandards([...ALL_GRADES])}
                                className="font-bold text-[var(--te)] bg-transparent border-0 cursor-pointer p-0"
                              >
                                {t('Select All', 'سب منتخب کریں')}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditStandards([])}
                                className="font-bold text-[var(--mut)] bg-transparent border-0 cursor-pointer p-0"
                              >
                                {t('Clear', 'صاف کریں')}
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] max-h-[170px] overflow-y-auto">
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
                                  className="w-3.5 h-3.5 accent-[var(--co)]"
                                />
                                <span>{trGrade(std, isUrdu)}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleSaveUserRights(u)}
                        className="bb-btn sm"
                      >
                        <Save className="w-3.5 h-3.5" />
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
  );
};
