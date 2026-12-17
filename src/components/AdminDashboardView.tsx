import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  ClipboardList,
  CreditCard,
  FileBarChart2,
  FileText,
  GraduationCap,
  Inbox,
  Newspaper,
  PieChart,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { ALL_GRADES, BOARDS, SUBJECTS } from '../data/syllabusData';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { trBoard, trGrade, trSubject } from '../lib/i18n';
import type { AdminManageSection, PageRoute } from '../types';

interface AdminDashboardViewProps {
  onOpenAdminSection: (section: AdminManageSection) => void;
  onNavigate: (route: PageRoute) => void;
}

interface ChartDatum {
  label: string;
  value: number;
  color: string;
}

const PALETTE = [
  '#ff6a3d',
  '#0fb5a8',
  '#3b82f6',
  '#f59e0b',
  '#ec4899',
  '#8b5cf6',
  '#10b981',
  '#06b6d4',
];

function formatPkr(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString('en-US')}`;
}

const SvgBarChart: React.FC<{
  items: ChartDatum[];
  emptyText: string;
  valueFormatter?: (v: number) => string;
}> = ({ items, emptyText, valueFormatter = (v) => v.toLocaleString('en-US') }) => {
  const maxVal = Math.max(1, ...items.map((i) => i.value));
  const hasNonZero = items.some((i) => i.value > 0);

  if (items.length === 0 || !hasNonZero) {
    return (
      <div className="h-56 grid place-items-center text-sm text-[var(--mut)] text-center px-4">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="w-full overflow-x-auto pb-1">
        <div className="min-w-[420px] flex items-end gap-2.5 h-56 pt-6 px-2 border-b border-[var(--ln)]">
          {items.map((item) => {
            const pct = item.value > 0 ? Math.max(8, Math.round((item.value / maxVal) * 100)) : 2;
            return (
              <div
                key={item.label}
                className="flex-1 min-w-[38px] h-full flex flex-col items-center justify-end gap-1.5 group"
                title={`${item.label}: ${valueFormatter(item.value)}`}
              >
                <span className="text-[11px] font-extrabold tabular-nums text-[var(--ink)] whitespace-nowrap">
                  {valueFormatter(item.value)}
                </span>
                <div
                  className="w-full max-w-[42px] rounded-t-xl transition-all duration-300 group-hover:opacity-90"
                  style={{
                    height: `${pct}%`,
                    background: item.color,
                  }}
                />
              </div>
            );
          })}
        </div>
        <div className="min-w-[420px] flex items-start gap-2.5 pt-2 px-2">
          {items.map((item) => (
            <div
              key={item.label}
              className="flex-1 min-w-[38px] text-center text-[11px] font-bold text-[var(--mut)] truncate"
              title={item.label}
            >
              {item.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const SvgPieChart: React.FC<{
  items: ChartDatum[];
  centerLabel: string;
  centerValue: string;
  emptyText: string;
  valueFormatter?: (v: number) => string;
}> = ({
  items,
  centerLabel,
  centerValue,
  emptyText,
  valueFormatter = (v) => v.toLocaleString('en-US'),
}) => {
  const positive = items.filter((i) => i.value > 0);
  const total = positive.reduce((s, i) => s + i.value, 0);

  if (total <= 0) {
    return (
      <div className="h-52 grid place-items-center text-sm text-[var(--mut)] text-center px-4">
        {emptyText}
      </div>
    );
  }

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="relative w-44 h-44 shrink-0">
        <svg viewBox="0 0 180 180" className="w-full h-full -rotate-90">
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="none"
            stroke="var(--track)"
            strokeWidth="26"
          />
          {positive.map((slice) => {
            const fraction = slice.value / total;
            const dash = fraction * circumference;
            const offset = -cumulative * circumference;
            cumulative += fraction;
            return (
              <circle
                key={slice.label}
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth="26"
                strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={offset}
              >
                <title>{`${slice.label}: ${valueFormatter(slice.value)} (${Math.round(
                  fraction * 100
                )}%)`}</title>
              </circle>
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
          <span className="text-[11px] font-bold text-[var(--mut)] leading-tight">
            {centerLabel}
          </span>
          <span className="text-base sm:text-lg font-extrabold text-[var(--ink)] tabular-nums leading-tight mt-0.5">
            {centerValue}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2">
        {items.map((slice) => {
          const pct = total > 0 ? Math.round((slice.value / total) * 100) : 0;
          return (
            <div
              key={slice.label}
              className="flex items-center justify-between gap-3 text-xs py-1 border-b border-[var(--ln)] last:border-b-0"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-3 h-3 rounded-sm shrink-0"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="font-bold text-[var(--ink)] truncate">{slice.label}</span>
              </div>
              <div className="font-extrabold tabular-nums text-[var(--mut)] shrink-0">
                <span className="text-[var(--ink)]">{valueFormatter(slice.value)}</span>{' '}
                <span>({pct}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  onOpenAdminSection,
  onNavigate,
}) => {
  const {
    questions,
    papers,
    studyResources,
    blogPosts,
    attempts,
    contactMessages,
    allUsers,
    financeRecords,
  } = useData();
  const { isUrdu, t } = useLanguage();

  const [barMode, setBarMode] = useState<'subjects' | 'classes' | 'students' | 'finance'>('subjects');
  const [pieMode, setPieMode] = useState<'users' | 'finance' | 'boards'>('users');

  const stats = useMemo(() => {
    let students = 0;
    let teachers = 0;
    let parents = 0;
    let admins = 0;
    let pendingUsers = 0;
    let approvedUsers = 0;
    let holdUsers = 0;
    let completedStudentForms = 0;

    allUsers.forEach((u) => {
      if (u.role === 'student') {
        students += 1;
        if (u.studentFormCompleted) completedStudentForms += 1;
      } else if (u.role === 'teacher') teachers += 1;
      else if (u.role === 'parent') parents += 1;
      else if (u.role === 'admin') admins += 1;

      const st = u.status || 'approved';
      if (st === 'pending') pendingUsers += 1;
      else if (st === 'hold') holdUsers += 1;
      else approvedUsers += 1;
    });

    const liveQuestions = questions.filter((q) => !q.id.startsWith('seed_')).length;
    const newInbox = contactMessages.filter((m) => m.status === 'new').length;

    let feesPaid = 0;
    let feesPending = 0;
    let payoutsPaid = 0;
    let payoutsPending = 0;
    let expensesPaid = 0;
    let expensesPending = 0;

    financeRecords.forEach((r) => {
      if (r.recordType === 'fee_collection') {
        if (r.status === 'paid') feesPaid += r.amount;
        else if (r.status === 'pending') feesPending += r.amount;
      } else if (r.recordType === 'teacher_payout') {
        if (r.status === 'paid') payoutsPaid += r.amount;
        else if (r.status === 'pending') payoutsPending += r.amount;
      } else if (r.recordType === 'expense') {
        if (r.status === 'paid') expensesPaid += r.amount;
        else if (r.status === 'pending') expensesPending += r.amount;
      }
    });

    const netBalance = feesPaid - payoutsPaid - expensesPaid;

    return {
      totalUsers: allUsers.length,
      students,
      teachers,
      parents,
      admins,
      pendingUsers,
      approvedUsers,
      holdUsers,
      completedStudentForms,
      totalQuestions: questions.length,
      liveQuestions,
      totalPapers: papers.length,
      totalResources: studyResources.length,
      totalBlogs: blogPosts.length,
      totalAttempts: attempts.length,
      totalMessages: contactMessages.length,
      newInbox,
      feesPaid,
      feesPending,
      payoutsPaid,
      payoutsPending,
      expensesPaid,
      expensesPending,
      netBalance,
    };
  }, [allUsers, questions, papers, studyResources, blogPosts, attempts, contactMessages, financeRecords]);

  const barData = useMemo<ChartDatum[]>(() => {
    if (barMode === 'subjects') {
      return SUBJECTS.slice(0, 8).map((sub, idx) => ({
        label: trSubject(sub.name, isUrdu),
        value: questions.filter((q) => q.subject === sub.name).length,
        color: PALETTE[idx % PALETTE.length],
      }));
    }
    if (barMode === 'classes') {
      return ALL_GRADES.slice(0, 8).map((g, idx) => ({
        label: trGrade(g, isUrdu).replace('Grade ', 'G').replace('جماعت ', ''),
        value: questions.filter((q) => q.grade === g).length,
        color: PALETTE[idx % PALETTE.length],
      }));
    }
    if (barMode === 'students') {
      const studentUsers = allUsers.filter((u) => u.role === 'student');
      return ALL_GRADES.slice(0, 8).map((g, idx) => ({
        label: trGrade(g, isUrdu).replace('Grade ', 'G').replace('جماعت ', ''),
        value: studentUsers.filter((u) => u.grade === g).length,
        color: PALETTE[idx % PALETTE.length],
      }));
    }
    return [
      { label: t('Fees Paid', 'وصول فیس'), value: stats.feesPaid, color: '#10b981' },
      { label: t('Fees Pending', 'واجب فیس'), value: stats.feesPending, color: '#f59e0b' },
      { label: t('Teacher Payout', 'اساتذہ ادائیگی'), value: stats.payoutsPaid, color: '#3b82f6' },
      { label: t('Expenses', 'اخراجات'), value: stats.expensesPaid, color: '#ec4899' },
      {
        label: t('Net Balance', 'خالص بیلنس'),
        value: Math.max(0, stats.netBalance),
        color: '#0fb5a8',
      },
    ];
  }, [barMode, questions, allUsers, isUrdu, stats, t]);

  const pieData = useMemo<{
    items: ChartDatum[];
    centerLabel: string;
    centerValue: string;
    isMoney?: boolean;
  }>(() => {
    if (pieMode === 'users') {
      return {
        items: [
          { label: t('Students', 'طلباء'), value: stats.students, color: '#ff6a3d' },
          { label: t('Teachers', 'اساتذہ'), value: stats.teachers, color: '#0fb5a8' },
          { label: t('Parents', 'والدین'), value: stats.parents, color: '#3b82f6' },
          { label: t('Admin', 'ایڈمن'), value: stats.admins, color: '#8b5cf6' },
        ],
        centerLabel: t('Total Users', 'کل صارفین'),
        centerValue: String(stats.totalUsers),
      };
    }
    if (pieMode === 'finance') {
      const totalFlow = stats.feesPaid + stats.payoutsPaid + stats.expensesPaid;
      return {
        items: [
          { label: t('Fees Collected', 'وصول شدہ فیس'), value: stats.feesPaid, color: '#10b981' },
          { label: t('Teachers Payout', 'اساتذہ ادائیگی'), value: stats.payoutsPaid, color: '#3b82f6' },
          { label: t('Expenses', 'اخراجات'), value: stats.expensesPaid, color: '#ec4899' },
        ],
        centerLabel: t('Total Flow', 'کل لین دین'),
        centerValue: formatPkr(totalFlow),
        isMoney: true,
      };
    }
    return {
      items: BOARDS.map((b, idx) => ({
        label: isUrdu ? trBoard(b.name, true) : b.shortName,
        value: questions.filter((q) => q.board === b.name).length,
        color: PALETTE[idx % PALETTE.length],
      })),
      centerLabel: t('Questions', 'سوالات'),
      centerValue: String(stats.totalQuestions),
    };
  }, [pieMode, stats, questions, isUrdu, t]);

  return (
    <div className="space-y-6">
      {/* Quick Section Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <button
          type="button"
          onClick={() => onOpenAdminSection('questions-mcqs')}
          className="bb-panel p-4 text-start hover:border-[var(--co)] transition-all cursor-pointer flex items-center justify-between gap-3"
        >
          <div className="space-y-0.5">
            <div className="text-xs font-extrabold text-[var(--co)]">
              {t('Questions Section', 'سوالات کا سیکشن')}
            </div>
            <div className="text-sm font-extrabold text-[var(--ink)]">
              {t('All Classes & Subjects', 'تمام کلاسز و مضامین')}
            </div>
            <div className="text-[11px] text-[var(--mut)]">
              {t('Add, edit, update & delete', 'شامل، ترمیم اور حذف کریں')}
            </div>
          </div>
          <ClipboardList className="w-6 h-6 text-[var(--co)] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onOpenAdminSection('users')}
          className="bb-panel p-4 text-start hover:border-[var(--te)] transition-all cursor-pointer flex items-center justify-between gap-3"
        >
          <div className="space-y-0.5">
            <div className="text-xs font-extrabold text-[var(--te)]">
              {t('User Management', 'صارفین کا انتظام')}
            </div>
            <div className="text-sm font-extrabold text-[var(--ink)]">
              {t('Students, Teachers, Parents', 'طلباء، اساتذہ، والدین')}
            </div>
            <div className="text-[11px] text-[var(--mut)]">
              {stats.pendingUsers} {t('pending approval', 'منظوری کے منتظر')}
            </div>
          </div>
          <Users className="w-6 h-6 text-[var(--te)] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onOpenAdminSection('finance')}
          className="bb-panel p-4 text-start hover:border-emerald-500 transition-all cursor-pointer flex items-center justify-between gap-3"
        >
          <div className="space-y-0.5">
            <div className="text-xs font-extrabold text-emerald-500">
              {t('Manage Finance', 'مالیاتی انتظام')}
            </div>
            <div className="text-sm font-extrabold text-[var(--ink)]">
              {t('Fees, Payouts & Expenses', 'فیس، ادائیگیاں اور اخراجات')}
            </div>
            <div className="text-[11px] text-[var(--mut)] tabular-nums">
              {financeRecords.length} {t('records', 'ریکارڈز')}
            </div>
          </div>
          <Wallet className="w-6 h-6 text-emerald-500 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onOpenAdminSection('reports')}
          className="bb-panel p-4 text-start hover:border-[var(--sk)] transition-all cursor-pointer flex items-center justify-between gap-3"
        >
          <div className="space-y-0.5">
            <div className="text-xs font-extrabold text-[var(--sk)]">
              {t('Reports Center', 'رپورٹس سینٹر')}
            </div>
            <div className="text-sm font-extrabold text-[var(--ink)]">
              {t('Enrollment & Finance PDF/CSV', 'داخلہ اور مالیاتی رپورٹس')}
            </div>
            <div className="text-[11px] text-[var(--mut)]">
              {t('Generate instant reports', 'فوری رپورٹس تیار کریں')}
            </div>
          </div>
          <FileBarChart2 className="w-6 h-6 text-[var(--sk)] shrink-0" />
        </button>
      </div>

      {/* Full Summary in Numbers */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold m-0">
            {t('Website Summary in Numbers', 'ویب سائٹ کا مکمل خلاصہ (اعداد و شمار)')}
          </h2>
          <span className="text-xs font-bold text-[var(--mut)]">
            {t('Live Firestore & Bank Records', 'لائیو ڈیٹا بیس اور بینک ریکارڈ')}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <div className="bb-card a" style={{ '--c': '#ff6a3d' } as React.CSSProperties}>
            <div className="text-xs font-bold text-[var(--mut)]">{t('Total Users', 'کل صارفین')}</div>
            <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums">{stats.totalUsers}</div>
            <div className="text-[11px] text-[var(--mut)] mt-1 tabular-nums">
              {stats.approvedUsers} {t('approved', 'منظور')} · {stats.pendingUsers} {t('pending', 'منتظر')}
            </div>
          </div>

          <div className="bb-card a" style={{ '--c': '#0fb5a8' } as React.CSSProperties}>
            <div className="text-xs font-bold text-[var(--mut)]">{t('Students', 'طلباء')}</div>
            <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums">{stats.students}</div>
            <div className="text-[11px] text-[var(--mut)] mt-1 tabular-nums">
              {stats.completedStudentForms} {t('forms complete', 'فارم مکمل')}
            </div>
          </div>

          <div className="bb-card a" style={{ '--c': '#3b82f6' } as React.CSSProperties}>
            <div className="text-xs font-bold text-[var(--mut)]">{t('Teachers', 'اساتذہ')}</div>
            <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums">{stats.teachers}</div>
            <div className="text-[11px] text-[var(--mut)] mt-1 tabular-nums">
              {stats.parents} {t('Parents', 'والدین')}
            </div>
          </div>

          <div className="bb-card a" style={{ '--c': '#f59e0b' } as React.CSSProperties}>
            <div className="text-xs font-bold text-[var(--mut)]">{t('Total Questions', 'کل سوالات')}</div>
            <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums">
              {stats.totalQuestions.toLocaleString('en-US')}
            </div>
            <div className="text-[11px] text-[var(--mut)] mt-1 tabular-nums">
              {stats.liveQuestions} {t('saved live', 'لائیو محفوظ')}
            </div>
          </div>

          <div className="bb-card a" style={{ '--c': '#8b5cf6' } as React.CSSProperties}>
            <div className="text-xs font-bold text-[var(--mut)]">{t('Papers & Notes', 'پرچے اور نوٹس')}</div>
            <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums">
              {stats.totalPapers + stats.totalResources}
            </div>
            <div className="text-[11px] text-[var(--mut)] mt-1 tabular-nums">
              {stats.totalPapers} {t('papers', 'پرچے')} · {stats.totalResources} {t('notes', 'نوٹس')}
            </div>
          </div>

          <div className="bb-card a" style={{ '--c': '#ec4899' } as React.CSSProperties}>
            <div className="text-xs font-bold text-[var(--mut)]">{t('Tests & Inbox', 'ٹیسٹ اور پیغامات')}</div>
            <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums">{stats.totalAttempts}</div>
            <div className="text-[11px] text-[var(--mut)] mt-1 tabular-nums">
              {stats.totalBlogs} {t('blogs', 'بلاگز')} · {stats.newInbox} {t('new msgs', 'نئے پیغام')}
            </div>
          </div>
        </div>

        {/* Financial Summary Numbers Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bb-panel p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-emerald-500">
                {t('Fees Collection (Paid)', 'وصول شدہ فیس')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold tabular-nums mt-0.5">
                {formatPkr(stats.feesPaid)}
              </div>
              <div className="text-[11px] text-[var(--mut)] tabular-nums">
                {t('Pending:', 'واجب الادا:')} {formatPkr(stats.feesPending)}
              </div>
            </div>
            <CreditCard className="w-7 h-7 text-emerald-500 shrink-0" />
          </div>

          <div className="bb-panel p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-[var(--sk)]">
                {t('Teachers Payout (Paid)', 'اساتذہ کو ادائیگی')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold tabular-nums mt-0.5">
                {formatPkr(stats.payoutsPaid)}
              </div>
              <div className="text-[11px] text-[var(--mut)] tabular-nums">
                {t('Pending:', 'بقایا:')} {formatPkr(stats.payoutsPending)}
              </div>
            </div>
            <GraduationCap className="w-7 h-7 text-[var(--sk)] shrink-0" />
          </div>

          <div className="bb-panel p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-rose-500">
                {t('Operational Expenses', 'مجموعی اخراجات')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold tabular-nums mt-0.5">
                {formatPkr(stats.expensesPaid)}
              </div>
              <div className="text-[11px] text-[var(--mut)] tabular-nums">
                {t('Pending:', 'بقایا:')} {formatPkr(stats.expensesPending)}
              </div>
            </div>
            <Wallet className="w-7 h-7 text-rose-500 shrink-0" />
          </div>

          <div className="bb-panel p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-[var(--te)]">
                {t('Net Balance', 'خالص بیلنس')}
              </div>
              <div
                className={`text-xl sm:text-2xl font-extrabold tabular-nums mt-0.5 ${
                  stats.netBalance >= 0 ? 'text-[var(--te)]' : 'text-rose-500'
                }`}
              >
                {formatPkr(stats.netBalance)}
              </div>
              <div className="text-[11px] text-[var(--mut)]">
                {t('Fees − Payouts − Expenses', 'فیس − ادائیگیاں − اخراجات')}
              </div>
            </div>
            <TrendingUp className="w-7 h-7 text-[var(--te)] shrink-0" />
          </div>
        </div>
      </div>

      {/* Interactive Bar Chart & Pie Chart Section */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Bar Chart Panel */}
        <div className="bb-panel a xl:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[var(--co)]" />
              <div>
                <h2 className="text-lg font-extrabold m-0">
                  {t('Bar Chart Analytics', 'بار چارٹ تجزیہ')}
                </h2>
                <p className="text-xs text-[var(--mut)] m-0">
                  {t(
                    'Compare questions, student enrollments, and finance totals',
                    'سوالات، طلباء کے داخلے اور مالیاتی اعداد و شمار کا موازنہ کریں'
                  )}
                </p>
              </div>
            </div>

            <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl" style={{ background: 'var(--track)' }}>
              {(
                [
                  ['subjects', t('By Subject', 'مضمون وار')],
                  ['classes', t('By Class', 'جماعت وار')],
                  ['students', t('Students', 'طلباء')],
                  ['finance', t('Finance', 'مالیات')],
                ] as Array<[typeof barMode, string]>
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setBarMode(key)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border-0 cursor-pointer transition-all ${
                    barMode === key
                      ? 'bg-[var(--surface)] text-[var(--co)] shadow-sm'
                      : 'bg-transparent text-[var(--mut)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <SvgBarChart
            items={barData}
            emptyText={
              barMode === 'finance'
                ? t(
                    'No finance records entered yet. Add fees, payouts, or expenses in Manage Finance.',
                    'ابھی کوئی مالیاتی ریکارڈ شامل نہیں۔ فائنانس سیکشن میں اندراج کریں۔'
                  )
                : t('No records available for this chart yet.', 'اس چارٹ کے لیے ابھی کوئی ڈیٹا موجود نہیں۔')
            }
            valueFormatter={
              barMode === 'finance'
                ? (v) => `${Math.round(v / 1000)}k`
                : (v) => v.toLocaleString('en-US')
            }
          />
        </div>

        {/* Pie Chart Panel */}
        <div className="bb-panel a xl:col-span-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <PieChart className="w-5 h-5 text-[var(--te)]" />
              <div>
                <h2 className="text-lg font-extrabold m-0">
                  {t('Pie Chart Breakdown', 'پائی چارٹ تقسیم')}
                </h2>
                <p className="text-xs text-[var(--mut)] m-0">
                  {t('Share across users, finance, and boards', 'صارفین، مالیات اور بورڈز کا تناسب')}
                </p>
              </div>
            </div>

            <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl" style={{ background: 'var(--track)' }}>
              {(
                [
                  ['users', t('Users', 'صارفین')],
                  ['finance', t('Finance', 'مالیات')],
                  ['boards', t('Boards', 'بورڈز')],
                ] as Array<[typeof pieMode, string]>
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPieMode(key)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border-0 cursor-pointer transition-all ${
                    pieMode === key
                      ? 'bg-[var(--surface)] text-[var(--te)] shadow-sm'
                      : 'bg-transparent text-[var(--mut)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <SvgPieChart
            items={pieData.items}
            centerLabel={pieData.centerLabel}
            centerValue={pieData.centerValue}
            emptyText={
              pieMode === 'finance'
                ? t(
                    'Add fee collections, payouts, or expenses in Manage Finance to view this pie chart.',
                    'پائی چارٹ دیکھنے کے لیے فائنانس سیکشن میں فیس، ادائیگی یا اخراجات درج کریں۔'
                  )
                : t('No user accounts found yet.', 'ابھی کوئی صارف ریکارڈ موجود نہیں۔')
            }
            valueFormatter={pieData.isMoney ? formatPkr : (v) => v.toLocaleString('en-US')}
          />
        </div>
      </div>

      {/* Content & Operations Sections Overview */}
      <div className="bb-panel a space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold m-0">
            {t('Quick Operations & Content Summary', 'فوری آپریشنز اور مواد کا خلاصہ')}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="text-xs font-bold text-[var(--co)] bg-transparent border-0 cursor-pointer hover:underline inline-flex items-center gap-1"
          >
            <span>{t('Profile & Teacher Invites', 'پروفائل اور ٹیچر اکاؤنٹس')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onOpenAdminSection('papers')}
            className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] text-start hover:border-[var(--co)] cursor-pointer flex items-center justify-between gap-2"
          >
            <div>
              <div className="text-xs font-bold text-[var(--mut)]">{t('Past Papers', 'پرانے پرچے')}</div>
              <div className="text-lg font-extrabold tabular-nums">{stats.totalPapers}</div>
            </div>
            <FileText className="w-5 h-5 text-[var(--co)]" />
          </button>

          <button
            type="button"
            onClick={() => onOpenAdminSection('resources')}
            className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] text-start hover:border-[var(--te)] cursor-pointer flex items-center justify-between gap-2"
          >
            <div>
              <div className="text-xs font-bold text-[var(--mut)]">{t('Study Resources', 'اسٹڈی نوٹس')}</div>
              <div className="text-lg font-extrabold tabular-nums">{stats.totalResources}</div>
            </div>
            <BookOpen className="w-5 h-5 text-[var(--te)]" />
          </button>

          <button
            type="button"
            onClick={() => onOpenAdminSection('blog')}
            className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] text-start hover:border-[var(--sk)] cursor-pointer flex items-center justify-between gap-2"
          >
            <div>
              <div className="text-xs font-bold text-[var(--mut)]">{t("Blog & What's New", 'بلاگ اور اعلانات')}</div>
              <div className="text-lg font-extrabold tabular-nums">{stats.totalBlogs}</div>
            </div>
            <Newspaper className="w-5 h-5 text-[var(--sk)]" />
          </button>

          <button
            type="button"
            onClick={() => onOpenAdminSection('inbox')}
            className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] text-start hover:border-amber-500 cursor-pointer flex items-center justify-between gap-2"
          >
            <div>
              <div className="text-xs font-bold text-[var(--mut)]">{t('Support Inbox', 'رابطہ ان باکس')}</div>
              <div className="text-lg font-extrabold tabular-nums">
                {stats.totalMessages}{' '}
                <span className="text-xs font-bold text-amber-500">({stats.newInbox} {t('new', 'نئے')})</span>
              </div>
            </div>
            <Inbox className="w-5 h-5 text-amber-500" />
          </button>
        </div>
      </div>
    </div>
  );
};
