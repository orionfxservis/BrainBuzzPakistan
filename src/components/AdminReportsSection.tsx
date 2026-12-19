import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CreditCard,
  Download,
  FileBarChart2,
  FileSpreadsheet,
  GraduationCap,
  Search,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { trBoard, trGrade, trStatus } from '../lib/i18n';
import {
  exportAdminReportCsv,
  exportAdminReportPdf,
  type AdminReportExportPayload,
} from '../lib/pdfExport';

type ReportKind =
  | 'all_students'
  | 'current_students'
  | 'session_enrollment'
  | 'fees_collection'
  | 'teacher_payouts'
  | 'expenses';

function formatPkr(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString('en-US')}`;
}

export const AdminReportsSection: React.FC = () => {
  const { allUsers, financeRecords } = useData();
  const { isUrdu, t } = useLanguage();

  const [reportKind, setReportKind] = useState<ReportKind>('session_enrollment');
  const [selectedSession, setSelectedSession] = useState<string>('2026-2027');
  const [searchQuery, setSearchQuery] = useState('');

  const availableSessions = useMemo(() => {
    const set = new Set<string>(['2025-2026', '2026-2027', '2027-2028']);
    allUsers.forEach((u) => {
      if (u.sessionYear?.trim()) set.add(u.sessionYear.trim());
    });
    financeRecords.forEach((r) => {
      if (r.sessionYear?.trim()) set.add(r.sessionYear.trim());
    });
    return Array.from(set).sort();
  }, [allUsers, financeRecords]);

  const allStudents = useMemo(
    () => allUsers.filter((u) => u.role === 'student'),
    [allUsers]
  );

  const currentStudents = useMemo(
    () => allStudents.filter((s) => (s.status || 'approved') === 'approved'),
    [allStudents]
  );

  const sessionStudents = useMemo(() => {
    if (selectedSession === 'all') return allStudents;
    return allStudents.filter((s) => (s.sessionYear || '') === selectedSession);
  }, [allStudents, selectedSession]);

  const sessionFeeRecords = useMemo(
    () =>
      financeRecords.filter(
        (r) =>
          r.recordType === 'fee_collection' &&
          (selectedSession === 'all' || r.sessionYear === selectedSession)
      ),
    [financeRecords, selectedSession]
  );

  const sessionPayoutRecords = useMemo(
    () =>
      financeRecords.filter(
        (r) =>
          r.recordType === 'teacher_payout' &&
          (selectedSession === 'all' || r.sessionYear === selectedSession)
      ),
    [financeRecords, selectedSession]
  );

  const sessionExpenseRecords = useMemo(
    () =>
      financeRecords.filter(
        (r) =>
          r.recordType === 'expense' &&
          (selectedSession === 'all' || r.sessionYear === selectedSession)
      ),
    [financeRecords, selectedSession]
  );

  const financeMetrics = useMemo(() => {
    const sumByStatus = (rows: typeof financeRecords) => ({
      paid: rows.filter((r) => r.status === 'paid').reduce((a, b) => a + b.amount, 0),
      pending: rows.filter((r) => r.status === 'pending').reduce((a, b) => a + b.amount, 0),
      total: rows.reduce((a, b) => a + b.amount, 0),
    });

    const fees = sumByStatus(sessionFeeRecords);
    const payouts = sumByStatus(sessionPayoutRecords);
    const expenses = sumByStatus(sessionExpenseRecords);

    const byPaymentMethod = ['JazzCash', 'Easypaisa', 'Bank Account', 'Cash'].map((method) => ({
      method,
      amount: sessionFeeRecords
        .filter((r) => r.status === 'paid' && r.paymentMethod === method)
        .reduce((a, b) => a + b.amount, 0),
    }));

    return {
      fees,
      payouts,
      expenses,
      netBalance: fees.paid - payouts.paid - expenses.paid,
      byPaymentMethod,
    };
  }, [sessionFeeRecords, sessionPayoutRecords, sessionExpenseRecords]);

  // Enrollment class breakdown for session enrollment report
  const enrollmentByGrade = useMemo(() => {
    const map = new Map<string, number>();
    sessionStudents.forEach((s) => {
      map.set(s.grade, (map.get(s.grade) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([grade, count]) => ({ grade, count }))
      .sort((a, b) => b.count - a.count);
  }, [sessionStudents]);

  // Build active report payload (columns + rows + summary) used for both live table and PDF/CSV export
  const activeReport = useMemo<AdminReportExportPayload>(() => {
    const q = searchQuery.trim().toLowerCase();
    const sessionLabel = selectedSession === 'all' ? 'All Sessions' : selectedSession;

    if (
      reportKind === 'all_students' ||
      reportKind === 'current_students' ||
      reportKind === 'session_enrollment'
    ) {
      const sourceList =
        reportKind === 'all_students'
          ? allStudents
          : reportKind === 'current_students'
          ? currentStudents
          : sessionStudents;

      const filtered = sourceList.filter((s) => {
        if (!q) return true;
        return `${s.displayName} ${s.email} ${s.grade} ${s.board} ${s.schoolName || ''} ${s.sessionYear || ''} ${s.paymentMethod || ''}`
          .toLowerCase()
          .includes(q);
      });

      const title =
        reportKind === 'all_students'
          ? 'All Students Report'
          : reportKind === 'current_students'
          ? 'Current Active Students Report'
          : `Session Enrollment Report (${sessionLabel})`;

      return {
        title,
        subtitle: `Session Filter: ${sessionLabel} · Generated on ${new Date().toLocaleDateString('en-PK')}`,
        summaryLines: [
          `Total Students in Report: ${filtered.length}`,
          `Total Registered Students: ${allStudents.length} | Current Approved Students: ${currentStudents.length} | Enrolled (${sessionLabel}): ${sessionStudents.length}`,
        ],
        columns: [
          'Student Name',
          'Class / Grade',
          'Board',
          'School',
          'Student WhatsApp',
          'Guardian & WA',
          'Session',
          'Payment',
          'Status',
        ],
        rows: filtered.map((s) => [
          s.displayName,
          s.grade,
          s.board,
          s.schoolName || '—',
          s.studentWhatsapp || '—',
          s.parentName
            ? `${s.parentName}${s.guardianWhatsapp ? ` (${s.guardianWhatsapp})` : ''}`
            : s.guardianWhatsapp || '—',
          s.sessionYear || '—',
          s.paymentMethod || '—',
          s.status || 'approved',
        ]),
        fileNameBase: `BrainBuzz_${reportKind}_${sessionLabel}`,
      };
    }

    const financeList =
      reportKind === 'fees_collection'
        ? sessionFeeRecords
        : reportKind === 'teacher_payouts'
        ? sessionPayoutRecords
        : sessionExpenseRecords;

    const filteredFinance = financeList.filter((r) => {
      if (!q) return true;
      return `${r.title} ${r.personName || ''} ${r.grade || ''} ${r.category || ''} ${r.paymentMethod} ${r.referenceNo || ''}`
        .toLowerCase()
        .includes(q);
    });

    const paidTotal = filteredFinance
      .filter((r) => r.status === 'paid')
      .reduce((a, b) => a + b.amount, 0);
    const pendingTotal = filteredFinance
      .filter((r) => r.status === 'pending')
      .reduce((a, b) => a + b.amount, 0);

    const title =
      reportKind === 'fees_collection'
        ? `Fees Collection Report (${sessionLabel})`
        : reportKind === 'teacher_payouts'
        ? `Teachers Payout Report (${sessionLabel})`
        : `Expenses Report (${sessionLabel})`;

    return {
      title,
      subtitle: `Session: ${sessionLabel} · Generated on ${new Date().toLocaleDateString('en-PK')}`,
      summaryLines: [
        `Entries: ${filteredFinance.length} | Paid Total: ${formatPkr(paidTotal)} | Pending Total: ${formatPkr(pendingTotal)}`,
        `Session Net Overview — Fees Paid: ${formatPkr(financeMetrics.fees.paid)} | Payouts Paid: ${formatPkr(financeMetrics.payouts.paid)} | Expenses Paid: ${formatPkr(financeMetrics.expenses.paid)} | Net Balance: ${formatPkr(financeMetrics.netBalance)}`,
      ],
      columns: [
        'Date',
        'Title',
        reportKind === 'expenses'
          ? 'Category'
          : reportKind === 'teacher_payouts'
          ? 'Teacher'
          : 'Student / Class',
        'Session',
        'Method',
        'Reference',
        'Status',
        'Amount (PKR)',
      ],
      rows: filteredFinance.map((r) => [
        r.recordDate,
        r.title,
        reportKind === 'expenses'
          ? r.category || '—'
          : reportKind === 'teacher_payouts'
          ? r.personName || '—'
          : `${r.personName || '—'}${r.grade ? ` (${r.grade})` : ''}`,
        r.sessionYear,
        r.paymentMethod,
        r.referenceNo || '—',
        r.status,
        String(Math.round(r.amount)),
      ]),
      fileNameBase: `BrainBuzz_${reportKind}_${sessionLabel}`,
    };
  }, [
    reportKind,
    selectedSession,
    searchQuery,
    allStudents,
    currentStudents,
    sessionStudents,
    sessionFeeRecords,
    sessionPayoutRecords,
    sessionExpenseRecords,
    financeMetrics,
  ]);

  const reportTabs: Array<{
    id: ReportKind;
    en: string;
    ur: string;
    count: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'all_students',
      en: 'All Students',
      ur: 'تمام طلباء',
      count: String(allStudents.length),
      icon: <Users className="w-4 h-4 text-[var(--co)]" />,
    },
    {
      id: 'current_students',
      en: 'Current Students',
      ur: 'موجودہ فعال طلباء',
      count: String(currentStudents.length),
      icon: <UserCheck className="w-4 h-4 text-emerald-500" />,
    },
    {
      id: 'session_enrollment',
      en: 'Enrolled This Session',
      ur: 'اس سیشن کے داخلے',
      count: String(sessionStudents.length),
      icon: <Calendar className="w-4 h-4 text-[var(--te)]" />,
    },
    {
      id: 'fees_collection',
      en: 'Fees Collection',
      ur: 'فیس وصولی',
      count: formatPkr(financeMetrics.fees.paid),
      icon: <CreditCard className="w-4 h-4 text-emerald-500" />,
    },
    {
      id: 'teacher_payouts',
      en: 'Teachers Payout',
      ur: 'اساتذہ کو ادائیگی',
      count: formatPkr(financeMetrics.payouts.paid),
      icon: <GraduationCap className="w-4 h-4 text-[var(--sk)]" />,
    },
    {
      id: 'expenses',
      en: 'Expenses',
      ur: 'اخراجات',
      count: formatPkr(financeMetrics.expenses.paid),
      icon: <Wallet className="w-4 h-4 text-rose-500" />,
    },
  ];

  return (
    <div className="space-y-4">
      {/* Top Controls: Session Selector + Export Actions */}
      <div className="bb-panel a p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <FileBarChart2 className="w-5 h-5 text-[var(--co)] shrink-0" />
          <div>
            <h2 className="text-lg font-extrabold m-0">
              {t('Admin Reports Center', 'ایڈمن رپورٹس سینٹر')}
            </h2>
            <p className="text-xs text-[var(--mut)] m-0">
              {t(
                'Generate instant live, PDF, and CSV reports for students, session enrollments, fees collection, teacher payouts, and expenses.',
                'طلباء، سیشن کے داخلے، فیس وصولی، اساتذہ کی ادائیگیوں اور اخراجات کی فوری PDF اور CSV رپورٹس تیار کریں۔'
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wide text-[var(--mut)]">
              {t('Session:', 'سیشن:')}
            </label>
            <select
              value={selectedSession}
              onChange={(e) => setSelectedSession(e.target.value)}
              className="bb-input bb-input-sm h-8 text-xs font-bold w-auto"
            >
              <option value="all">{t('All Sessions', 'تمام سیشنز')}</option>
              {availableSessions.map((sy) => (
                <option key={sy} value={sy}>
                  {sy}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => exportAdminReportPdf(activeReport)}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-bold bg-[var(--co)] text-white border-0 cursor-pointer hover:opacity-90"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t('Download PDF', 'PDF ڈاؤن لوڈ')}</span>
          </button>

          <button
            type="button"
            onClick={() => exportAdminReportCsv(activeReport)}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-bold bg-[var(--te)] text-white border-0 cursor-pointer hover:opacity-90"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>{t('Export CSV', 'CSV ڈاؤن لوڈ')}</span>
          </button>
        </div>
      </div>

      {/* 6 Report Selector Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {reportTabs.map((item) => {
          const active = reportKind === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setReportKind(item.id)}
              className={`p-2.5 rounded-xl border text-start cursor-pointer transition-all space-y-1 ${
                active
                  ? 'border-[var(--co)] bg-[var(--surface)] ring-2 ring-[var(--co)]/25'
                  : 'border-[var(--ln)] bg-[var(--surface-alt)] hover:border-[var(--co)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                {item.icon}
                <span className="text-xs font-extrabold tabular-nums text-[var(--ink)]">
                  {item.count}
                </span>
              </div>
              <div className="text-xs font-extrabold text-[var(--ink)]">
                {t(item.en, item.ur)}
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick Session Breakdown Strip */}
      {reportKind === 'session_enrollment' && enrollmentByGrade.length > 0 && (
        <div className="bb-panel a p-3.5 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--te)]">
            {t(
              `Class-wise Enrollment (${selectedSession === 'all' ? 'All Sessions' : selectedSession})`,
              `جماعت کے لحاظ سے داخلے (${selectedSession === 'all' ? 'تمام سیشنز' : selectedSession})`
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {enrollmentByGrade.map((g) => (
              <div
                key={g.grade}
                className="px-2.5 py-1 rounded-lg border border-[var(--ln)] bg-[var(--surface-alt)] text-xs font-bold tabular-nums"
              >
                {trGrade(g.grade, isUrdu)}:{' '}
                <strong className="text-[var(--co)]">{g.count}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {reportKind === 'fees_collection' && (
        <div className="bb-panel a p-3.5 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wide text-emerald-500">
            {t('Fees Collection by Payment Channel (Paid)', 'ادائیگی کے طریقے کے مطابق وصول شدہ فیس')}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {financeMetrics.byPaymentMethod.map((ch) => (
              <div
                key={ch.method}
                className="p-2.5 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)]"
              >
                <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--mut)]">
                  {ch.method}
                </div>
                <div className="text-base font-extrabold tabular-nums mt-0.5">
                  {formatPkr(ch.amount)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Report Preview Table */}
      <div className="bb-panel a p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--ln)]">
          <div>
            <h3 className="text-lg font-extrabold m-0">{activeReport.title}</h3>
            <p className="text-xs text-[var(--mut)] m-0 mt-0.5">
              {activeReport.summaryLines[0]}
            </p>
          </div>

          <div className="relative min-w-[240px]">
            <Search className="w-3.5 h-3.5 text-[var(--mut)] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('Filter rows in this report...', 'اس رپورٹ میں تلاش کریں...')}
              className="bb-input bb-input-sm bb-has-icon h-8 text-xs"
            />
          </div>
        </div>

        {activeReport.rows.length === 0 ? (
          <p className="text-xs text-[var(--mut)] text-center py-6 m-0">
            {t(
              'No matching records found for this report and session.',
              'اس رپورٹ اور سیشن کے لیے کوئی ریکارڈ نہیں ملا۔'
            )}
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[var(--ln)]">
            <table className="w-full text-xs text-start border-collapse">
              <thead>
                <tr className="bg-[var(--surface-alt)] border-b border-[var(--ln)]">
                  {activeReport.columns.map((col) => (
                    <th
                      key={col}
                      className="px-2.5 py-2 text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] whitespace-nowrap text-start"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {activeReport.rows.map((row, idx) => (
                  <tr
                    key={idx}
                    className="border-b border-[var(--ln)] last:border-b-0 hover:bg-[var(--surface-alt)]/70"
                  >
                    {row.map((cell, cIdx) => {
                      const displayVal =
                        reportKind === 'all_students' ||
                        reportKind === 'current_students' ||
                        reportKind === 'session_enrollment'
                          ? cIdx === 1
                            ? trGrade(cell, isUrdu)
                            : cIdx === 2
                            ? trBoard(cell, isUrdu)
                            : cIdx === 8
                            ? trStatus(cell as 'approved' | 'pending' | 'hold', isUrdu)
                            : cell
                          : cell;
                      return (
                        <td
                          key={cIdx}
                          className="px-2.5 py-2 text-xs text-[var(--ink)] whitespace-nowrap tabular-nums"
                        >
                          {displayVal}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
