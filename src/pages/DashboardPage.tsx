import React, { useMemo, useState } from 'react';
import { Award, Bookmark, CheckCircle2, CreditCard, Download, Edit3, Eye, Flame, Mail, Trash2, Trophy, X } from 'lucide-react';
import { AdminDashboardView } from '../components/AdminDashboardView';
import { StudentOnboardingForm, isStudentFormComplete } from '../components/StudentOnboardingForm';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { trBoard, trGrade, trRole, trSubject } from '../lib/i18n';
import { exportAnalyticsSummaryPdf, exportAttemptReportPdf } from '../lib/pdfExport';
import type { AdminManageSection, PageRoute, QuizAttempt } from '../types';

interface DashboardPageProps {
  onNavigate: (route: PageRoute) => void;
  onOpenAdminSection?: (section: AdminManageSection) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onNavigate,
  onOpenAdminSection,
}) => {
  const { user, profile, isAdmin, accountStatus, isAccountApproved, logout } = useAuth();
  const { attempts, notifications, bookmarks, leaderboard, questions, financeRecords, toggleBookmark, sendParentNotification } = useData();
  const { isUrdu, t } = useLanguage();
  const [selectedAttempt, setSelectedAttempt] = useState<QuizAttempt | null>(null);
  const [alertFeedback, setAlertFeedback] = useState<Record<string, string>>({});
  const [editingStudentForm, setEditingStudentForm] = useState(false);

  const myAttempts = useMemo(() => {
    if (!user) return [];
    return attempts.filter((a) => a.studentId === user.uid);
  }, [attempts, user]);

  const myStanding = useMemo(() => {
    if (!user) return null;
    return leaderboard.find((e) => e.uid === user.uid) || null;
  }, [leaderboard, user]);

  const myFeeRecord = useMemo(() => {
    if (!user) return null;
    return (
      financeRecords.find(
        (r) =>
          r.recordType === 'fee_collection' &&
          r.personId === user.uid &&
          (!profile?.sessionYear || r.sessionYear === profile.sessionYear)
      ) ||
      financeRecords.find((r) => r.recordType === 'fee_collection' && r.personId === user.uid) ||
      null
    );
  }, [financeRecords, user, profile?.sessionYear]);

  const analytics = useMemo(() => {
    const total = myAttempts.length;
    if (total === 0) {
      return {
        total: 0,
        avgPct: 0,
        bestPct: 0,
        totalCorrect: 0,
        totalQuestions: 0,
        reviewedCount: 0,
        subjectBreakdown: [] as Array<{ subject: string; avg: number; count: number }>,
        recentTrend: [] as QuizAttempt[],
      };
    }

    const avgPct = Math.round(myAttempts.reduce((s, a) => s + a.percentage, 0) / total);
    const bestPct = Math.max(...myAttempts.map((a) => a.percentage));
    const totalCorrect = myAttempts.reduce((s, a) => s + a.correctCount, 0);
    const totalQuestions = myAttempts.reduce((s, a) => s + a.totalQuestions, 0);
    const reviewedCount = myAttempts.filter((a) => a.teacherReviewed).length;

    const subMap = new Map<string, { sum: number; count: number }>();
    myAttempts.forEach((a) => {
      const prev = subMap.get(a.subject) || { sum: 0, count: 0 };
      subMap.set(a.subject, { sum: prev.sum + a.percentage, count: prev.count + 1 });
    });

    const subjectBreakdown = Array.from(subMap.entries())
      .map(([subject, val]) => ({
        subject,
        avg: Math.round(val.sum / val.count),
        count: val.count,
      }))
      .sort((a, b) => b.avg - a.avg);

    const recentTrend = [...myAttempts].slice(0, 8).reverse();

    return {
      total,
      avgPct,
      bestPct,
      totalCorrect,
      totalQuestions,
      reviewedCount,
      subjectBreakdown,
      recentTrend,
    };
  }, [myAttempts]);

  if (!user || !profile) {
    return (
      <section className="w-full px-4 sm:px-6 lg:px-10 py-12">
        <div className="bb-panel a max-w-lg mx-auto text-center space-y-4">
          <div className="text-4xl">📊</div>
          <h1 className="text-2xl font-extrabold">
            {t('Sign In for Your Dashboard', 'اپنے ڈیش بورڈ کے لیے سائن ان کریں')}
          </h1>
          <p className="text-sm text-[var(--mut)]">
            {t(
              'Track your automated scores, subject mastery analytics, teacher remarks, PDF reports, and parent alerts.',
              'اپنے خودکار اسکورز، مضمون وار کارکردگی، اساتذہ کے ریمارکس، PDF رپورٹس اور والدین کی اطلاعات دیکھیں۔'
            )}
          </p>
          <button type="button" onClick={() => onNavigate('login')} className="bb-btn">
            {t('Sign In / Sign Up →', 'سائن ان / رجسٹریشن ←')}
          </button>
        </div>
      </section>
    );
  }

  if (!isAccountApproved) {
    return (
      <section className="w-full px-4 sm:px-6 lg:px-10 py-12">
        <div className="bb-panel a max-w-lg mx-auto text-center space-y-4">
          <h1 className="text-2xl font-extrabold">
            {accountStatus === 'hold'
              ? t('Account Currently On Hold', 'اکاؤنٹ فی الحال ہولڈ پر ہے')
              : t('Pending Administrator Approval', 'ایڈمن کی منظوری درکار ہے')}
          </h1>
          <p className="text-sm text-[var(--mut)]">
            {accountStatus === 'hold'
              ? t(
                  'Your access has been placed on hold by an administrator. Contact support or your administrator.',
                  'آپ کی رسائی ایڈمنسٹریٹر کی جانب سے عارضی طور پر بند کی گئی ہے۔ سپورٹ یا ایڈمن سے رابطہ کریں۔'
                )
              : t(
                  'Your account is verified and awaiting administrator approval in Manage Users.',
                  'آپ کا اکاؤنٹ تصدیق شدہ ہے اور ایڈمنسٹریٹر کی منظوری کا منتظر ہے۔'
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
            {t('Sign Out', 'لاگ آؤٹ')}
          </button>
        </div>
      </section>
    );
  }

  const handleSendParentAlert = async (attempt: QuizAttempt) => {
    if (!profile.parentEmail && !attempt.parentEmail) {
      setAlertFeedback((prev) => ({
        ...prev,
        [attempt.id]: t('Add parent email in Profile first.', 'پہلے پروفائل میں والدین کا ای میل شامل کریں۔'),
      }));
      return;
    }
    setAlertFeedback((prev) => ({ ...prev, [attempt.id]: t('Sending...', 'بھیجا جا رہا ہے...') }));
    const res = await sendParentNotification({ attempt });
    setAlertFeedback((prev) => ({ ...prev, [attempt.id]: res.message }));
  };

  const isStudent = profile.role === 'student';
  const needsStudentForm = isStudent && !isStudentFormComplete(profile);

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-7 text-start">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="a text-3xl sm:text-4xl font-extrabold tracking-tight">
            {isAdmin
              ? t('Dashboard', 'ڈیش بورڈ')
              : t(`${profile.displayName}'s Dashboard`, `${profile.displayName} کا ڈیش بورڈ`)}
          </h1>
          {!isAdmin && (
            <p className="a text-sm text-[var(--mut)] mt-1">
              {t('Role:', 'کردار:')}{' '}
              <strong className="text-[var(--co)]">{trRole(profile.role, isUrdu)}</strong> ·{' '}
              {trBoard(profile.board, isUrdu)} · {trGrade(profile.grade, isUrdu)}
              {isStudent && profile.sessionYear ? ` · ${t('Session:', 'سیشن:')} ${profile.sessionYear}` : ''}
            </p>
          )}
        </div>

        {!isAdmin ? (
          <div className="flex flex-wrap gap-2.5">
            <button type="button" onClick={() => onNavigate('quiz')} className="bb-btn sm">
              {t('New Quiz →', 'نیا کوئز شروع کریں ←')}
            </button>
            <button
              type="button"
              disabled={myAttempts.length === 0}
              onClick={() =>
                exportAnalyticsSummaryPdf(profile.displayName, profile.board, profile.grade, myAttempts)
              }
              className="bb-btn te sm"
            >
              <Download className="w-4 h-4" />
              <span>{t('Export Analytics PDF', 'کارکردگی PDF ڈاؤن لوڈ کریں')}</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                onOpenAdminSection ? onOpenAdminSection('questions-mcqs') : onNavigate('manage')
              }
              className="bb-btn gh sm"
            >
              {t('Questions', 'سوالات')}
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenAdminSection ? onOpenAdminSection('users') : onNavigate('manage')
              }
              className="bb-btn gh sm"
            >
              {t('Manage Users', 'صارفین کا انتظام')}
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenAdminSection ? onOpenAdminSection('finance') : onNavigate('manage')
              }
              className="bb-btn te sm"
            >
              {t('Manage Finance', 'فائنانس')}
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenAdminSection ? onOpenAdminSection('reports') : onNavigate('manage')
              }
              className="bb-btn sm"
            >
              {t('Reports', 'رپورٹس')}
            </button>
          </div>
        )}
      </div>

      {isAdmin ? (
        <AdminDashboardView
          onOpenAdminSection={(sec) => {
            if (onOpenAdminSection) onOpenAdminSection(sec);
            else onNavigate('manage');
          }}
          onNavigate={onNavigate}
        />
      ) : (
        <>

      {/* Required Student Registration & Payment Form Gate / Editor */}
      {isStudent && (needsStudentForm || editingStudentForm) && (
        <StudentOnboardingForm
          submitLabel={
            needsStudentForm
              ? t('Save & Unlock Tests →', 'محفوظ کریں اور ٹیسٹ کھولیں ←')
              : t('Update Student Form ✓', 'اسٹوڈنٹ فارم اپڈیٹ کریں ✓')
          }
          onComplete={() => setEditingStudentForm(false)}
          onCancel={needsStudentForm ? undefined : () => setEditingStudentForm(false)}
        />
      )}

      {/* Completed Student Summary Card */}
      {isStudent && !needsStudentForm && !editingStudentForm && (
        <div className="bb-panel a p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 bg-[var(--surface-soft)]">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-emerald-500">
              <CheckCircle2 className="w-4 h-4" />
              <span>{t('Student Registration & Payment Verified', 'اسٹوڈنٹ رجسٹریشن اور ادائیگی کی تفصیلات مکمل ہیں')}</span>
            </div>
            <div className="text-xs sm:text-sm text-[var(--mut)] flex flex-wrap gap-x-4 gap-y-1">
              <span>
                <strong className="text-[var(--ink)]">{t('School:', 'اسکول:')}</strong> {profile.schoolName}
              </span>
              <span>
                <strong className="text-[var(--ink)]">{t('Session:', 'سیشن:')}</strong> {profile.sessionYear}
              </span>
              <span dir="ltr">
                <strong className="text-[var(--ink)]">{t('Student WhatsApp:', 'طالب علم واٹس ایپ:')}</strong>{' '}
                {profile.studentWhatsapp}
              </span>
              <span>
                <strong className="text-[var(--ink)]">{t('Guardian:', 'سرپرست:')}</strong> {profile.parentName} (
                <span dir="ltr">{profile.guardianWhatsapp}</span>)
              </span>
              <span className="inline-flex items-center gap-1 text-[var(--co)] font-bold">
                <CreditCard className="w-3.5 h-3.5" />
                {profile.paymentMethod}
                {profile.paymentReference ? ` · ${profile.paymentReference}` : ''}
              </span>
              {myFeeRecord && (
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-extrabold ${
                    myFeeRecord.status === 'paid'
                      ? 'bg-emerald-500/15 text-emerald-500'
                      : 'bg-amber-500/15 text-amber-500'
                  }`}
                >
                  {myFeeRecord.status === 'paid'
                    ? t(`Fee Paid · PKR ${myFeeRecord.amount.toLocaleString('en-US')} ✓`, `فیس ادا شدہ · PKR ${myFeeRecord.amount.toLocaleString('en-US')} ✓`)
                    : t(`Fee Pending Verification · PKR ${myFeeRecord.amount.toLocaleString('en-US')}`, `فیس تصدیق زیر التوا · PKR ${myFeeRecord.amount.toLocaleString('en-US')}`)}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setEditingStudentForm(true)}
            className="bb-btn gh sm shrink-0"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{t('Update Student Form / Deposit Slip', 'اسٹوڈنٹ فارم / ڈپازٹ سلپ اپڈیٹ کریں')}</span>
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bb-card a flex items-center gap-4" style={{ '--c': '#0fb5a8' } as React.CSSProperties}>
          <div
            className="w-16 h-16 rounded-full grid place-items-center shrink-0 font-extrabold text-sm tabular-nums"
            style={{
              background: `conic-gradient(var(--te) ${analytics.avgPct}%, var(--track) 0)`,
            }}
          >
            <span className="w-12 h-12 rounded-full bg-[var(--surface)] grid place-items-center">
              {analytics.avgPct}%
            </span>
          </div>
          <div>
            <div className="text-xs font-semibold text-[var(--mut)]">
              {t('Average Score', 'اوسط اسکور')}
            </div>
            <div className="text-2xl font-extrabold tabular-nums">{analytics.avgPct}%</div>
          </div>
        </div>

        <div className="bb-card a" style={{ '--c': '#ff6a3d' } as React.CSSProperties}>
          <div className="text-xs font-semibold text-[var(--mut)]">
            {t('Tests Completed', 'مکمل کردہ ٹیسٹ')}
          </div>
          <div className="text-3xl font-extrabold mt-1 tabular-nums">{analytics.total}</div>
          <div className="text-xs text-[var(--mut)] mt-1 tabular-nums">
            {t(`${analytics.reviewedCount} reviewed by teacher`, `${analytics.reviewedCount} استاد کی طرف سے چیک شدہ`)}
          </div>
        </div>

        <div className="bb-card a" style={{ '--c': '#3b82f6' } as React.CSSProperties}>
          <div className="text-xs font-semibold text-[var(--mut)]">
            {t('Best Score', 'بہترین اسکور')}
          </div>
          <div className="text-3xl font-extrabold mt-1 tabular-nums">{analytics.bestPct}%</div>
          <div className="text-xs text-[var(--mut)] mt-1">
            {t('Peak performance', 'اعلیٰ ترین کارکردگی')}
          </div>
        </div>

        <div className="bb-card a" style={{ '--c': '#16a34a' } as React.CSSProperties}>
          <div className="text-xs font-semibold text-[var(--mut)]">
            {t('Questions Mastered', 'درست حل شدہ سوالات')}
          </div>
          <div className="text-3xl font-extrabold mt-1 tabular-nums">
            {analytics.totalCorrect} / {analytics.totalQuestions}
          </div>
          <div className="text-xs text-[var(--mut)] mt-1">
            {t('Cumulative accuracy', 'مجموعی درستگی')}
          </div>
        </div>
      </div>

      {/* Analytics Charts */}
      {myAttempts.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Score Progression Bar Chart */}
          <div className="bb-panel a">
            <h2 className="text-xl font-extrabold mb-1">
              {t('Recent Score Progression', 'حالیہ اسکور کا رجحان')}
            </h2>
            <p className="text-xs text-[var(--mut)] mb-5">
              {t(`Last ${analytics.recentTrend.length} assessments`, `آخری ${analytics.recentTrend.length} امتحانات`)}
            </p>

            <div className="flex items-end gap-3 h-44 pt-4">
              {analytics.recentTrend.map((a, idx) => {
                const subLabel = trSubject(a.subject, isUrdu);
                return (
                  <div key={a.id || idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-xs font-extrabold tabular-nums">{a.percentage}%</span>
                    <div
                      className="w-full max-w-[42px] rounded-t-xl transition-all duration-500"
                      style={{
                        height: `${Math.max(10, a.percentage)}%`,
                        background:
                          a.percentage >= 75
                            ? 'linear-gradient(180deg, var(--te), #38d9a9)'
                            : a.percentage >= 50
                            ? 'linear-gradient(180deg, var(--su), #ff9a3d)'
                            : 'linear-gradient(180deg, var(--co), var(--pk))',
                      }}
                      title={`${a.title}: ${a.percentage}%`}
                    />
                    <span className="text-[11px] text-[var(--mut)] truncate max-w-[54px]" title={subLabel}>
                      {subLabel.slice(0, 8)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Subject Mastery Breakdown */}
          <div className="bb-panel a">
            <h2 className="text-xl font-extrabold mb-1">
              {t('Subject Mastery', 'مضمون وار مہارت')}
            </h2>
            <p className="text-xs text-[var(--mut)] mb-5">
              {t('Instant performance breakdown by subject', 'ہر مضمون کے لحاظ سے فوری کارکردگی')}
            </p>

            <div className="space-y-3.5">
              {analytics.subjectBreakdown.map((item) => (
                <div key={item.subject}>
                  <div className="flex items-center justify-between text-sm font-bold mb-1">
                    <span>{trSubject(item.subject, isUrdu)}</span>
                    <span className="tabular-nums text-[var(--mut)]">
                      {item.avg}% ({item.count}{' '}
                      {isUrdu ? 'ٹیسٹ' : `test${item.count > 1 ? 's' : ''}`})
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full overflow-hidden" style={{ background: 'var(--track)' }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${item.avg}%`,
                        background: 'linear-gradient(90deg, var(--co), var(--te))',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Attempt History */}
      <div className="bb-panel a">
        <h2 className="text-xl font-extrabold mb-4">
          {t('Assessment Reports & Grades', 'امتحانی رپورٹس اور گریڈز')}
        </h2>
        {myAttempts.length === 0 ? (
          <div className="text-center py-8 space-y-3">
            <p className="text-[var(--mut)] text-sm">
              {t(
                "You haven't completed any quizzes yet. Take your first MCQ quiz to unlock instant analytics!",
                'آپ نے ابھی تک کوئی کوئز مکمل نہیں کیا۔ فوری تجزیہ دیکھنے کے لیے اپنا پہلا کوئز حل کریں!'
              )}
            </p>
            <button type="button" onClick={() => onNavigate('quiz')} className="bb-btn sm">
              {t('Start First Quiz →', 'پہلا کوئز شروع کریں ←')}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {myAttempts.map((a) => (
              <div
                key={a.id}
                className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[var(--mut)]">
                    <span className={a.teacherReviewed ? 'text-emerald-500 font-bold' : 'text-[var(--co)] font-bold'}>
                      {a.teacherReviewed
                        ? t('✓ Teacher Reviewed', '✓ استاد کا چیک شدہ')
                        : t('Auto-Graded', 'خودکار جانچ')}
                    </span>
                    <span> · </span>
                    <span>{trBoard(a.board, isUrdu)}</span>
                    <span> · </span>
                    <span>{trSubject(a.subject, isUrdu)}</span>
                  </div>
                  <div className="font-extrabold text-base">{a.title}</div>
                  <div className="text-xs text-[var(--mut)] tabular-nums">
                    {t('Score:', 'اسکور:')}{' '}
                    {a.teacherReviewed ? a.teacherMarks : a.autoScore}/{a.maxScore} ({a.percentage}%) ·{' '}
                    {a.correctCount}/{a.totalQuestions} {t('correct', 'درست')} · {a.durationSeconds}
                    {t('s', ' سیکنڈ')}
                  </div>
                  {a.teacherFeedback && (
                    <div className="text-xs text-[var(--te)] font-semibold pt-1">
                      {t('Teacher Remark:', 'استاد کے ریمارکس:')} {a.teacherFeedback}
                    </div>
                  )}
                  {alertFeedback[a.id] && (
                    <div className="text-xs text-[var(--co)] font-semibold">{alertFeedback[a.id]}</div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setSelectedAttempt(a)} className="bb-btn gh sm">
                    <Eye className="w-4 h-4" />
                    <span>{t('Explanations', 'وضاحتیں')}</span>
                  </button>
                  <button type="button" onClick={() => exportAttemptReportPdf(a)} className="bb-btn te sm">
                    <Download className="w-4 h-4" />
                    <span>PDF</span>
                  </button>
                  <button type="button" onClick={() => handleSendParentAlert(a)} className="bb-btn sm">
                    <Mail className="w-4 h-4" />
                    <span>
                      {a.parentNotified
                        ? t('Resend Alert', 'دوبارہ اطلاع بھیجیں')
                        : t('Notify Parent', 'والدین کو اطلاع دیں')}
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Streak, Points & Achievements Bar */}
      <div className="bb-panel a flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[var(--surface-soft)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-4 text-sm font-extrabold">
            <span className="inline-flex items-center gap-1.5 text-[var(--co)]">
              <Flame className="w-4 h-4" />
              <span className="tabular-nums">
                {myStanding?.currentStreak ?? 0} {t('Day Streak', 'دن کا تسلسل')}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--te)]">
              <Trophy className="w-4 h-4" />
              <span className="tabular-nums">
                {myStanding?.totalPoints ?? 0} {t('Points', 'پوائنٹس')}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--sk)]">
              <Award className="w-4 h-4" />
              <span>
                {myStanding && myStanding.badges.length > 0
                  ? myStanding.badges.join(' · ')
                  : t(
                      'Complete quizzes & daily sprint to unlock badges',
                      'بیجز حاصل کرنے کے لیے کوئز اور ڈیلی چیلنج مکمل کریں'
                    )}
              </span>
            </span>
          </div>
          <p className="text-xs text-[var(--mut)] m-0 tabular-nums">
            {t('Best Streak:', 'بہترین تسلسل:')} {myStanding?.bestStreak ?? 0}{' '}
            {t('days', 'دن')} · {t('Saved Bookmarks:', 'محفوظ بُک مارکس:')} {bookmarks.length}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button type="button" onClick={() => onNavigate('daily-challenge')} className="bb-btn sm">
            {t('Daily Challenge', 'ڈیلی چیلنج')}
          </button>
          <button type="button" onClick={() => onNavigate('leaderboard')} className="bb-btn gh sm">
            {t('Leaderboard', 'لیڈربورڈ')}
          </button>
        </div>
      </div>

      {/* Saved MCQ Bookmarks */}
      <div className="bb-panel a">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-[var(--co)]" />
            <h2 className="text-xl font-extrabold m-0">
              {t(`Saved Question Bookmarks (${bookmarks.length})`, `محفوظ سوالات (${bookmarks.length})`)}
            </h2>
          </div>
          <button type="button" onClick={() => onNavigate('mcqs')} className="bb-btn gh sm">
            {t('Browse MCQs Bank', 'MCQs بینک دیکھیں')}
          </button>
        </div>

        {bookmarks.length === 0 ? (
          <p className="text-sm text-[var(--mut)] m-0">
            {t(
              'No saved bookmarks yet. Click "Save" on any MCQ in the MCQs Bank to review tricky questions here.',
              'ابھی کوئی سوال محفوظ نہیں ہے۔ مشکل سوالات یہاں محفوظ کرنے کے لیے MCQs بینک میں "محفوظ کریں" پر کلک کریں۔'
            )}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {bookmarks.map((bm) => {
              const matchedQuestion = questions.find(
                (q) => q.id === bm.questionId || q.id.replace(/[^a-zA-Z0-9_-]/g, '_') === bm.questionId
              );
              return (
                <div
                  key={bm.id}
                  className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="text-xs font-bold text-[var(--co)]">
                      {trBoard(bm.board, isUrdu)} · {trGrade(bm.grade, isUrdu)} ·{' '}
                      {trSubject(bm.subject, isUrdu)}
                    </div>
                    <div className="text-sm font-bold leading-snug line-clamp-2" dir="auto">
                      {bm.questionText}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={t('Remove bookmark', 'بُک مارک ہٹائیں')}
                    onClick={() => {
                      if (matchedQuestion) {
                        void toggleBookmark(matchedQuestion);
                      } else {
                        void toggleBookmark({
                          id: bm.questionId,
                          authorId: 'system',
                          authorName: 'Student',
                          board: bm.board,
                          grade: bm.grade,
                          subject: bm.subject,
                          difficulty: 'Medium',
                          questionText: bm.questionText,
                          options: [],
                          explanation: '',
                          marks: 1,
                          isPublished: true,
                        });
                      }
                    }}
                    className="p-2 rounded-xl border border-[var(--ln)] bg-[var(--surface)] text-[var(--mut)] hover:text-rose-500 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Parent Notification Log */}
      {notifications.length > 0 && (
        <div className="bb-panel a">
          <h2 className="text-xl font-extrabold mb-3">
            {t('Parent Email Notification Log', 'والدین کو بھیجی گئی ای میلز کا ریکارڈ')}
          </h2>
          <div className="space-y-2">
            {notifications.slice(0, 10).map((n) => (
              <div
                key={n.id}
                className="p-3 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <strong>{n.quizTitle}</strong> → <span dir="ltr">{n.parentEmail}</span> ·{' '}
                  <span className="tabular-nums">{n.scoreText}</span>
                </div>
                <span className="font-bold text-[var(--te)]">
                  {n.deliveryStatus === 'sent_smtp'
                    ? t('Delivered via Email', 'ای میل کے ذریعے موصول')
                    : n.deliveryStatus === 'logged_no_smtp'
                    ? t('Logged (SMTP not configured)', 'ریکارڈ محفوظ (SMTP ترتیب نہیں دیا گیا)')
                    : t('Delivery Failed', 'ترسیل ناکام')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Explanations Review Modal */}
      {selectedAttempt && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bb-panel max-w-3xl w-full max-h-[88vh] overflow-y-auto text-start">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--ln)]">
              <div>
                <h2 className="text-xl font-extrabold">{selectedAttempt.title}</h2>
                <p className="text-xs text-[var(--mut)] mt-1 tabular-nums">
                  {trBoard(selectedAttempt.board, isUrdu)} · {trSubject(selectedAttempt.subject, isUrdu)} ·{' '}
                  {t('Score:', 'اسکور:')} {selectedAttempt.percentage}%
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAttempt(null)}
                aria-label={t('Close', 'بند کریں')}
                className="w-9 h-9 rounded-full border border-[var(--ln)] grid place-items-center bg-[var(--surface-alt)] text-[var(--ink)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 space-y-4">
              {selectedAttempt.items.map((item, idx) => (
                <div key={idx} className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-2">
                  <div className="font-bold text-sm" dir="auto">
                    {idx + 1}. {item.questionText}
                  </div>
                  <div className="space-y-1">
                    {item.options.map((opt, oIdx) => {
                      const sel = item.selectedIndices.includes(oIdx);
                      return (
                        <div
                          key={oIdx}
                          dir="auto"
                          className={`bb-opt ${opt.isCorrect ? 'ok' : sel ? 'bad' : ''} py-2 px-3 mb-0 text-xs cursor-default`}
                        >
                          <span>{sel ? '✓' : '○'}</span>
                          <span>{opt.text}</span>
                        </div>
                      );
                    })}
                  </div>
                  {item.explanation && (
                    <p className="text-xs text-[var(--mut)] m-0" dir="auto">
                      💡 <strong className="text-[var(--ink)]">{t('Explanation:', 'وضاحت:')}</strong>{' '}
                      {item.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[var(--ln)] flex justify-end gap-2">
              <button type="button" onClick={() => exportAttemptReportPdf(selectedAttempt)} className="bb-btn te sm">
                <Download className="w-4 h-4" />
                <span>{t('Download PDF', 'PDF ڈاؤن لوڈ')}</span>
              </button>
              <button type="button" onClick={() => setSelectedAttempt(null)} className="bb-btn gh sm">
                {t('Close', 'بند کریں')}
              </button>
            </div>
          </div>
        </div>
      )}
        </>
      )}
    </section>
  );
};
