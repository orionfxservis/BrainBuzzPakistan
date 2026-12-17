import React, { useEffect, useMemo, useState } from 'react';
import { Award, Calendar, CheckCircle2, Flame, RotateCcw, Sparkles, Trophy, XCircle } from 'lucide-react';
import { StudentOnboardingForm, isStudentFormComplete } from '../components/StudentOnboardingForm';
import { useAuth } from '../context/AuthContext';
import { getPakistanDateKey, useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { trBoard, trDifficulty, trGrade, trSubject } from '../lib/i18n';
import type { PageRoute, Question } from '../types';

interface DailyChallengePageProps {
  onNavigate: (route: PageRoute) => void;
}

function seededIndex(seedStr: string, mod: number): number {
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i += 1) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash) % Math.max(1, mod);
}

export const DailyChallengePage: React.FC<DailyChallengePageProps> = ({ onNavigate }) => {
  const { user, profile } = useAuth();
  const { questions, leaderboard, recordDailyChallengeCompletion } = useData();
  const { t, isUrdu } = useLanguage();
  const needsStudentForm = Boolean(
    user && profile && profile.role === 'student' && !isStudentFormComplete(profile)
  );

  const todayKey = useMemo(() => getPakistanDateKey(0), []);
  const storageKey = `bb_daily_done_${todayKey}`;

  const dailyQuestions = useMemo<Question[]>(() => {
    const published = questions.filter((q) => q.isPublished && q.options.length >= 2);
    if (published.length === 0) return [];
    const selected: Question[] = [];
    const usedIds = new Set<string>();
    const target = Math.min(5, published.length);
    for (let slot = 0; slot < target * 4 && selected.length < target; slot += 1) {
      const idx = seededIndex(`${todayKey}_slot_${slot}`, published.length);
      const q = published[idx];
      if (q && !usedIds.has(q.id)) {
        usedIds.add(q.id);
        selected.push(q);
      }
    }
    return selected;
  }, [questions, todayKey]);

  const myEntry = useMemo(
    () => (user ? leaderboard.find((e) => e.uid === user.uid) || null : null),
    [leaderboard, user]
  );

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [earnedPoints, setEarnedPoints] = useState<number | null>(null);
  const [savedTodayLocally, setSavedTodayLocally] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(storageKey));
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (myEntry?.lastChallengeDate === todayKey) {
      setSavedTodayLocally(true);
    }
  }, [myEntry, todayKey]);

  const alreadyCompletedToday =
    myEntry?.lastChallengeDate === todayKey || savedTodayLocally;

  const correctCount = useMemo(() => {
    return dailyQuestions.reduce((acc, q) => {
      const chosen = answers[q.id];
      if (chosen !== undefined && q.options[chosen]?.isCorrect) {
        return acc + 1;
      }
      return acc;
    }, 0);
  }, [dailyQuestions, answers]);

  const handleSelect = (qId: string, optionIdx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const handleSubmit = async () => {
    if (dailyQuestions.length === 0) return;
    setSubmitted(true);
    setSaving(true);
    try {
      const res = await recordDailyChallengeCompletion({
        correctCount,
        totalQuestions: dailyQuestions.length,
      });
      setEarnedPoints(res.earnedPoints);
      setSavedTodayLocally(true);
      try {
        localStorage.setItem(storageKey, `${correctCount}/${dailyQuestions.length}`);
      } catch {
        // ignore storage error
      }
    } finally {
      setSaving(false);
    }
  };

  const handleResetPractice = () => {
    setAnswers({});
    setSubmitted(false);
    setEarnedPoints(null);
  };

  const answeredCount = Object.keys(answers).length;
  const currentStreakVal = myEntry?.currentStreak ?? (alreadyCompletedToday ? 1 : 0);
  const bestStreakVal = myEntry?.bestStreak ?? (alreadyCompletedToday ? 1 : 0);

  if (needsStudentForm) {
    return (
      <section className="w-full px-4 sm:px-6 lg:px-10 py-9">
        <StudentOnboardingForm
          title={t(
            'Complete Student Form Before Daily Challenge',
            'ڈیلی چیلنج شروع کرنے سے پہلے اسٹوڈنٹ فارم مکمل کریں'
          )}
          submitLabel={t('Save & Start Daily Challenge →', 'محفوظ کریں اور ڈیلی چیلنج شروع کریں ←')}
        />
      </section>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 pt-8 pb-8 space-y-6 text-start">
      {/* Header & Streak Banner */}
      <div className="bb-panel a flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
            {t('Daily Pakistan Study Challenge', 'روزانہ تعلیمی چیلنج')}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight m-0">
            {t('Daily 5-Question Sprint & Learning Streak', 'روزانہ 5 سوالات اور لرننگ اسٹرک')}
          </h1>
          <p className="text-sm sm:text-base text-[var(--mut)] m-0">
            {t(
              'Solve today’s curated set across Boards and Subjects. Complete each day before midnight PKT to build your learning streak and climb the leaderboard.',
              'آج کے منتخب 5 سوالات حل کریں اور روزانہ اپنی تعلیمی اسٹرک اور پوائنٹس بڑھائیں۔'
            )}
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-[var(--mut)] pt-1">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[var(--te)]" />
              <span>
                {t('Today (PKT):', 'آج (پاکستان وقت):')} {todayKey}
              </span>
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-[var(--co)]" />
              <span className="tabular-nums">
                {t(
                  `Current Streak: ${currentStreakVal} days`,
                  `موجودہ اسٹرک: ${currentStreakVal} دن`
                )}
              </span>
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[var(--sk)]" />
              <span className="tabular-nums">
                {t(
                  `Best Streak: ${bestStreakVal} days`,
                  `بہترین اسٹرک: ${bestStreakVal} دن`
                )}
              </span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button type="button" onClick={() => onNavigate('leaderboard')} className="bb-btn te sm">
            <Trophy className="w-4 h-4" />
            <span>{t('View Leaderboard', 'لیڈربورڈ دیکھیں')}</span>
          </button>
          {!user && (
            <button type="button" onClick={() => onNavigate('login')} className="bb-btn gh sm">
              <Sparkles className="w-4 h-4" />
              <span>{t('Sign in to Save Streak', 'اسٹرک محفوظ کرنے کے لیے سائن ان کریں')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Completion Status Notice */}
      {alreadyCompletedToday && !submitted && (
        <div className="p-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm font-bold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>
              {t(
                'You already completed today’s Daily Challenge! You can still practice today’s questions below.',
                'آپ آج کا ڈیلی چیلنج مکمل کر چکے ہیں! آپ ذیل میں دوبارہ مشق بھی کر سکتے ہیں۔'
              )}
            </span>
          </div>
          <button type="button" onClick={() => onNavigate('leaderboard')} className="bb-btn gh sm">
            {t('Check Your Rank', 'اپنا رینک دیکھیں')}
          </button>
        </div>
      )}

      {/* Results Banner After Submission */}
      {submitted && (
        <div className="bb-panel a bg-[var(--surface-soft)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--te)]">
              {t('Daily Challenge Complete', 'ڈیلی چیلنج مکمل')}
            </div>
            <h2 className="text-2xl font-extrabold m-0 tabular-nums">
              {t('Score:', 'اسکور:')} {correctCount}/{dailyQuestions.length} (
              {Math.round((correctCount / Math.max(1, dailyQuestions.length)) * 100)}%)
            </h2>
            <p className="text-sm text-[var(--mut)] m-0">
              {earnedPoints !== null && (
                <span className="font-bold text-[var(--co)]">
                  {t(`+${earnedPoints} points earned! `, `+${earnedPoints} پوائنٹس حاصل ہوئے! `)}
                </span>
              )}
              {user
                ? t(
                    'Your streak and leaderboard score have been synced.',
                    'آپ کی اسٹرک اور لیڈربورڈ پوائنٹس محفوظ ہو چکے ہیں۔'
                  )
                : t(
                    'Sign in with Google to save your daily streak to the global Leaderboard.',
                    'لیڈربورڈ پر اپنا رینک محفوظ کرنے کے لیے سائن ان کریں۔'
                  )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button type="button" onClick={handleResetPractice} className="bb-btn gh sm">
              <RotateCcw className="w-4 h-4" />
              <span>{t('Retry Practice', 'دوبارہ مشق کریں')}</span>
            </button>
            <button type="button" onClick={() => onNavigate('leaderboard')} className="bb-btn sm">
              <Trophy className="w-4 h-4" />
              <span>{t('Leaderboard', 'لیڈربورڈ')}</span>
            </button>
          </div>
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-4">
        {dailyQuestions.map((q, idx) => {
          const chosen = answers[q.id];
          const showUrdu = isUrdu && Boolean(q.urduQuestionText);
          const promptText = showUrdu ? q.urduQuestionText! : q.questionText;

          return (
            <div key={q.id} className="bb-panel a space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[var(--mut)]">
                <span className="tabular-nums text-[var(--co)]">
                  {t(
                    `Question ${idx + 1} of ${dailyQuestions.length}`,
                    `سوال ${idx + 1} از ${dailyQuestions.length}`
                  )}
                </span>
                <span>
                  {trBoard(q.board, isUrdu)} · {trGrade(q.grade, isUrdu)} ·{' '}
                  {trSubject(q.subject, isUrdu)} · {trDifficulty(q.difficulty, isUrdu)}
                </span>
              </div>

              <h3
                dir={showUrdu ? 'rtl' : 'auto'}
                className="text-lg font-bold leading-relaxed m-0"
              >
                {promptText}
              </h3>

              <div className="space-y-2">
                {q.options.map((opt, optIdx) => {
                  const isSelected = chosen === optIdx;
                  const stateClass = !submitted
                    ? isSelected
                      ? 'sel'
                      : ''
                    : opt.isCorrect
                    ? 'ok'
                    : isSelected
                    ? 'bad'
                    : '';

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleSelect(q.id, optIdx)}
                      className={`bb-opt ${stateClass}`}
                    >
                      <span className="w-7 h-7 rounded-full border border-[var(--ln)] grid place-items-center text-xs font-extrabold shrink-0">
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span dir="auto" className="flex-1">
                        {opt.text}
                      </span>
                      {submitted && opt.isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                      {submitted && isSelected && !opt.isCorrect && (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (q.explanation || q.urduExplanation) && (
                <div
                  dir="auto"
                  className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] text-xs sm:text-sm text-[var(--mut)] leading-relaxed"
                >
                  <strong className="text-[var(--ink)]">{t('Explanation:', 'وضاحت:')} </strong>
                  {isUrdu && q.urduExplanation ? q.urduExplanation : q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Submit Bar */}
      {!submitted && dailyQuestions.length > 0 && (
        <div className="bb-panel a flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm font-bold text-[var(--mut)] tabular-nums">
            {t(
              `Answered ${answeredCount} of ${dailyQuestions.length} questions`,
              `${dailyQuestions.length} میں سے ${answeredCount} سوالات کے جواب دیے گئے`
            )}
          </div>
          <button
            type="button"
            disabled={saving || answeredCount === 0}
            onClick={handleSubmit}
            className="bb-btn"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {saving
                ? t('Submitting...', 'محفوظ ہو رہا ہے...')
                : t('Submit Daily Challenge', 'ڈیلی چیلنج جمع کروائیں')}
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
