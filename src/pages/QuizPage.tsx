import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Clock, Download, Layers, Mail, Play, RotateCcw, Zap } from 'lucide-react';
import { StudentOnboardingForm, isStudentFormComplete } from '../components/StudentOnboardingForm';
import { BOARDS, SUBJECTS, getGradesForBoard } from '../data/syllabusData';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { trBoard, trDifficulty, trGrade, trSubject } from '../lib/i18n';
import { exportAttemptReportPdf } from '../lib/pdfExport';
import type { PageRoute, Question, QuizAttempt, QuizAttemptItem } from '../types';

export type QuizMode = 'practice' | 'mock';

export interface ActiveQuizConfig {
  board?: string;
  grade?: string;
  subject?: string;
  count: number; // -1 means all available matching questions
  title: string;
  mode?: QuizMode;
}

interface QuizPageProps {
  activeConfig: ActiveQuizConfig | null;
  onClearConfig: () => void;
  onStartQuiz: (config: ActiveQuizConfig) => void;
  onNavigate: (route: PageRoute) => void;
}

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const QuizPage: React.FC<QuizPageProps> = ({
  activeConfig,
  onClearConfig,
  onStartQuiz,
  onNavigate,
}) => {
  const { user, profile } = useAuth();
  const { questions, submitQuizAttempt, sendParentNotification } = useData();
  const { isUrdu, t } = useLanguage();
  const needsStudentForm = Boolean(
    user && profile && profile.role === 'student' && !isStudentFormComplete(profile)
  );

  const [selectedMode, setSelectedMode] = useState<QuizMode>('practice');
  const [launcherBoard, setLauncherBoard] = useState('');
  const [launcherGrade, setLauncherGrade] = useState('');
  const [launcherSubject, setLauncherSubject] = useState('');
  const [launcherCount, setLauncherCount] = useState<number>(-1); // -1 = All available questions

  const availableGrades = useMemo(() => getGradesForBoard(launcherBoard), [launcherBoard]);

  const subjectCards = useMemo(() => {
    const published = questions.filter((q) => q.isPublished && (!launcherBoard || q.board === launcherBoard) && (!launcherGrade || q.grade === launcherGrade));
    const knownNames = new Set(SUBJECTS.map((s) => s.name));
    const extras: Array<{ name: string; icon: string; color: string }> = [];
    published.forEach((q) => {
      if (q.subject && !knownNames.has(q.subject)) {
        knownNames.add(q.subject);
        extras.push({ name: q.subject, icon: '📚', color: '#0fb5a8' });
      }
    });
    return [...SUBJECTS, ...extras].map((sub) => ({
      ...sub,
      count: published.filter((q) => q.subject === sub.name).length,
    }));
  }, [questions, launcherBoard, launcherGrade]);

  const totalMatchingCount = useMemo(
    () =>
      questions.filter((q) => {
        if (!q.isPublished) return false;
        if (launcherBoard && q.board !== launcherBoard) return false;
        if (launcherGrade && q.grade !== launcherGrade) return false;
        if (launcherSubject && q.subject !== launcherSubject) return false;
        return true;
      }).length,
    [questions, launcherBoard, launcherGrade, launcherSubject]
  );

  const [sessionList, setSessionList] = useState<Question[]>([]);
  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionMode, setSessionMode] = useState<QuizMode>('practice');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<number[][]>([]);
  const [checkedMap, setCheckedMap] = useState<Record<number, boolean>>({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const [remainingSec, setRemainingSec] = useState(0);
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedAttempt, setSavedAttempt] = useState<QuizAttempt | null>(null);
  const [notifyStatus, setNotifyStatus] = useState('');
  const autoFinishedRef = useRef(false);

  useEffect(() => {
    if (!activeConfig) {
      setSessionList([]);
      setDone(false);
      setSavedAttempt(null);
      setCheckedMap({});
      autoFinishedRef.current = false;
      return;
    }

    const mode: QuizMode = activeConfig.mode || 'practice';
    const matching = questions.filter((q) => {
      if (!q.isPublished) return false;
      if (activeConfig.board && q.board !== activeConfig.board) return false;
      if (activeConfig.grade && q.grade !== activeConfig.grade) return false;
      if (activeConfig.subject && q.subject !== activeConfig.subject) return false;
      return true;
    });

    const shuffled = [...matching].sort(() => Math.random() - 0.5);
    const pool = activeConfig.count > 0 ? shuffled.slice(0, activeConfig.count) : shuffled;

    setSessionList(pool);
    setSessionTitle(activeConfig.title);
    setSessionMode(mode);
    setCurrentIdx(0);
    setAnswers(pool.map(() => []));
    setCheckedMap({});
    setElapsedSec(0);
    setRemainingSec(pool.length * 60);
    setDone(false);
    setSavedAttempt(null);
    setNotifyStatus('');
    autoFinishedRef.current = false;
  }, [activeConfig, questions]);

  const finishQuiz = useCallback(async () => {
    if (done) return;
    setDone(true);

    const items: QuizAttemptItem[] = sessionList.map((q, idx) => {
      const selected = [...(answers[idx] || [])].sort((a, b) => a - b);
      const correctIndices = q.options
        .map((o, i) => (o.isCorrect ? i : -1))
        .filter((i) => i !== -1);
      const isCorrect =
        selected.length === correctIndices.length &&
        selected.every((v, i) => v === correctIndices[i]);

      return {
        questionId: q.id,
        questionText: isUrdu && q.urduQuestionText ? q.urduQuestionText : q.questionText,
        subject: q.subject,
        options: q.options,
        selectedIndices: selected,
        correctIndices,
        isCorrect,
        marksAwarded: isCorrect ? q.marks : 0,
        maxMarks: q.marks,
        explanation: isUrdu && q.urduExplanation ? q.urduExplanation : q.explanation,
      };
    });

    const totalScore = items.reduce((s, i) => s + i.marksAwarded, 0);
    const maxScore = Math.max(1, items.reduce((s, i) => s + i.maxMarks, 0));
    const localAttempt: QuizAttempt = {
      id: 'local_' + Date.now(),
      studentId: user?.uid || 'guest',
      studentName: profile?.displayName || 'Guest Learner',
      studentEmail: profile?.email || '',
      parentEmail: profile?.parentEmail || '',
      title: sessionTitle || 'MCQ Quiz',
      board: activeConfig?.board || profile?.board || 'All Boards',
      grade: activeConfig?.grade || profile?.grade || 'All Grades',
      subject: activeConfig?.subject || 'Mixed Subjects',
      totalQuestions: items.length,
      correctCount: items.filter((i) => i.isCorrect).length,
      autoScore: totalScore,
      maxScore,
      percentage: Math.round((totalScore / maxScore) * 100),
      durationSeconds: elapsedSec,
      teacherReviewed: false,
      teacherMarks: totalScore,
      teacherFeedback: '',
      parentNotified: false,
      status: 'auto_graded',
      items,
    };

    if (user && profile) {
      setSaving(true);
      try {
        const saved = await submitQuizAttempt({
          title: localAttempt.title,
          board: localAttempt.board,
          grade: localAttempt.grade,
          subject: localAttempt.subject,
          durationSeconds: elapsedSec,
          items,
        });
        setSavedAttempt(saved || localAttempt);
        if (profile.notifyParent && profile.parentEmail) {
          setNotifyStatus(
            t(
              `Parent alert sent to ${profile.parentEmail}`,
              `والدین کو اطلاع ${profile.parentEmail} پر بھیج دی گئی`
            )
          );
        }
      } finally {
        setSaving(false);
      }
    } else {
      setSavedAttempt(localAttempt);
    }
  }, [done, sessionList, answers, isUrdu, user, profile, sessionTitle, activeConfig, elapsedSec, submitQuizAttempt, t]);

  useEffect(() => {
    if (!activeConfig || done || sessionList.length === 0 || needsStudentForm) return;
    const timer = setInterval(() => {
      setElapsedSec((s) => s + 1);
      if (sessionMode === 'mock') {
        setRemainingSec((r) => {
          if (r <= 1 && !autoFinishedRef.current) {
            autoFinishedRef.current = true;
            setTimeout(() => {
              finishQuiz();
            }, 0);
            return 0;
          }
          return Math.max(0, r - 1);
        });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [activeConfig, done, sessionList.length, sessionMode, finishQuiz, needsStudentForm]);

  const toggleOption = (optIdx: number, isMulti: boolean) => {
    if (sessionMode === 'practice' && checkedMap[currentIdx]) return;
    setAnswers((prev) => {
      const next = prev.map((arr) => [...arr]);
      const curr = next[currentIdx] || [];
      if (isMulti) {
        const pos = curr.indexOf(optIdx);
        if (pos > -1) curr.splice(pos, 1);
        else curr.push(optIdx);
      } else {
        next[currentIdx] = [optIdx];
      }
      return next;
    });
    if (sessionMode === 'practice' && !isMulti) {
      setCheckedMap((prev) => ({ ...prev, [currentIdx]: true }));
    }
  };

  const handleManualParentNotify = async () => {
    if (!savedAttempt || !user) return;
    if (!profile?.parentEmail) {
      setNotifyStatus(
        t('Add a parent email in your Profile first.', 'پہلے اپنی پروفائل میں والدین کا ای میل شامل کریں۔')
      );
      return;
    }
    setNotifyStatus(t('Sending notification...', 'اطلاع بھیجی جا رہی ہے...'));
    const res = await sendParentNotification({ attempt: savedAttempt });
    setNotifyStatus(res.message);
  };

  // Pre-test gate: signed-in students must fill their Student & Payment Form before starting a test
  if (needsStudentForm && !done) {
    return (
      <section className="w-full px-4 sm:px-6 lg:px-10 py-9">
        <StudentOnboardingForm
          title={
            activeConfig
              ? t(
                  `Complete Student Form Before "${activeConfig.title}"`,
                  `"${activeConfig.title}" شروع کرنے سے پہلے اسٹوڈنٹ فارم مکمل کریں`
                )
              : t(
                  'Complete Student Registration & Payment Form Before Starting Test',
                  'ٹیسٹ شروع کرنے سے پہلے اسٹوڈنٹ رجسٹریشن اور ادائیگی فارم مکمل کریں'
                )
          }
          submitLabel={
            activeConfig
              ? t('Save & Start Test Now →', 'محفوظ کریں اور ابھی ٹیسٹ شروع کریں ←')
              : t('Save & Continue to Tests →', 'محفوظ کریں اور ٹیسٹ شروع کریں ←')
          }
          onComplete={() => {
            setElapsedSec(0);
            setRemainingSec(sessionList.length * 60);
          }}
        />
      </section>
    );
  }

  // Launcher screen: Practice Mode & Mock Test Mode + Subjects
  if (!activeConfig) {
    return (
      <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-8 text-start">
        <div>
          <h1 className="a text-3xl sm:text-4xl font-extrabold tracking-tight">
            {t('Quiz — Practice Mode & Mock Test Mode', 'کوئز — پریکٹس موڈ اور ماک ٹیسٹ موڈ')}
          </h1>
          <p className="a text-[var(--mut)] mt-1">
            {t(
              'Choose your quiz mode and pick any subject to launch all questions with instant scoring & detailed answers.',
              'اپنا کوئز موڈ منتخب کریں اور فوری اسکور اور تفصیلی جوابات کے ساتھ کوئی بھی مضمون شروع کریں۔'
            )}
          </p>
        </div>

        {/* Step 1: Practice Mode & Mock Test Mode */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setSelectedMode('practice')}
            className={`bb-card a text-start cursor-pointer border-2 transition-all ${
              selectedMode === 'practice' ? 'border-[var(--te)] shadow-lg' : 'border-[var(--ln)]'
            }`}
            style={{ '--c': '#0fb5a8' } as React.CSSProperties}
          >
            <div className="flex items-start justify-between gap-3">
              <div
                className="w-12 h-12 rounded-2xl grid place-items-center text-[var(--te)] shrink-0"
                style={{ backgroundColor: 'rgba(15, 181, 168, 0.16)' }}
              >
                <Zap className="w-6 h-6" />
              </div>
              <span
                className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                  selectedMode === 'practice'
                    ? 'bg-[var(--te)] text-white'
                    : 'bg-[var(--surface-soft)] text-[var(--mut)]'
                }`}
              >
                {selectedMode === 'practice' ? t('Selected', 'منتخب شدہ') : t('Select Mode', 'موڈ منتخب کریں')}
              </span>
            </div>
            <h2 className="text-xl font-extrabold mt-3 mb-1">{t('Practice Mode', 'پریکٹس موڈ')}</h2>
            <p className="text-sm text-[var(--mut)] leading-relaxed m-0">
              {t(
                'Self-paced learning with instant answer checking, right/wrong highlights, and explanations after every question.',
                'اپنی رفتار سے سیکھیں، ہر سوال کے بعد فوری جواب کی جانچ، درست/غلط نشان دہی اور وضاحت دیکھیں۔'
              )}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setSelectedMode('mock')}
            className={`bb-card a text-start cursor-pointer border-2 transition-all ${
              selectedMode === 'mock' ? 'border-[var(--co)] shadow-lg' : 'border-[var(--ln)]'
            }`}
            style={{ '--c': '#ff6a3d' } as React.CSSProperties}
          >
            <div className="flex items-start justify-between gap-3">
              <div
                className="w-12 h-12 rounded-2xl grid place-items-center text-[var(--co)] shrink-0"
                style={{ backgroundColor: 'rgba(255, 106, 61, 0.16)' }}
              >
                <Clock className="w-6 h-6" />
              </div>
              <span
                className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                  selectedMode === 'mock'
                    ? 'bg-[var(--co)] text-white'
                    : 'bg-[var(--surface-soft)] text-[var(--mut)]'
                }`}
              >
                {selectedMode === 'mock' ? t('Selected', 'منتخب شدہ') : t('Select Mode', 'موڈ منتخب کریں')}
              </span>
            </div>
            <h2 className="text-xl font-extrabold mt-3 mb-1">{t('Mock Test Mode', 'ماک ٹیسٹ موڈ')}</h2>
            <p className="text-sm text-[var(--mut)] leading-relaxed m-0">
              {t(
                'Real timed exam simulation (1 min/question countdown) with auto-grading and a complete review report at the end.',
                'اصل وقت کے مطابق امتحانی مشق (فی سوال 1 منٹ ٹائمر)، خودکار جانچ اور آخر میں مکمل رپورٹ۔'
              )}
            </p>
          </button>
        </div>

        {/* Custom Quiz Filter & Quick Launcher */}
        <div className="bb-panel a p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold">{t('Custom Quiz Setup', 'کسٹم کوئز ترتیب')}</h2>
              <p className="text-xs text-[var(--mut)]">
                {t(
                  'Optionally narrow by board, grade, subject, or question count before starting.',
                  'شروع کرنے سے پہلے بورڈ، جماعت، مضمون یا سوالات کی تعداد منتخب کریں۔'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onStartQuiz({
                  board: launcherBoard || undefined,
                  grade: launcherGrade || undefined,
                  subject: launcherSubject || undefined,
                  count: launcherCount,
                  mode: selectedMode,
                  title: `${selectedMode === 'mock' ? t('Mock Test', 'ماک ٹیسٹ') : t('Practice', 'پریکٹس')} · ${
                    launcherSubject
                      ? trSubject(launcherSubject, isUrdu)
                      : launcherBoard
                        ? trBoard(launcherBoard, isUrdu)
                        : t('All Subjects', 'تمام مضامین')
                  }`,
                })
              }
              disabled={totalMatchingCount === 0}
              className="bb-btn sm"
            >
              <Play className="w-4 h-4" />
              <span>
                {selectedMode === 'mock'
                  ? t('Start Mock Test', 'ماک ٹیسٹ شروع کریں')
                  : t('Start Practice', 'پریکٹس شروع کریں')}{' '}
                (
                {launcherCount === -1
                  ? t(`All ${totalMatchingCount}`, `تمام ${totalMatchingCount}`)
                  : Math.min(launcherCount, totalMatchingCount)}
                )
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold text-[var(--mut)] mb-1">
                {t('Board / Exam', 'بورڈ / امتحان')}
              </label>
              <select
                value={launcherBoard}
                onChange={(e) => {
                  const nextBoard = e.target.value;
                  setLauncherBoard(nextBoard);
                  const nextGrades = getGradesForBoard(nextBoard);
                  if (launcherGrade && !nextGrades.includes(launcherGrade)) {
                    setLauncherGrade('');
                  }
                }}
                className="bb-input text-sm"
              >
                <option value="">{t('All Boards & Exams', 'تمام بورڈز اور امتحانات')}</option>
                {BOARDS.map((b) => (
                  <option key={b.name} value={b.name}>
                    {trBoard(b.name, isUrdu)} ({b.shortName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--mut)] mb-1">
                {t('Grade / Level', 'جماعت / لیول')}
              </label>
              <select
                value={launcherGrade}
                onChange={(e) => setLauncherGrade(e.target.value)}
                className="bb-input text-sm"
              >
                <option value="">{t('All Grades / Levels', 'تمام جماعتیں')}</option>
                {availableGrades.map((g) => (
                  <option key={g} value={g}>
                    {trGrade(g, isUrdu)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--mut)] mb-1">
                {t('Subject', 'مضمون')}
              </label>
              <select
                value={launcherSubject}
                onChange={(e) => setLauncherSubject(e.target.value)}
                className="bb-input text-sm"
              >
                <option value="">{t('All Subjects', 'تمام مضامین')}</option>
                {subjectCards.map((s) => (
                  <option key={s.name} value={s.name}>
                    {trSubject(s.name, isUrdu)} ({s.count})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--mut)] mb-1">
                {t('Questions', 'سوالات کی تعداد')}
              </label>
              <select
                value={launcherCount}
                onChange={(e) => setLauncherCount(Number(e.target.value))}
                className="bb-input text-sm"
              >
                <option value={-1}>{t('All Questions', 'تمام سوالات')}</option>
                <option value={5}>{t('5 Questions', '5 سوالات')}</option>
                <option value={10}>{t('10 Questions', '10 سوالات')}</option>
                <option value={20}>{t('20 Questions', '20 سوالات')}</option>
                <option value={30}>{t('30 Questions', '30 سوالات')}</option>
                <option value={50}>{t('50 Questions', '50 سوالات')}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Step 2: Quiz by Subject */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="a text-2xl sm:text-3xl font-extrabold tracking-tight">
                {t('Quiz by Subject', 'مضمون کے لحاظ سے کوئز')}
              </h2>
              <p className="a text-sm text-[var(--mut)] mt-0.5">
                {t('Click any subject to start a', 'دستیاب تمام سوالات اور جوابات کے ساتھ')}{' '}
                <strong className="text-[var(--ink)]">
                  {selectedMode === 'mock'
                    ? t('Timed Mock Test', 'ٹائمڈ ماک ٹیسٹ')
                    : t('Practice Quiz', 'پریکٹس کوئز')}
                </strong>{' '}
                {t('with all available questions & answers.', 'شروع کرنے کے لیے کسی بھی مضمون پر کلک کریں۔')}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onStartQuiz({
                  board: launcherBoard || undefined,
                  grade: launcherGrade || undefined,
                  count: -1,
                  mode: selectedMode,
                  title: `${
                    selectedMode === 'mock' ? t('Full Mock Test', 'مکمل ماک ٹیسٹ') : t('Full Practice', 'مکمل پریکٹس')
                  } · ${t('All Subjects', 'تمام مضامین')}`,
                })
              }
              className="bb-btn te sm"
            >
              <Layers className="w-4 h-4" />
              <span>
                {t('All Subjects', 'تمام مضامین')} ({questions.filter((q) => q.isPublished).length}{' '}
                {t('Qs', 'سوالات')})
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {subjectCards.map((sub) => (
              <button
                key={sub.name}
                type="button"
                disabled={sub.count === 0}
                onClick={() =>
                  onStartQuiz({
                    board: launcherBoard || undefined,
                    grade: launcherGrade || undefined,
                    subject: sub.name,
                    count: launcherCount,
                    mode: selectedMode,
                    title: `${trSubject(sub.name, isUrdu)} · ${
                      selectedMode === 'mock' ? t('Mock Test', 'ماک ٹیسٹ') : t('Practice Mode', 'پریکٹس موڈ')
                    }`,
                  })
                }
                className="bb-card interactive a text-start cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ '--c': sub.color } as React.CSSProperties}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div
                    className="w-11 h-11 rounded-2xl grid place-items-center text-2xl"
                    style={{ backgroundColor: `${sub.color}20` }}
                  >
                    {sub.icon}
                  </div>
                  <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-[var(--surface-soft)] text-[var(--mut)] tabular-nums">
                    {sub.count} {t('Qs', 'سوالات')}
                  </span>
                </div>
                <h3 className="text-lg font-extrabold mb-1">{trSubject(sub.name, isUrdu)}</h3>
                <span className="inline-block text-xs font-bold mt-1" style={{ color: sub.color }}>
                  {sub.count === 0
                    ? t('No questions yet', 'ابھی کوئی سوال نہیں')
                    : selectedMode === 'mock'
                      ? t('Start Mock Test →', 'ماک ٹیسٹ شروع کریں ←')
                      : t('Start Practice →', 'پریکٹس شروع کریں ←')}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (sessionList.length === 0) {
    return (
      <section className="w-full px-4 sm:px-6 lg:px-10 py-9">
        <div className="bb-panel a max-w-[680px] mx-auto text-center space-y-4">
          <h2 className="text-2xl font-extrabold">
            {t('No Questions Match This Selection', 'اس انتخاب کے مطابق کوئی سوال نہیں ملا')}
          </h2>
          <p className="text-sm text-[var(--mut)]">
            {t('No published MCQs were found for', 'کوئی شائع شدہ MCQs نہیں ملے:')}{' '}
            {activeConfig.board ? trBoard(activeConfig.board, isUrdu) : t('all boards', 'تمام بورڈز')} /{' '}
            {activeConfig.subject ? trSubject(activeConfig.subject, isUrdu) : t('all subjects', 'تمام مضامین')}.
          </p>
          <div className="flex justify-center gap-3 flex-wrap">
            <button type="button" onClick={onClearConfig} className="bb-btn gh">
              {t('Back to Quiz Setup', 'کوئز سیٹ اپ پر واپس جائیں')}
            </button>
            <button
              type="button"
              onClick={() =>
                onStartQuiz({
                  count: -1,
                  mode: activeConfig.mode || 'practice',
                  title: t('All Subjects Quiz', 'تمام مضامین کا کوئز'),
                })
              }
              className="bb-btn"
            >
              {t('Start All-Subjects Quiz', 'تمام مضامین کا کوئز شروع کریں')}
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Results & Detailed Explanations Screen
  if (done && savedAttempt) {
    const pct = savedAttempt.percentage;
    return (
      <section className="w-full px-4 sm:px-6 lg:px-10 py-9 text-start">
        <div className="bb-panel a max-w-[780px] mx-auto">
          <div className="text-center">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--te)] mb-3">
              {sessionMode === 'mock'
                ? t('Mock Test Completed', 'ماک ٹیسٹ مکمل ہو گیا')
                : t('Practice Session Completed', 'پریکٹس سیشن مکمل ہو گیا')}
            </div>
            <div className="bb-ring mx-auto mb-4" style={{ '--p': pct } as React.CSSProperties}>
              <span>{pct}%</span>
            </div>
            <h2 className="text-3xl font-extrabold m-0">
              {pct >= 75
                ? t('Excellent Result! 🎉', 'شاندار نتیجہ! 🎉')
                : pct >= 50
                  ? t('Good Progress! 👍', 'اچھی پیش رفت! 👍')
                  : t('Keep Practising 💪', 'مشق جاری رکھیں 💪')}
            </h2>
            <p className="text-sm text-[var(--mut)] mt-2 tabular-nums">
              {t(
                `${savedAttempt.correctCount} of ${savedAttempt.totalQuestions} questions correct · ${savedAttempt.autoScore}/${savedAttempt.maxScore} marks · ${formatClock(savedAttempt.durationSeconds)}`,
                `${savedAttempt.totalQuestions} میں سے ${savedAttempt.correctCount} سوالات درست · ${savedAttempt.autoScore}/${savedAttempt.maxScore} نمبر · ${formatClock(savedAttempt.durationSeconds)}`
              )}
            </p>
            {saving && (
              <p className="text-xs text-[var(--te)] font-semibold mt-1">
                {t('Saving report to your dashboard...', 'رپورٹ آپ کے ڈیش بورڈ میں محفوظ ہو رہی ہے...')}
              </p>
            )}
            {notifyStatus && <p className="text-xs text-[var(--te)] font-semibold mt-1">{notifyStatus}</p>}
            {!user && (
              <p className="text-xs text-[var(--co)] font-semibold mt-2">
                {t(
                  'Sign in to save analytics to your Dashboard and notify parents automatically.',
                  'اپنے ڈیش بورڈ میں نتائج محفوظ کرنے اور والدین کو خودکار اطلاع بھیجنے کے لیے سائن ان کریں۔'
                )}
              </p>
            )}

            <div className="flex flex-wrap justify-center gap-2.5 mt-5">
              <button
                type="button"
                onClick={() => onStartQuiz({ ...activeConfig })}
                className="bb-btn sm"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t('Try Again', 'دوبارہ کوشش کریں')}</span>
              </button>
              <button
                type="button"
                onClick={() => exportAttemptReportPdf(savedAttempt)}
                className="bb-btn te sm"
              >
                <Download className="w-4 h-4" />
                <span>{t('Export PDF Report', 'PDF رپورٹ ڈاؤن لوڈ کریں')}</span>
              </button>
              {user && savedAttempt.id && !savedAttempt.id.startsWith('local_') && (
                <button type="button" onClick={handleManualParentNotify} className="bb-btn gh sm">
                  <Mail className="w-4 h-4" />
                  <span>{t('Email Parent', 'والدین کو ای میل کریں')}</span>
                </button>
              )}
              <button type="button" onClick={onClearConfig} className="bb-btn gh sm">
                {t('Change Subject / Mode', 'مضمون / موڈ تبدیل کریں')}
              </button>
              {user && (
                <button type="button" onClick={() => onNavigate('dashboard')} className="bb-btn gh sm">
                  {t('Open Dashboard', 'ڈیش بورڈ کھولیں')}
                </button>
              )}
            </div>
          </div>

          <h3 className="text-xl font-extrabold mt-8 mb-4">
            {t('All Questions & Answers Review', 'تمام سوالات اور جوابات کا جائزہ')}
          </h3>
          <div className="space-y-4">
            {savedAttempt.items.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <b className="text-sm sm:text-base" dir="auto">
                    {idx + 1}. {item.questionText}
                  </b>
                  <span
                    className={`text-xs font-extrabold whitespace-nowrap ${
                      item.isCorrect ? 'text-emerald-500' : 'text-rose-500'
                    }`}
                  >
                    {item.isCorrect ? `✓ +${item.marksAwarded}` : `✕ 0/${item.maxMarks}`}
                  </span>
                </div>

                <div className="space-y-1.5">
                  {item.options.map((opt, oIdx) => {
                    const selected = item.selectedIndices.includes(oIdx);
                    const stateClass = opt.isCorrect ? 'ok' : selected ? 'bad' : '';
                    return (
                      <div key={oIdx} dir="auto" className={`bb-opt ${stateClass} cursor-default py-2 px-3 mb-0 text-sm`}>
                        <span
                          className="w-5 h-5 rounded-md border-2 border-[var(--ln)] grid place-items-center text-[11px] shrink-0"
                          style={
                            selected
                              ? { background: 'var(--co)', borderColor: 'var(--co)', color: '#fff' }
                              : undefined
                          }
                        >
                          {selected ? '✓' : ''}
                        </span>
                        <span>{opt.text}</span>
                      </div>
                    );
                  })}
                </div>

                {item.explanation && (
                  <p className="text-xs sm:text-sm text-[var(--mut)] m-0 pt-1" dir="auto">
                    💡 <strong className="text-[var(--ink)]">{t('Explanation:', 'وضاحت:')}</strong>{' '}
                    {item.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Active Question Runner (Practice Mode vs Mock Test Mode)
  const q = sessionList[currentIdx];
  const isMulti = q.options.filter((o) => o.isCorrect).length > 1;
  const selected = answers[currentIdx] || [];
  const isChecked = sessionMode === 'practice' && Boolean(checkedMap[currentIdx]);
  const progressPct = ((currentIdx + 1) / sessionList.length) * 100;
  const displayQuestionText = isUrdu && q.urduQuestionText ? q.urduQuestionText : q.questionText;
  const displayExplanation = isUrdu && q.urduExplanation ? q.urduExplanation : q.explanation;

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 text-start">
      <div className="bb-panel a max-w-[780px] mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <span
              className="text-xs font-extrabold px-3 py-1 rounded-full text-white"
              style={{ backgroundColor: sessionMode === 'mock' ? 'var(--co)' : 'var(--te)' }}
            >
              {sessionMode === 'mock'
                ? t('⏱ Mock Test Mode', '⏱ ماک ٹیسٹ موڈ')
                : t('⚡ Practice Mode', '⚡ پریکٹس موڈ')}
            </span>
            <span className="text-xs font-bold text-[var(--mut)] truncate max-w-[260px]">{sessionTitle}</span>
          </div>

          <div className="flex items-center gap-3">
            <div
              className={`text-xs font-extrabold tabular-nums px-3 py-1 rounded-full border ${
                sessionMode === 'mock' && remainingSec <= 60
                  ? 'border-rose-500 text-rose-500 bg-rose-500/10'
                  : 'border-[var(--ln)] text-[var(--ink)] bg-[var(--surface-alt)]'
              }`}
            >
              {sessionMode === 'mock'
                ? `${t('Time Left:', 'باقی وقت:')} ${formatClock(remainingSec)}`
                : `${t('Elapsed:', 'گزرا وقت:')} ${formatClock(elapsedSec)}`}
            </div>
            <button
              type="button"
              onClick={onClearConfig}
              className="text-xs font-bold text-[var(--mut)] hover:text-[var(--co)] bg-transparent border-0 cursor-pointer"
            >
              {t('Exit', 'باہر نکلیں')}
            </button>
          </div>
        </div>

        <div className="h-2.5 rounded-full overflow-hidden mb-4" style={{ background: 'var(--track)' }}>
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progressPct}%`,
              background: 'linear-gradient(90deg, var(--co), var(--su), var(--te))',
            }}
          />
        </div>

        {/* Question Jump Strip */}
        <div className="flex flex-wrap gap-1.5 mb-5">
          {sessionList.map((_, idx) => {
            const hasAns = (answers[idx] || []).length > 0;
            const isCurr = idx === currentIdx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`w-7 h-7 rounded-lg text-xs font-bold border cursor-pointer tabular-nums transition-colors ${
                  isCurr
                    ? 'bg-[var(--co)] text-white border-[var(--co)]'
                    : hasAns
                      ? 'bg-[var(--te)]/20 text-[var(--te)] border-[var(--te)]/50'
                      : 'bg-[var(--surface-alt)] text-[var(--mut)] border-[var(--ln)]'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--mut)] font-semibold mb-3">
          <div>
            <span className="text-[var(--co)] font-bold">{trBoard(q.board, isUrdu)}</span> ·{' '}
            {trGrade(q.grade, isUrdu)} · {trSubject(q.subject, isUrdu)} ·{' '}
            {trDifficulty(q.difficulty, isUrdu)} ·{' '}
            <span className="tabular-nums">
              {t(
                `Question ${currentIdx + 1} of ${sessionList.length}`,
                `سوال ${currentIdx + 1} از ${sessionList.length}`
              )}
            </span>
          </div>
          <span className="tabular-nums">
            {q.marks} {isUrdu ? 'نمبر' : `mark${q.marks > 1 ? 's' : ''}`}
          </span>
        </div>

        <div key={q.id + '_' + currentIdx} className="sl">
          <h2 dir="auto" className="text-xl sm:text-2xl font-extrabold leading-snug mb-1">
            {displayQuestionText}
          </h2>
          <p className="text-xs text-[var(--mut)] mb-5">
            {isMulti
              ? sessionMode === 'practice'
                ? t(
                    'Select all correct answers, then click Check Answer',
                    'تمام درست جوابات منتخب کریں اور پھر "جواب چیک کریں" پر کلک کریں'
                  )
                : t('Select all correct answers', 'تمام درست جوابات منتخب کریں')
              : sessionMode === 'practice'
                ? t(
                    'Select an option for instant answer & explanation',
                    'فوری جواب اور وضاحت کے لیے ایک آپشن منتخب کریں'
                  )
                : t('Select one answer', 'کوئی ایک جواب منتخب کریں')}
          </p>

          <div>
            {q.options.map((opt, oIdx) => {
              const isSel = selected.includes(oIdx);
              const stateClass = isChecked ? (opt.isCorrect ? 'ok' : isSel ? 'bad' : '') : isSel ? 'sel' : '';
              return (
                <button
                  key={oIdx}
                  type="button"
                  onClick={() => toggleOption(oIdx, isMulti)}
                  className={`bb-opt ${stateClass}`}
                >
                  <span
                    className="w-6 h-6 rounded-lg border-2 border-[var(--ln)] grid place-items-center text-xs shrink-0"
                    style={
                      isSel
                        ? { background: 'var(--co)', borderColor: 'var(--co)', color: '#fff' }
                        : undefined
                    }
                  >
                    {isSel ? '✓' : String.fromCharCode(65 + oIdx)}
                  </span>
                  <span dir="auto" className="flex-1 text-start">
                    {opt.text}
                  </span>
                </button>
              );
            })}
          </div>

          {sessionMode === 'practice' && isMulti && !isChecked && selected.length > 0 && (
            <button
              type="button"
              onClick={() => setCheckedMap((prev) => ({ ...prev, [currentIdx]: true }))}
              className="bb-btn te sm mt-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{t('Check Answer', 'جواب چیک کریں')}</span>
            </button>
          )}

          {isChecked && (
            <div className="mt-4 p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] text-sm">
              <div className="font-extrabold text-[var(--ink)] mb-1">
                {t('💡 Answer & Explanation', '💡 جواب اور وضاحت')}
              </div>
              <p className="text-[var(--mut)] m-0 leading-relaxed" dir="auto">
                {displayExplanation ||
                  t(
                    'The correct answer is highlighted in green above.',
                    'درست جواب اوپر سبز رنگ میں نمایاں کیا گیا ہے۔'
                  )}
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 mt-6 pt-4 border-t border-[var(--ln)]">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className="bb-btn gh sm"
          >
            {t('← Previous', '← پچھلا سوال')}
          </button>

          <div className="flex items-center gap-2">
            {currentIdx < sessionList.length - 1 && (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.min(sessionList.length - 1, i + 1))}
                className="bb-btn sm"
              >
                {t('Next →', 'اگلا سوال ←')}
              </button>
            )}
            <button
              type="button"
              onClick={finishQuiz}
              className={`bb-btn sm ${currentIdx < sessionList.length - 1 ? 'gh' : ''}`}
            >
              {t('Finish & Grade ✓', 'مکمل کریں اور اسکور دیکھیں ✓')}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
