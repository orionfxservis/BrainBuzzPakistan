import React, { useMemo, useState } from 'react';
import { Award, Flame, Medal, Sparkles, Trophy, Zap } from 'lucide-react';
import { ALL_GRADES, BOARDS } from '../data/syllabusData';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { trBoard, trGrade } from '../lib/i18n';
import type { PageRoute } from '../types';

interface LeaderboardPageProps {
  onNavigate: (route: PageRoute) => void;
}

const BADGE_LEGEND = [
  {
    name: 'First Steps',
    urName: 'پہلا قدم',
    desc: 'Completed your first online quiz or daily sprint',
    urDesc: 'پہلا آن لائن کوئز یا ڈیلی چیلنج مکمل کیا',
  },
  {
    name: 'Daily Challenger',
    urName: 'ڈیلی چیلنجر',
    desc: 'Completed a Daily Challenge sprint',
    urDesc: 'روزانہ ڈیلی چیلنج مکمل کیا',
  },
  {
    name: '3-Day Streak',
    urName: '3 دن کی اسٹرک',
    desc: 'Maintained a 3-day consecutive Daily Challenge streak',
    urDesc: 'مسلسل 3 دن ڈیلی چیلنج مکمل کیا',
  },
  {
    name: '7-Day Streak',
    urName: '7 دن کی اسٹرک',
    desc: 'Maintained a 7-day consecutive Daily Challenge streak',
    urDesc: 'مسلسل 7 دن ڈیلی چیلنج مکمل کیا',
  },
  {
    name: 'Top Scorer',
    urName: 'ٹاپ اسکورر',
    desc: 'Achieved 85%+ average score across quizzes',
    urDesc: 'کوئز میں 85% یا زائد اوسط نمبر حاصل کیے',
  },
  {
    name: 'Quiz Explorer',
    urName: 'کوئز ایکسپلورر',
    desc: 'Completed 5 or more quizzes',
    urDesc: '5 یا اس سے زائد کوئز مکمل کیے',
  },
  {
    name: 'Exam Master',
    urName: 'امتحانی ماہر',
    desc: 'Completed 15 or more quizzes',
    urDesc: '15 یا اس سے زائد کوئز مکمل کیے',
  },
  {
    name: 'Honor Roll',
    urName: 'آنر رول',
    desc: 'Earned 500+ total points on BrainBuzzPakistan',
    urDesc: 'BrainBuzzPakistan پر 500+ مجموعی پوائنٹس حاصل کیے',
  },
];

const BADGE_NAME_UR: Record<string, string> = Object.fromEntries(
  BADGE_LEGEND.map((b) => [b.name, b.urName])
);

export const LeaderboardPage: React.FC<LeaderboardPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const { leaderboard } = useData();
  const { t, isUrdu } = useLanguage();

  const [boardFilter, setBoardFilter] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');

  const filtered = useMemo(() => {
    return leaderboard
      .filter(
        (entry) =>
          (!boardFilter || entry.board === boardFilter) &&
          (!gradeFilter || entry.grade === gradeFilter)
      )
      .sort(
        (a, b) =>
          b.totalPoints - a.totalPoints ||
          b.averagePercentage - a.averagePercentage ||
          b.bestStreak - a.bestStreak
      );
  }, [leaderboard, boardFilter, gradeFilter]);

  const topThree = filtered.slice(0, 3);
  const myRankIndex = user ? filtered.findIndex((e) => e.uid === user.uid) : -1;
  const myEntry = myRankIndex >= 0 ? filtered[myRankIndex] : null;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 pt-8 pb-8 space-y-6 text-start">
      {/* Header */}
      <div className="bb-panel a flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="max-w-3xl">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
            {t('Student Rankings & Achievements', 'طلباء کی درجہ بندی اور اعزازات')}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1 mb-2">
            {t('BrainBuzzPakistan Leaderboard', 'BrainBuzzPakistan لیڈربورڈ')}
          </h1>
          <p className="text-sm sm:text-base text-[var(--mut)] m-0">
            {t(
              'Earn points by completing online quizzes, timed mock exams, and Daily Challenges. Rankings display public study names and scores only — personal email addresses stay private.',
              'آن لائن کوئز، ماک ٹیسٹ اور ڈیلی چیلنج مکمل کر کے پوائنٹس حاصل کریں اور لیڈربورڈ میں اپنی پوزیشن بہتر بنائیں۔'
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button type="button" onClick={() => onNavigate('daily-challenge')} className="bb-btn te sm">
            <Flame className="w-4 h-4" />
            <span>{t('Daily Challenge', 'ڈیلی چیلنج')}</span>
          </button>
          <button type="button" onClick={() => onNavigate('quiz')} className="bb-btn sm">
            <Zap className="w-4 h-4" />
            <span>{t('Take a Quiz', 'کوئز حل کریں')}</span>
          </button>
        </div>
      </div>

      {/* Filters & My Standing */}
      <div className="bb-panel a flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 max-w-xl">
          <select
            aria-label={t('Filter leaderboard by board', 'بورڈ کے لحاظ سے لیڈربورڈ فلٹر کریں')}
            value={boardFilter}
            onChange={(e) => setBoardFilter(e.target.value)}
            className="bb-input text-sm"
          >
            <option value="">{t('All Boards', 'تمام بورڈز')}</option>
            {BOARDS.map((b) => (
              <option key={b.name} value={b.name}>
                {trBoard(b.name, isUrdu)}
              </option>
            ))}
          </select>
          <select
            aria-label={t('Filter leaderboard by grade', 'جماعت کے لحاظ سے لیڈربورڈ فلٹر کریں')}
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="bb-input text-sm"
          >
            <option value="">{t('All Classes / Grades', 'تمام جماعتیں')}</option>
            {ALL_GRADES.map((g) => (
              <option key={g} value={g}>
                {trGrade(g, isUrdu)}
              </option>
            ))}
          </select>
        </div>

        {myEntry ? (
          <div className="text-xs sm:text-sm font-bold flex flex-wrap items-center gap-3 tabular-nums">
            <span className="text-[var(--co)]">
              {t('Your Rank:', 'آپ کا رینک:')} #{myRankIndex + 1}
            </span>
            <span>·</span>
            <span>
              {myEntry.totalPoints} {t('pts', 'پوائنٹس')}
            </span>
            <span>·</span>
            <span>
              {myEntry.currentStreak}
              {t('d streak', ' دن اسٹرک')}
            </span>
          </div>
        ) : (
          <div className="text-xs font-semibold text-[var(--mut)]">
            {user
              ? t(
                  'Complete a Quiz or Daily Challenge to appear on this leaderboard.',
                  'لیڈربورڈ میں شامل ہونے کے لیے ایک کوئز یا ڈیلی چیلنج مکمل کریں۔'
                )
              : t(
                  'Sign in and complete a quiz to claim your rank.',
                  'اپنا رینک محفوظ کرنے کے لیے سائن ان کریں اور کوئز حل کریں۔'
                )}
          </div>
        )}
      </div>

      {/* Top 3 Podium */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topThree.map((entry, idx) => {
            const colors = ['#f59e0b', '#64748b', '#d97706'];
            const labels = [
              t('1st Place', 'پہلی پوزیشن'),
              t('2nd Place', 'دوسری پوزیشن'),
              t('3rd Place', 'تیسری پوزیشن'),
            ];
            return (
              <div
                key={entry.id}
                className="bb-card a space-y-2"
                style={{ '--c': colors[idx] || '#0fb5a8' } as React.CSSProperties}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
                    <Medal className="w-4 h-4" />
                    <span>{labels[idx]}</span>
                  </span>
                  <span className="text-xl font-extrabold tabular-nums text-[var(--ink)]">
                    {entry.totalPoints} {t('pts', 'پوائنٹس')}
                  </span>
                </div>
                <h2 className="text-lg font-extrabold m-0 truncate">{entry.displayName}</h2>
                <div className="text-xs text-[var(--mut)] font-semibold">
                  {trBoard(entry.board, isUrdu)} · {trGrade(entry.grade, isUrdu)}
                </div>
                <div className="text-xs font-bold text-[var(--ink)] pt-1 tabular-nums">
                  {entry.quizzesCompleted} {t('Quizzes', 'کوئز')} · {entry.averagePercentage}%{' '}
                  {t('Avg', 'اوسط')} · {entry.bestStreak}
                  {t('d Best Streak', ' دن بہترین اسٹرک')}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Rankings Table */}
      <div className="bb-panel a overflow-x-auto">
        {filtered.length === 0 ? (
          <div className="text-center py-8 space-y-3">
            <Trophy className="w-10 h-10 text-[var(--co)] mx-auto" />
            <h2 className="text-xl font-extrabold m-0">
              {t('Be the First on the Board!', 'لیڈربورڈ پر پہلا نام آپ کا ہو سکتا ہے!')}
            </h2>
            <p className="text-sm text-[var(--mut)] max-w-md mx-auto m-0">
              {t(
                'No ranked attempts match this filter yet. Complete today’s Daily Challenge or a practice quiz to earn points and unlock achievement badges.',
                'اس فلٹر کے تحت ابھی کوئی ریکارڈ موجود نہیں۔ پوائنٹس حاصل کرنے کے لیے ڈیلی چیلنج یا کوئز حل کریں۔'
              )}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('daily-challenge')}
              className="bb-btn sm"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t('Start Daily Challenge', 'ڈیلی چیلنج شروع کریں')}</span>
            </button>
          </div>
        ) : (
          <table className="w-full text-start border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--ln)] text-xs uppercase tracking-wider text-[var(--mut)]">
                <th className="py-3 pe-4">{t('Rank', 'رینک')}</th>
                <th className="py-3 pe-4">{t('Student', 'طالب علم')}</th>
                <th className="py-3 pe-4">{t('Board & Class', 'بورڈ اور جماعت')}</th>
                <th className="py-3 pe-4 text-end">{t('Quizzes', 'کوئز')}</th>
                <th className="py-3 pe-4 text-end">{t('Avg %', 'اوسط %')}</th>
                <th className="py-3 pe-4 text-end">{t('Streak', 'اسٹرک')}</th>
                <th className="py-3 pe-4 text-end">{t('Points', 'پوائنٹس')}</th>
                <th className="py-3">{t('Badges', 'بیجز')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((entry, idx) => {
                const isMe = user?.uid === entry.uid;
                const badgeLabels =
                  entry.badges.length > 0
                    ? entry.badges
                        .slice(0, 3)
                        .map((b) => (isUrdu ? BADGE_NAME_UR[b] || b : b))
                        .join(' · ')
                    : t('Learner', 'طالب علم');
                return (
                  <tr
                    key={entry.id}
                    className={`border-b border-[var(--ln)] last:border-b-0 ${
                      isMe ? 'bg-[var(--surface-soft)] font-bold' : ''
                    }`}
                  >
                    <td className="py-3 pe-4 font-extrabold tabular-nums">#{idx + 1}</td>
                    <td className="py-3 pe-4">
                      {entry.displayName} {isMe ? t('(You)', '(آپ)') : ''}
                    </td>
                    <td className="py-3 pe-4 text-xs text-[var(--mut)]">
                      {trBoard(entry.board, isUrdu)} · {trGrade(entry.grade, isUrdu)}
                    </td>
                    <td className="py-3 pe-4 text-end tabular-nums">{entry.quizzesCompleted}</td>
                    <td className="py-3 pe-4 text-end tabular-nums">{entry.averagePercentage}%</td>
                    <td className="py-3 pe-4 text-end tabular-nums">
                      {entry.currentStreak}d / {entry.bestStreak}d
                    </td>
                    <td className="py-3 pe-4 text-end font-extrabold text-[var(--co)] tabular-nums">
                      {entry.totalPoints}
                    </td>
                    <td className="py-3 text-xs text-[var(--mut)]">{badgeLabels}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Achievement Badges Guide */}
      <div className="bb-panel a space-y-4">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-[var(--te)]" />
          <h2 className="text-lg font-extrabold m-0">
            {t('Achievement Badges', 'کامیابی کے بیجز')}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {BADGE_LEGEND.map((b) => {
            const unlocked = myEntry?.badges.includes(b.name);
            return (
              <div
                key={b.name}
                className={`p-3.5 rounded-2xl border ${
                  unlocked
                    ? 'border-[var(--te)] bg-emerald-500/10'
                    : 'border-[var(--ln)] bg-[var(--surface-alt)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold">{isUrdu ? b.urName : b.name}</span>
                  <span className="text-[11px] font-bold text-[var(--mut)]">
                    {unlocked ? t('Unlocked', 'حاصل شدہ') : t('Locked', 'مقفل')}
                  </span>
                </div>
                <p className="text-xs text-[var(--mut)] mt-1 mb-0">
                  {isUrdu ? b.urDesc : b.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
