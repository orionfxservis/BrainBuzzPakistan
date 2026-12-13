import React, { useMemo, useState } from 'react';
import { Award, Bookmark, Download, Eye, Flame, Mail, Trash2, Trophy, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { exportAnalyticsSummaryPdf, exportAttemptReportPdf } from '../lib/pdfExport';
import type { PageRoute, QuizAttempt } from '../types';

interface DashboardPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { user, profile, accountStatus, isAccountApproved, logout } = useAuth();
  const { attempts, notifications, bookmarks, leaderboard, questions, toggleBookmark, sendParentNotification } = useData();
  const [selectedAttempt, setSelectedAttempt] = useState<QuizAttempt | null>(null);
  const [alertFeedback, setAlertFeedback] = useState<Record<string, string>>({});

  const myAttempts = useMemo(() => {
    if (!user) return [];
    return attempts.filter((a) => a.studentId === user.uid);
  }, [attempts, user]);

  const myStanding = useMemo(() => {
    if (!user) return null;
    return leaderboard.find((e) => e.uid === user.uid) || null;
  }, [leaderboard, user]);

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
          <h1 className="text-2xl font-extrabold">Sign In for Your Dashboard</h1>
          <p className="text-sm text-[var(--mut)]">
            Track your automated scores, subject mastery analytics, teacher remarks, PDF reports, and parent alerts.
          </p>
          <button type="button" onClick={() => onNavigate('login')} className="bb-btn">
            Sign In / Sign Up →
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
            {accountStatus === 'hold' ? 'Account Currently On Hold' : 'Pending Administrator Approval'}
          </h1>
          <p className="text-sm text-[var(--mut)]">
            {accountStatus === 'hold'
              ? 'Your access has been placed on hold by an administrator. Contact support or your administrator.'
              : 'Your account is verified and awaiting administrator approval in Manage Users.'}
          </p>
          <button
            type="button"
            onClick={async () => {
              await logout();
              onNavigate('home');
            }}
            className="bb-btn gh sm"
          >
            Sign Out
          </button>
        </div>
      </section>
    );
  }

  const handleSendParentAlert = async (attempt: QuizAttempt) => {
    if (!profile.parentEmail && !attempt.parentEmail) {
      setAlertFeedback((prev) => ({
        ...prev,
        [attempt.id]: 'Add parent email in Profile first.',
      }));
      return;
    }
    setAlertFeedback((prev) => ({ ...prev, [attempt.id]: 'Sending...' }));
    const res = await sendParentNotification({ attempt });
    setAlertFeedback((prev) => ({ ...prev, [attempt.id]: res.message }));
  };

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="a text-3xl sm:text-4xl font-extrabold tracking-tight">
            {profile.displayName}&apos;s Dashboard
          </h1>
          <p className="a text-sm text-[var(--mut)] mt-1">
            Role: <strong className="text-[var(--co)] capitalize">{profile.role}</strong> · {profile.board} ·{' '}
            {profile.grade}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={() => onNavigate('quiz')} className="bb-btn sm">
            New Quiz →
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
            <span>Export Analytics PDF</span>
          </button>
        </div>
      </div>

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
            <div className="text-xs font-semibold text-[var(--mut)]">Average Score</div>
            <div className="text-2xl font-extrabold tabular-nums">{analytics.avgPct}%</div>
          </div>
        </div>

        <div className="bb-card a" style={{ '--c': '#ff6a3d' } as React.CSSProperties}>
          <div className="text-xs font-semibold text-[var(--mut)]">Tests Completed</div>
          <div className="text-3xl font-extrabold mt-1 tabular-nums">{analytics.total}</div>
          <div className="text-xs text-[var(--mut)] mt-1 tabular-nums">
            {analytics.reviewedCount} reviewed by teacher
          </div>
        </div>

        <div className="bb-card a" style={{ '--c': '#3b82f6' } as React.CSSProperties}>
          <div className="text-xs font-semibold text-[var(--mut)]">Best Score</div>
          <div className="text-3xl font-extrabold mt-1 tabular-nums">{analytics.bestPct}%</div>
          <div className="text-xs text-[var(--mut)] mt-1">Peak performance</div>
        </div>

        <div className="bb-card a" style={{ '--c': '#16a34a' } as React.CSSProperties}>
          <div className="text-xs font-semibold text-[var(--mut)]">Questions Mastered</div>
          <div className="text-3xl font-extrabold mt-1 tabular-nums">
            {analytics.totalCorrect} / {analytics.totalQuestions}
          </div>
          <div className="text-xs text-[var(--mut)] mt-1">Cumulative accuracy</div>
        </div>
      </div>

      {/* Analytics Charts */}
      {myAttempts.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Score Progression Bar Chart */}
          <div className="bb-panel a">
            <h2 className="text-xl font-extrabold mb-1">Recent Score Progression</h2>
            <p className="text-xs text-[var(--mut)] mb-5">Last {analytics.recentTrend.length} assessments</p>

            <div className="flex items-end gap-3 h-44 pt-4">
              {analytics.recentTrend.map((a, idx) => (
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
                  <span className="text-[11px] text-[var(--mut)] truncate max-w-[54px]" title={a.subject}>
                    {a.subject.slice(0, 6)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Subject Mastery Breakdown */}
          <div className="bb-panel a">
            <h2 className="text-xl font-extrabold mb-1">Subject Mastery</h2>
            <p className="text-xs text-[var(--mut)] mb-5">Instant performance breakdown by subject</p>

            <div className="space-y-3.5">
              {analytics.subjectBreakdown.map((item) => (
                <div key={item.subject}>
                  <div className="flex items-center justify-between text-sm font-bold mb-1">
                    <span>{item.subject}</span>
                    <span className="tabular-nums text-[var(--mut)]">
                      {item.avg}% ({item.count} test{item.count > 1 ? 's' : ''})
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
        <h2 className="text-xl font-extrabold mb-4">Assessment Reports &amp; Grades</h2>
        {myAttempts.length === 0 ? (
          <div className="text-center py-8 space-y-3">
            <p className="text-[var(--mut)] text-sm">
              You haven&apos;t completed any quizzes yet. Take your first MCQ quiz to unlock instant analytics!
            </p>
            <button type="button" onClick={() => onNavigate('quiz')} className="bb-btn sm">
              Start First Quiz →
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
                      {a.teacherReviewed ? '✓ Teacher Reviewed' : 'Auto-Graded'}
                    </span>
                    <span> · </span>
                    <span>{a.board}</span>
                    <span> · </span>
                    <span>{a.subject}</span>
                  </div>
                  <div className="font-extrabold text-base">{a.title}</div>
                  <div className="text-xs text-[var(--mut)] tabular-nums">
                    Score: {a.teacherReviewed ? a.teacherMarks : a.autoScore}/{a.maxScore} ({a.percentage}%) ·{' '}
                    {a.correctCount}/{a.totalQuestions} correct · {a.durationSeconds}s
                  </div>
                  {a.teacherFeedback && (
                    <div className="text-xs text-[var(--te)] font-semibold pt-1">
                      Teacher Remark: {a.teacherFeedback}
                    </div>
                  )}
                  {alertFeedback[a.id] && (
                    <div className="text-xs text-[var(--co)] font-semibold">{alertFeedback[a.id]}</div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setSelectedAttempt(a)} className="bb-btn gh sm">
                    <Eye className="w-4 h-4" />
                    <span>Explanations</span>
                  </button>
                  <button type="button" onClick={() => exportAttemptReportPdf(a)} className="bb-btn te sm">
                    <Download className="w-4 h-4" />
                    <span>PDF</span>
                  </button>
                  <button type="button" onClick={() => handleSendParentAlert(a)} className="bb-btn sm">
                    <Mail className="w-4 h-4" />
                    <span>{a.parentNotified ? 'Resend Alert' : 'Notify Parent'}</span>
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
              <span className="tabular-nums">{myStanding?.currentStreak ?? 0} Day Streak</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--te)]">
              <Trophy className="w-4 h-4" />
              <span className="tabular-nums">{myStanding?.totalPoints ?? 0} Points</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--sk)]">
              <Award className="w-4 h-4" />
              <span>
                {myStanding && myStanding.badges.length > 0
                  ? myStanding.badges.join(' · ')
                  : 'Complete quizzes & daily sprint to unlock badges'}
              </span>
            </span>
          </div>
          <p className="text-xs text-[var(--mut)] m-0 tabular-nums">
            Best Streak: {myStanding?.bestStreak ?? 0} days · Saved Bookmarks: {bookmarks.length}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button type="button" onClick={() => onNavigate('daily-challenge')} className="bb-btn sm">
            Daily Challenge
          </button>
          <button type="button" onClick={() => onNavigate('leaderboard')} className="bb-btn gh sm">
            Leaderboard
          </button>
        </div>
      </div>

      {/* Saved MCQ Bookmarks */}
      <div className="bb-panel a">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-[var(--co)]" />
            <h2 className="text-xl font-extrabold m-0">Saved Question Bookmarks ({bookmarks.length})</h2>
          </div>
          <button type="button" onClick={() => onNavigate('mcqs')} className="bb-btn gh sm">
            Browse MCQs Bank
          </button>
        </div>

        {bookmarks.length === 0 ? (
          <p className="text-sm text-[var(--mut)] m-0">
            No saved bookmarks yet. Click &ldquo;Save&rdquo; on any MCQ in the MCQs Bank to review tricky questions here.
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
                      {bm.board} · {bm.grade} · {bm.subject}
                    </div>
                    <div className="text-sm font-bold leading-snug line-clamp-2">{bm.questionText}</div>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove bookmark"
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
          <h2 className="text-xl font-extrabold mb-3">Parent Email Notification Log</h2>
          <div className="space-y-2">
            {notifications.slice(0, 10).map((n) => (
              <div
                key={n.id}
                className="p-3 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <strong>{n.quizTitle}</strong> → {n.parentEmail} · <span className="tabular-nums">{n.scoreText}</span>
                </div>
                <span className="font-bold text-[var(--te)]">
                  {n.deliveryStatus === 'sent_smtp'
                    ? 'Delivered via Email'
                    : n.deliveryStatus === 'logged_no_smtp'
                    ? 'Logged (SMTP not configured)'
                    : 'Delivery Failed'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Explanations Review Modal */}
      {selectedAttempt && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bb-panel max-w-3xl w-full max-h-[88vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--ln)]">
              <div>
                <h2 className="text-xl font-extrabold">{selectedAttempt.title}</h2>
                <p className="text-xs text-[var(--mut)] mt-1 tabular-nums">
                  {selectedAttempt.board} · {selectedAttempt.subject} · Score: {selectedAttempt.percentage}%
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAttempt(null)}
                className="w-9 h-9 rounded-full border border-[var(--ln)] grid place-items-center bg-[var(--surface-alt)] text-[var(--ink)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 space-y-4">
              {selectedAttempt.items.map((item, idx) => (
                <div key={idx} className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-2">
                  <div className="font-bold text-sm">
                    {idx + 1}. {item.questionText}
                  </div>
                  <div className="space-y-1">
                    {item.options.map((opt, oIdx) => {
                      const sel = item.selectedIndices.includes(oIdx);
                      return (
                        <div
                          key={oIdx}
                          className={`bb-opt ${opt.isCorrect ? 'ok' : sel ? 'bad' : ''} py-2 px-3 mb-0 text-xs cursor-default`}
                        >
                          <span>{sel ? '✓' : '○'}</span>
                          <span>{opt.text}</span>
                        </div>
                      );
                    })}
                  </div>
                  {item.explanation && (
                    <p className="text-xs text-[var(--mut)] m-0">
                      💡 <strong className="text-[var(--ink)]">Explanation:</strong> {item.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[var(--ln)] flex justify-end gap-2">
              <button type="button" onClick={() => exportAttemptReportPdf(selectedAttempt)} className="bb-btn te sm">
                <Download className="w-4 h-4" />
                <span>Download PDF</span>
              </button>
              <button type="button" onClick={() => setSelectedAttempt(null)} className="bb-btn gh sm">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
