import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CreditCard,
  ExternalLink,
  FileCheck2,
  GraduationCap,
  Landmark,
  Pencil,
  Plus,
  Search,
  Settings2,
  Smartphone,
  Trash2,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { ALL_GRADES } from '../data/syllabusData';
import { getPakistanDateKey, useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { trGrade } from '../lib/i18n';
import type {
  FinancePaymentMethod,
  FinanceRecord,
  FinanceRecordStatus,
  FinanceRecordType,
  PaymentConfig,
} from '../types';

const EXPENSE_CATEGORIES = [
  'Hosting & Cloud',
  'Content & Syllabus',
  'Marketing',
  'Staff & Operations',
  'Office & Utilities',
  'Other',
];

const SESSION_OPTIONS = ['2025-2026', '2026-2027', '2027-2028'];

const PAYMENT_OPTIONS: FinancePaymentMethod[] = [
  'JazzCash',
  'Easypaisa',
  'Bank Account',
  'Cash',
];

interface GatewayInfoResponse {
  jazzCashMerchantConfigured: boolean;
  easypaisaMerchantConfigured: boolean;
  jazzCashEnv: 'sandbox' | 'production';
  easypaisaEnv: 'sandbox' | 'production';
  jazzCashCallbackUrl: string;
  easypaisaCallbackUrl: string;
}

function formatPkr(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString('en-US')}`;
}

function isSafeHttpsUrl(url?: string): url is string {
  return Boolean(url && /^https:\/\//i.test(url.trim()));
}

export const AdminFinanceSection: React.FC = () => {
  const {
    allUsers,
    financeRecords,
    paymentConfig,
    addFinanceRecord,
    updateFinanceRecord,
    deleteFinanceRecord,
    savePaymentConfig,
  } = useData();
  const { isUrdu, t } = useLanguage();
  const formRef = useRef<HTMLFormElement | null>(null);

  const students = useMemo(
    () => allUsers.filter((u) => u.role === 'student'),
    [allUsers]
  );
  const teachers = useMemo(
    () => allUsers.filter((u) => u.role === 'teacher'),
    [allUsers]
  );

  // Payment Gateway & Wallet Accounts panel state
  const [showGatewaySettings, setShowGatewaySettings] = useState(false);
  const [cfgDefaultFee, setCfgDefaultFee] = useState<string>(
    String(paymentConfig.defaultSessionFee || 2500)
  );
  const [cfgJazzCashNum, setCfgJazzCashNum] = useState(paymentConfig.jazzCashNumber || '');
  const [cfgJazzCashTitle, setCfgJazzCashTitle] = useState(
    paymentConfig.jazzCashTitle || 'BrainBuzz Pakistan'
  );
  const [cfgEasypaisaNum, setCfgEasypaisaNum] = useState(paymentConfig.easypaisaNumber || '');
  const [cfgEasypaisaTitle, setCfgEasypaisaTitle] = useState(
    paymentConfig.easypaisaTitle || 'BrainBuzz Pakistan'
  );
  const [cfgBankName, setCfgBankName] = useState(paymentConfig.bankName || '');
  const [cfgBankTitle, setCfgBankTitle] = useState(paymentConfig.bankAccountTitle || '');
  const [cfgBankIban, setCfgBankIban] = useState(paymentConfig.bankIban || '');
  const [cfgSaving, setCfgSaving] = useState(false);
  const [cfgMsg, setCfgMsg] = useState('');
  const [cfgErr, setCfgErr] = useState('');
  const [gatewayInfo, setGatewayInfo] = useState<GatewayInfoResponse | null>(null);

  useEffect(() => {
    setCfgDefaultFee(String(paymentConfig.defaultSessionFee ?? 2500));
    setCfgJazzCashNum(paymentConfig.jazzCashNumber || '');
    setCfgJazzCashTitle(paymentConfig.jazzCashTitle || 'BrainBuzz Pakistan');
    setCfgEasypaisaNum(paymentConfig.easypaisaNumber || '');
    setCfgEasypaisaTitle(paymentConfig.easypaisaTitle || 'BrainBuzz Pakistan');
    setCfgBankName(paymentConfig.bankName || '');
    setCfgBankTitle(paymentConfig.bankAccountTitle || '');
    setCfgBankIban(paymentConfig.bankIban || '');
  }, [paymentConfig]);

  useEffect(() => {
    let active = true;
    fetch('/api/payments/config')
      .then((r) => (r.ok ? r.json() : null))
      .then((json: GatewayInfoResponse | null) => {
        if (active && json) setGatewayInfo(json);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [recordType, setRecordType] = useState<FinanceRecordType>('fee_collection');
  const [personId, setPersonId] = useState('');
  const [personName, setPersonName] = useState('');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<FinancePaymentMethod>('JazzCash');
  const [sessionYear, setSessionYear] = useState('2026-2027');
  const [recordDate, setRecordDate] = useState(() => getPakistanDateKey(0));
  const [status, setStatus] = useState<FinanceRecordStatus>('paid');
  const [grade, setGrade] = useState('Grade 10');
  const [category, setCategory] = useState('Tuition / Test Fee');
  const [referenceNo, setReferenceNo] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState('');
  const [okMsg, setOkMsg] = useState('');

  // Filters
  const [filterType, setFilterType] = useState<'all' | FinanceRecordType>('all');
  const [filterSession, setFilterSession] = useState('all');
  const [filterStatus, setFilterStatus] = useState<'all' | FinanceRecordStatus>('all');
  const [filterMethod, setFilterMethod] = useState<'all' | FinancePaymentMethod>('all');
  const [searchText, setSearchText] = useState('');

  const availableSessions = useMemo(() => {
    const set = new Set<string>(SESSION_OPTIONS);
    allUsers.forEach((u) => {
      if (u.sessionYear?.trim()) set.add(u.sessionYear.trim());
    });
    financeRecords.forEach((r) => {
      if (r.sessionYear?.trim()) set.add(r.sessionYear.trim());
    });
    return Array.from(set).sort();
  }, [allUsers, financeRecords]);

  const pendingStudentSubmissionsCount = useMemo(
    () =>
      financeRecords.filter(
        (r) => r.recordType === 'fee_collection' && r.status === 'pending'
      ).length,
    [financeRecords]
  );

  const totals = useMemo(() => {
    let feesPaid = 0;
    let feesPending = 0;
    let payoutsPaid = 0;
    let payoutsPending = 0;
    let expensesPaid = 0;
    let expensesPending = 0;

    financeRecords.forEach((r) => {
      if (filterSession !== 'all' && r.sessionYear !== filterSession) return;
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

    return {
      feesPaid,
      feesPending,
      payoutsPaid,
      payoutsPending,
      expensesPaid,
      expensesPending,
      netBalance: feesPaid - payoutsPaid - expensesPaid,
    };
  }, [financeRecords, filterSession]);

  const filteredRecords = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return financeRecords.filter((r) => {
      if (filterType !== 'all' && r.recordType !== filterType) return false;
      if (filterSession !== 'all' && r.sessionYear !== filterSession) return false;
      if (filterStatus !== 'all' && r.status !== filterStatus) return false;
      if (filterMethod !== 'all' && r.paymentMethod !== filterMethod) return false;
      if (q) {
        const hay = `${r.title} ${r.personName || ''} ${r.referenceNo || ''} ${r.category || ''} ${r.grade || ''} ${r.notes || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [financeRecords, filterType, filterSession, filterStatus, filterMethod, searchText]);

  const resetForm = (nextType: FinanceRecordType = recordType) => {
    setEditingId(null);
    setRecordType(nextType);
    setPersonId('');
    setPersonName('');
    setTitle('');
    setAmount('');
    setPaymentMethod('JazzCash');
    setStatus('paid');
    setCategory(
      nextType === 'fee_collection'
        ? 'Session Fee'
        : nextType === 'teacher_payout'
        ? 'Teacher Payout'
        : EXPENSE_CATEGORIES[0]
    );
    setReferenceNo('');
    setNotes('');
    setErrMsg('');
  };

  const handleSelectPerson = (uid: string) => {
    setPersonId(uid);
    if (!uid) return;
    const pool = recordType === 'fee_collection' ? students : teachers;
    const matched = pool.find((u) => u.uid === uid);
    if (!matched) return;
    setPersonName(matched.displayName);
    if (recordType === 'fee_collection') {
      if (matched.grade) setGrade(matched.grade);
      if (matched.sessionYear) setSessionYear(matched.sessionYear);
      if (matched.paymentMethod) setPaymentMethod(matched.paymentMethod);
      if (matched.paymentReference && !referenceNo) setReferenceNo(matched.paymentReference);
      if (!title.trim()) {
        setTitle(`Session Fee — ${matched.displayName}`);
      }
    } else if (recordType === 'teacher_payout' && !title.trim()) {
      setTitle(`Teacher Payout — ${matched.displayName}`);
    }
  };

  const loadRecordForEdit = (rec: FinanceRecord) => {
    setOkMsg('');
    setErrMsg('');
    setEditingId(rec.id);
    setRecordType(rec.recordType);
    setPersonId(rec.personId || '');
    setPersonName(rec.personName || '');
    setTitle(rec.title);
    setAmount(String(rec.amount));
    setPaymentMethod(rec.paymentMethod);
    setSessionYear(rec.sessionYear);
    setRecordDate(rec.recordDate);
    setStatus(rec.status);
    setGrade(rec.grade || 'Grade 10');
    setCategory(rec.category || '');
    setReferenceNo(rec.referenceNo || '');
    setNotes(rec.notes || '');
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleMarkVerifiedPaid = async (rec: FinanceRecord) => {
    setErrMsg('');
    setOkMsg('');
    setVerifyingId(rec.id);
    try {
      await updateFinanceRecord(rec.id, {
        recordType: rec.recordType,
        title: rec.title,
        amount: rec.amount,
        paymentMethod: rec.paymentMethod,
        sessionYear: rec.sessionYear,
        recordDate: rec.recordDate,
        status: 'paid',
        personId: rec.personId,
        personName: rec.personName,
        grade: rec.grade,
        category: rec.category,
        referenceNo: rec.referenceNo,
        notes: rec.notes,
        paymentTiming: rec.paymentTiming,
        slipUrl: rec.slipUrl,
        slipFileName: rec.slipFileName,
      });
      setOkMsg(
        t(
          `✓ Verified and marked "${rec.personName || rec.title}" as Paid!`,
          `✓ "${rec.personName || rec.title}" کی فیس کی تصدیق کر دی گئی!`
        )
      );
    } catch (err) {
      setErrMsg(
        err instanceof Error ? err.message : t('Unable to verify fee record.', 'فیس ریکارڈ کی تصدیق نہیں ہو سکی۔')
      );
    } finally {
      setVerifyingId(null);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setCfgErr('');
    setCfgMsg('');
    const parsedFee = Math.max(0, Math.min(500000, Number(cfgDefaultFee) || 0));
    setCfgSaving(true);
    try {
      const nextCfg: PaymentConfig = {
        defaultSessionFee: parsedFee,
        jazzCashNumber: cfgJazzCashNum.trim(),
        jazzCashTitle: cfgJazzCashTitle.trim(),
        easypaisaNumber: cfgEasypaisaNum.trim(),
        easypaisaTitle: cfgEasypaisaTitle.trim(),
        bankName: cfgBankName.trim(),
        bankAccountTitle: cfgBankTitle.trim(),
        bankIban: cfgBankIban.trim(),
      };
      await savePaymentConfig(nextCfg);
      setCfgMsg(
        t(
          '✓ Payment accounts & default session fee saved! Students immediately see these details on their Enrollment Form.',
          '✓ ادائیگی اکاؤنٹس اور سیشن فیس محفوظ ہو گئے! طلبہ کو یہ تفصیلات فوراً فارم پر نظر آئیں گی۔'
        )
      );
    } catch (err) {
      setCfgErr(err instanceof Error ? err.message : t('Unable to save payment settings.', 'سیٹنگز محفوظ نہیں ہو سکیں۔'));
    } finally {
      setCfgSaving(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrMsg('');
    setOkMsg('');

    const numAmount = Number(amount);
    if (!Number.isFinite(numAmount) || numAmount < 0) {
      setErrMsg(t('Enter a valid amount in PKR.', 'PKR میں درست رقم درج کریں۔'));
      return;
    }

    const derivedTitle =
      title.trim() ||
      (recordType === 'fee_collection'
        ? `Fee — ${personName.trim() || 'Student'}`
        : recordType === 'teacher_payout'
        ? `Payout — ${personName.trim() || 'Teacher'}`
        : category || 'Expense');

    if (derivedTitle.length < 2) {
      setErrMsg(t('Enter a title or description.', 'عنوان یا تفصیل درج کریں۔'));
      return;
    }

    const editingExisting = editingId ? financeRecords.find((r) => r.id === editingId) : undefined;
    const payload = {
      recordType,
      title: derivedTitle,
      amount: numAmount,
      paymentMethod,
      sessionYear: sessionYear.trim() || '2026-2027',
      recordDate: recordDate || getPakistanDateKey(0),
      status,
      personId: personId.trim() || undefined,
      personName: personName.trim() || undefined,
      grade: recordType === 'fee_collection' ? grade : undefined,
      category: category.trim() || undefined,
      referenceNo: referenceNo.trim() || undefined,
      notes: notes.trim() || undefined,
      paymentTiming: editingExisting?.paymentTiming || 'manual',
      slipUrl: editingExisting?.slipUrl,
      slipFileName: editingExisting?.slipFileName,
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateFinanceRecord(editingId, payload);
        setOkMsg(t('✓ Finance record updated!', '✓ مالیاتی ریکارڈ اپڈیٹ ہو گیا!'));
      } else {
        await addFinanceRecord(payload);
        setOkMsg(t('✓ Finance record saved!', '✓ مالیاتی ریکارڈ محفوظ ہو گیا!'));
      }
      resetForm(recordType);
    } catch (err) {
      setErrMsg(
        err instanceof Error
          ? err.message
          : t('Unable to save finance record.', 'مالیاتی ریکارڈ محفوظ نہیں ہو سکا۔')
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Totals */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="bb-panel p-3 rounded-2xl flex items-center justify-between gap-2.5">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wide text-emerald-500">
              {t('Fees Collected', 'وصول شدہ فیس')}
            </div>
            <div className="text-xl font-extrabold tabular-nums mt-0.5">
              {formatPkr(totals.feesPaid)}
            </div>
            <div className="text-[11px] text-[var(--mut)] tabular-nums">
              {t('Pending:', 'واجب الادا:')} {formatPkr(totals.feesPending)}
            </div>
          </div>
          <CreditCard className="w-6 h-6 text-emerald-500 shrink-0" />
        </div>

        <div className="bb-panel p-3 rounded-2xl flex items-center justify-between gap-2.5">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--sk)]">
              {t('Teachers Payout', 'اساتذہ کو ادائیگی')}
            </div>
            <div className="text-xl font-extrabold tabular-nums mt-0.5">
              {formatPkr(totals.payoutsPaid)}
            </div>
            <div className="text-[11px] text-[var(--mut)] tabular-nums">
              {t('Pending:', 'بقایا:')} {formatPkr(totals.payoutsPending)}
            </div>
          </div>
          <GraduationCap className="w-6 h-6 text-[var(--sk)] shrink-0" />
        </div>

        <div className="bb-panel p-3 rounded-2xl flex items-center justify-between gap-2.5">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wide text-rose-500">
              {t('Expenses', 'اخراجات')}
            </div>
            <div className="text-xl font-extrabold tabular-nums mt-0.5">
              {formatPkr(totals.expensesPaid)}
            </div>
            <div className="text-[11px] text-[var(--mut)] tabular-nums">
              {t('Pending:', 'بقایا:')} {formatPkr(totals.expensesPending)}
            </div>
          </div>
          <Wallet className="w-6 h-6 text-rose-500 shrink-0" />
        </div>

        <div className="bb-panel p-3 rounded-2xl flex items-center justify-between gap-2.5">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--te)]">
              {t('Net Balance', 'خالص بیلنس')}
            </div>
            <div
              className={`text-xl font-extrabold tabular-nums mt-0.5 ${
                totals.netBalance >= 0 ? 'text-[var(--te)]' : 'text-rose-500'
              }`}
            >
              {formatPkr(totals.netBalance)}
            </div>
            <div className="text-[11px] text-[var(--mut)]">
              {filterSession === 'all' ? t('All Sessions', 'تمام سیشنز') : filterSession}
            </div>
          </div>
          <TrendingUp className="w-6 h-6 text-[var(--te)] shrink-0" />
        </div>
      </div>

      {/* Pending Student Auto-Sync Notification Banner */}
      {pendingStudentSubmissionsCount > 0 && (
        <div className="bb-panel p-3 rounded-2xl flex flex-wrap items-center justify-between gap-2.5 border-amber-500/40 bg-amber-500/10">
          <div className="flex items-center gap-2.5">
            <FileCheck2 className="w-5 h-5 text-amber-500 shrink-0" />
            <div className="text-xs">
              <strong className="text-[var(--ink)]">
                {t(
                  `${pendingStudentSubmissionsCount} pending student fee submission(s) synced from the Student Enrollment Form`,
                  `اسٹوڈنٹ فارم سے ${pendingStudentSubmissionsCount} فیس کی تصدیق زیر التوا ہے`
                )}
              </strong>
              <p className="text-[11px] text-[var(--mut)] m-0">
                {t(
                  'Inspect each student’s TID or uploaded Deposit Slip below and click "Verify & Mark Paid".',
                  'نیچے طالب علم کا TID یا ڈپازٹ سلپ دیکھ کر "Verify & Mark Paid" پر کلک کریں۔'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setFilterType('fee_collection');
              setFilterStatus('pending');
            }}
            className="inline-flex items-center gap-1 h-8 px-3 rounded-lg text-xs font-bold bg-[var(--co)] text-white border-0 cursor-pointer"
          >
            {t('Review Pending Fees', 'زیر التوا فیس دیکھیں')}
          </button>
        </div>
      )}

      {/* Wallet Accounts & Direct JazzCash / Easypaisa Connection Panel */}
      <div className="bb-panel a p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl grid place-items-center shrink-0"
              style={{ background: 'rgba(15, 181, 168, 0.14)' }}
            >
              <Settings2 className="w-4 h-4 text-[var(--te)]" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold m-0">
                {t(
                  'JazzCash, Easypaisa & Bank Sync Settings',
                  'JazzCash، Easypaisa اور بینک کنکشن سیٹنگز'
                )}
              </h2>
              <p className="text-xs text-[var(--mut)] m-0">
                {t(
                  'Student Enrollment Form fees sync automatically here. Set your receiving wallet numbers & check live Merchant API status.',
                  'اسٹوڈنٹ انرولمنٹ فارم سے فیس خودکار طور پر یہاں آتی ہے۔ اپنے اکاؤنٹ نمبر سیٹ کریں اور مرچنٹ API کی حالت دیکھیں۔'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowGatewaySettings((v) => !v)}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface-alt)] text-[var(--ink)] hover:border-[var(--co)] cursor-pointer"
          >
            {showGatewaySettings ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span>
              {showGatewaySettings
                ? t('Hide Gateway Settings', 'سیٹنگز چھپائیں')
                : t('Configure Accounts & Merchant API', 'اکاؤنٹس اور گیٹ وے سیٹنگز')}
            </span>
          </button>
        </div>

        {showGatewaySettings && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-2.5 border-t border-[var(--ln)]">
            {/* Academy Wallet & Bank Receiving Info (Synced to Student Form) */}
            <form onSubmit={handleSaveConfig} className="lg:col-span-7 space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--te)]">
                {t(
                  '1. Academy Receiving Accounts (Shown to Students for Deposit Slips)',
                  '1۔ اکیڈمی کے وصول کنندہ اکاؤنٹس (طلبہ کو ڈپازٹ سلپ کے لیے دکھائے جائیں گے)'
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Default Session Fee (PKR)', 'معیاری سیشن فیس (PKR)')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={500000}
                    dir="ltr"
                    value={cfgDefaultFee}
                    onChange={(e) => setCfgDefaultFee(e.target.value)}
                    className="bb-input bb-input-sm h-9 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('JazzCash Mobile Number', 'JazzCash موبائل نمبر')}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    maxLength={40}
                    value={cfgJazzCashNum}
                    onChange={(e) => setCfgJazzCashNum(e.target.value)}
                    placeholder="0300-XXXXXXX"
                    className="bb-input bb-input-sm h-9"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('JazzCash Account Title', 'JazzCash اکاؤنٹ ٹائٹل')}
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={cfgJazzCashTitle}
                    onChange={(e) => setCfgJazzCashTitle(e.target.value)}
                    placeholder="BrainBuzz Pakistan"
                    className="bb-input bb-input-sm h-9"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Easypaisa Mobile Number', 'Easypaisa موبائل نمبر')}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    maxLength={40}
                    value={cfgEasypaisaNum}
                    onChange={(e) => setCfgEasypaisaNum(e.target.value)}
                    placeholder="0345-XXXXXXX"
                    className="bb-input bb-input-sm h-9"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Easypaisa Account Title', 'Easypaisa اکاؤنٹ ٹائٹل')}
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={cfgEasypaisaTitle}
                    onChange={(e) => setCfgEasypaisaTitle(e.target.value)}
                    placeholder="BrainBuzz Pakistan"
                    className="bb-input bb-input-sm h-9"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Bank Name', 'بینک کا نام')}
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={cfgBankName}
                    onChange={(e) => setCfgBankName(e.target.value)}
                    placeholder="Meezan Bank / HBL"
                    className="bb-input bb-input-sm h-9"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Bank Account Title', 'بینک اکاؤنٹ ٹائٹل')}
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={cfgBankTitle}
                    onChange={(e) => setCfgBankTitle(e.target.value)}
                    placeholder="BrainBuzz Academy"
                    className="bb-input bb-input-sm h-9"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Account # / IBAN', 'اکاؤنٹ نمبر / IBAN')}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    maxLength={80}
                    value={cfgBankIban}
                    onChange={(e) => setCfgBankIban(e.target.value)}
                    placeholder="PK00MEZN000..."
                    className="bb-input bb-input-sm h-9"
                  />
                </div>
              </div>

              {cfgErr && <p className="text-xs font-bold text-rose-500 m-0">{cfgErr}</p>}
              {cfgMsg && <p className="text-xs font-bold text-emerald-500 m-0">{cfgMsg}</p>}

              <button type="submit" disabled={cfgSaving} className="bb-btn te sm">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {cfgSaving
                    ? t('Saving Settings...', 'محفوظ ہو رہا ہے...')
                    : t('Save Receiving Accounts & Fee', 'اکاؤنٹس اور فیس محفوظ کریں')}
                </span>
              </button>
            </form>

            {/* Direct Merchant App Integration Status & Instructions */}
            <div className="lg:col-span-5 p-3 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-2 text-xs">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--co)]">
                {t(
                  '2. Direct JazzCash & Easypaisa App Connection',
                  '2۔ JazzCash اور Easypaisa براہ راست کنکشن'
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[var(--surface)] border border-[var(--ln)]">
                  <div className="flex items-center gap-2 font-bold">
                    <Smartphone className="w-3.5 h-3.5 text-[var(--co)]" />
                    <span>JazzCash Merchant API</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-extrabold ${
                      gatewayInfo?.jazzCashMerchantConfigured
                        ? 'bg-emerald-500/15 text-emerald-500'
                        : 'bg-amber-500/15 text-amber-500'
                    }`}
                  >
                    {gatewayInfo?.jazzCashMerchantConfigured
                      ? `Connected (${gatewayInfo.jazzCashEnv})`
                      : t('Deposit Slip Active · API Optional', 'ڈپازٹ سلپ فعال · API اختیاری')}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[var(--surface)] border border-[var(--ln)]">
                  <div className="flex items-center gap-2 font-bold">
                    <Landmark className="w-3.5 h-3.5 text-[var(--te)]" />
                    <span>Easypaisa Merchant API</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-extrabold ${
                      gatewayInfo?.easypaisaMerchantConfigured
                        ? 'bg-emerald-500/15 text-emerald-500'
                        : 'bg-amber-500/15 text-amber-500'
                    }`}
                  >
                    {gatewayInfo?.easypaisaMerchantConfigured
                      ? `Connected (${gatewayInfo.easypaisaEnv})`
                      : t('Deposit Slip Active · API Optional', 'ڈپازٹ سلپ فعال · API اختیاری')}
                  </span>
                </div>
              </div>

              <div className="text-[11px] text-[var(--mut)] leading-relaxed space-y-1">
                <p className="m-0">
                  <strong className="text-[var(--ink)]">
                    {t('How Direct Connection Works:', 'براہ راست کنکشن کیسے کام کرتا ہے:')}
                  </strong>
                </p>
                <p className="m-0">
                  •{' '}
                  {t(
                    'Personal JazzCash/Easypaisa wallet apps do not have webhooks: fill in your wallet numbers on the left so students send fees and upload their TID / Deposit Slip.',
                    'ذاتی JazzCash/Easypaisa ایپس میں آٹو ویب ہُک نہیں ہوتا: بائیں طرف اپنے نمبرز درج کریں تاکہ طلبہ فیس بھیج کر TID / ڈپازٹ سلپ اپ لوڈ کر سکیں۔'
                  )}
                </p>
                <p className="m-0">
                  •{' '}
                  {t(
                    'For live "Pay Online Now" button redirect: register a JazzCash Business / Merchant account or Easypaisa Merchant Portal and set server environment secrets (JAZZCASH_MERCHANT_ID, JAZZCASH_PASSWORD, JAZZCASH_INTEGRITY_SALT / EASYPAISA_STORE_ID, EASYPAISA_HASH_KEY).',
                    'براہ راست آن لائن پے ناؤ کے لیے JazzCash Business یا Easypaisa Merchant اکاؤنٹ بنا کر سرور secrets سیٹ کریں۔'
                  )}
                </p>
                {gatewayInfo && (
                  <div className="p-2 rounded-lg bg-[var(--surface)] border border-[var(--ln)] font-mono text-[10px] break-all" dir="ltr">
                    <div>JazzCash Callback: {gatewayInfo.jazzCashCallbackUrl}</div>
                    <div>Easypaisa Callback: {gatewayInfo.easypaisaCallbackUrl}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Add / Edit Finance Record */}
        <form
          ref={formRef}
          onSubmit={handleSave}
          className={`bb-panel a lg:col-span-5 p-4 sm:p-5 space-y-2.5 ${
            editingId ? 'ring-2 ring-[var(--co)]' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--ln)]">
            <h2 className="text-lg font-extrabold m-0">
              {editingId
                ? t('Update Finance Record', 'مالیاتی ریکارڈ اپڈیٹ کریں')
                : t('Add Finance Entry', 'نیا مالیاتی اندراج')}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => resetForm(recordType)}
                className="bb-btn gh sm"
              >
                <X className="w-3.5 h-3.5" />
                <span>{t('Cancel', 'منسوخ')}</span>
              </button>
            )}
          </div>

          {/* Entry Type Switcher */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
              {t('Transaction Type', 'لین دین کی قسم')}
            </label>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl" style={{ background: 'var(--track)' }}>
              {(
                [
                  ['fee_collection', t('Fee Collection', 'فیس وصولی')],
                  ['teacher_payout', t('Teacher Payout', 'استاد ادائیگی')],
                  ['expense', t('Expense', 'اخراجات')],
                ] as Array<[FinanceRecordType, string]>
              ).map(([typeKey, label]) => (
                <button
                  key={typeKey}
                  type="button"
                  onClick={() => {
                    setRecordType(typeKey);
                    setPersonId('');
                    if (!editingId) {
                      setCategory(
                        typeKey === 'fee_collection'
                          ? 'Session Fee'
                          : typeKey === 'teacher_payout'
                          ? 'Teacher Payout'
                          : EXPENSE_CATEGORIES[0]
                      );
                    }
                  }}
                  className={`px-2 py-1.5 rounded-lg text-xs font-bold border-0 cursor-pointer transition-all ${
                    recordType === typeKey
                      ? 'bg-[var(--surface)] text-[var(--co)] shadow-sm'
                      : 'bg-transparent text-[var(--mut)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Registered Student / Teacher Selector */}
          {(recordType === 'fee_collection' || recordType === 'teacher_payout') && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {recordType === 'fee_collection'
                    ? t('Select Registered Student', 'رجسٹرڈ طالب علم منتخب کریں')
                    : t('Select Registered Teacher', 'رجسٹرڈ استاد منتخب کریں')}
                </label>
                <select
                  value={personId}
                  onChange={(e) => handleSelectPerson(e.target.value)}
                  className="bb-input bb-input-sm h-9"
                >
                  <option value="">
                    {t('— Custom / Walk-in —', '— خود نام درج کریں —')}
                  </option>
                  {(recordType === 'fee_collection' ? students : teachers).map((u) => (
                    <option key={u.uid} value={u.uid}>
                      {u.displayName} ({u.grade})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {recordType === 'fee_collection'
                    ? t('Student Name', 'طالب علم کا نام')
                    : t('Teacher Name', 'استاد کا نام')}
                </label>
                <input
                  type="text"
                  value={personName}
                  onChange={(e) => setPersonName(e.target.value)}
                  placeholder={
                    recordType === 'fee_collection'
                      ? t('Student full name', 'طالب علم کا نام')
                      : t('Teacher full name', 'استاد کا نام')
                  }
                  maxLength={120}
                  className="bb-input bb-input-sm h-9"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
              {t('Title / Description', 'عنوان / تفصیل')}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                recordType === 'fee_collection'
                  ? t('e.g. Monthly / Annual Session Fee', 'مثلاً ماہانہ یا سالانہ سیشن فیس')
                  : recordType === 'teacher_payout'
                  ? t('e.g. Monthly Honorarium / Per-Paper Payout', 'مثلاً ماہانہ اعزازیہ / ادائیگی')
                  : t('e.g. Server Hosting / Printing Expense', 'مثلاً سرور ہوسٹنگ / پرنٹنگ اخراجات')
              }
              maxLength={160}
              className="bb-input bb-input-sm h-9"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                {t('Amount (PKR)', 'رقم (PKR)')}
              </label>
              <input
                type="number"
                required
                min={0}
                max={100000000}
                step="any"
                dir="ltr"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="5000"
                className="bb-input bb-input-sm h-9 font-bold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                {t('Session Year', 'سیشن سال')}
              </label>
              <input
                type="text"
                list="finance-session-options"
                dir="ltr"
                required
                value={sessionYear}
                onChange={(e) => setSessionYear(e.target.value)}
                className="bb-input bb-input-sm h-9"
              />
              <datalist id="finance-session-options">
                {availableSessions.map((sy) => (
                  <option key={sy} value={sy} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                {t('Payment Method', 'ادائیگی کا طریقہ')}
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as FinancePaymentMethod)}
                className="bb-input bb-input-sm h-9"
              >
                {PAYMENT_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                {t('Status', 'اسٹیٹس')}
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as FinanceRecordStatus)}
                className="bb-input bb-input-sm h-9 font-bold"
              >
                <option value="paid">{t('Paid', 'ادا شدہ')}</option>
                <option value="pending">{t('Pending', 'واجب الادا')}</option>
                <option value="refunded">{t('Refunded', 'واپس شدہ')}</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                {t('Date', 'تاریخ')}
              </label>
              <input
                type="date"
                dir="ltr"
                required
                value={recordDate}
                onChange={(e) => setRecordDate(e.target.value)}
                className="bb-input bb-input-sm h-9"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {recordType === 'fee_collection' ? (
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('Class / Grade', 'جماعت / کلاس')}
                </label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="bb-input bb-input-sm h-9"
                >
                  {ALL_GRADES.map((g) => (
                    <option key={g} value={g}>
                      {trGrade(g, isUrdu)}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('Category', 'زمرہ')}
                </label>
                <input
                  type="text"
                  list="expense-categories-list"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="bb-input bb-input-sm h-9"
                />
                <datalist id="expense-categories-list">
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                {t('Receipt / Transaction ID (Optional)', 'رسید / ٹرانزیکشن نمبر (اختیاری)')}
              </label>
              <input
                type="text"
                dir="ltr"
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value)}
                placeholder="TID / IBAN / Receipt #"
                maxLength={100}
                className="bb-input bb-input-sm h-9"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
              {t('Notes (Optional)', 'نوٹس (اختیاری)')}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={500}
              placeholder={t('Additional details...', 'اضافی تفصیلات...')}
              className="bb-input bb-input-sm text-xs resize-y"
            />
          </div>

          {errMsg && <p className="text-xs font-bold text-rose-500 m-0">{errMsg}</p>}
          {okMsg && <p className="text-xs font-bold text-emerald-500 m-0">{okMsg}</p>}

          <button type="submit" disabled={saving} className="bb-btn sm w-full justify-center">
            {editingId ? <CheckCircle2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>
              {saving
                ? t('Saving...', 'محفوظ ہو رہا ہے...')
                : editingId
                ? t('Update Record', 'ریکارڈ اپڈیٹ کریں')
                : t('Save Finance Record', 'مالیاتی ریکارڈ محفوظ کریں')}
            </span>
          </button>
        </form>

        {/* Right: Ledger List & Filters */}
        <div className="bb-panel a lg:col-span-7 p-4 sm:p-5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--ln)]">
            <h2 className="text-lg font-extrabold m-0">
              {t(
                `Finance Ledger (${filteredRecords.length})`,
                `مالیاتی کھاتہ (${filteredRecords.length})`
              )}
            </h2>
            {(filterType !== 'all' ||
              filterSession !== 'all' ||
              filterStatus !== 'all' ||
              filterMethod !== 'all' ||
              searchText) && (
              <button
                type="button"
                onClick={() => {
                  setFilterType('all');
                  setFilterSession('all');
                  setFilterStatus('all');
                  setFilterMethod('all');
                  setSearchText('');
                }}
                className="text-xs font-bold text-[var(--co)] bg-transparent border-0 cursor-pointer p-0"
              >
                {t('Reset Filters', 'فلٹر صاف کریں')}
              </button>
            )}
          </div>

          {/* Search & Filters */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[var(--mut)] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder={t(
                  'Search by name, title, receipt ID, category...',
                  'نام، عنوان، رسید نمبر یا زمرہ سے تلاش کریں...'
                )}
                className="bb-input bb-input-sm bb-has-icon h-8 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as 'all' | FinanceRecordType)}
                className="bb-input bb-input-sm h-8 text-xs"
              >
                <option value="all">{t('All Types', 'تمام اقسام')}</option>
                <option value="fee_collection">{t('Fees Collection', 'فیس وصولی')}</option>
                <option value="teacher_payout">{t('Teachers Payout', 'اساتذہ ادائیگی')}</option>
                <option value="expense">{t('Expenses', 'اخراجات')}</option>
              </select>

              <select
                value={filterSession}
                onChange={(e) => setFilterSession(e.target.value)}
                className="bb-input bb-input-sm h-8 text-xs"
              >
                <option value="all">{t('All Sessions', 'تمام سیشنز')}</option>
                {availableSessions.map((sy) => (
                  <option key={sy} value={sy}>
                    {sy}
                  </option>
                ))}
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as 'all' | FinanceRecordStatus)}
                className="bb-input bb-input-sm h-8 text-xs"
              >
                <option value="all">{t('All Statuses', 'تمام اسٹیٹس')}</option>
                <option value="paid">{t('Paid', 'ادا شدہ')}</option>
                <option value="pending">{t('Pending', 'واجب الادا')}</option>
                <option value="refunded">{t('Refunded', 'واپس شدہ')}</option>
              </select>

              <select
                value={filterMethod}
                onChange={(e) => setFilterMethod(e.target.value as 'all' | FinancePaymentMethod)}
                className="bb-input bb-input-sm h-8 text-xs"
              >
                <option value="all">{t('All Methods', 'تمام طریقے')}</option>
                {PAYMENT_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredRecords.length === 0 ? (
            <p className="text-xs text-[var(--mut)] text-center py-6 m-0">
              {t(
                'No finance records yet. Student enrollment fees sync here automatically, or add a record on the left.',
                'ابھی کوئی مالیاتی ریکارڈ موجود نہیں۔ طلبہ کی فیس یہاں خودکار طور پر آتی ہے یا بائیں جانب سے اندراج کریں۔'
              )}
            </p>
          ) : (
            <div className="space-y-2 max-h-[620px] overflow-y-auto pe-1">
              {filteredRecords.map((rec) => {
                const typeLabel =
                  rec.recordType === 'fee_collection'
                    ? t('Fee Collection', 'فیس وصولی')
                    : rec.recordType === 'teacher_payout'
                    ? t('Teacher Payout', 'استاد ادائیگی')
                    : t('Expense', 'اخراجات');

                const typeColor =
                  rec.recordType === 'fee_collection'
                    ? 'text-emerald-500'
                    : rec.recordType === 'teacher_payout'
                    ? 'text-[var(--sk)]'
                    : 'text-rose-500';

                const timingBadge =
                  rec.paymentTiming === 'online_checkout'
                    ? t('Online Checkout', 'آن لائن ادائیگی')
                    : rec.paymentTiming === 'deposit_slip'
                    ? t('Deposit Slip / Wallet', 'ڈپازٹ سلپ / والٹ')
                    : '';

                return (
                  <div
                    key={rec.id}
                    className={`p-2.5 rounded-xl border bg-[var(--surface-alt)] space-y-1.5 ${
                      editingId === rec.id ? 'border-[var(--co)]' : 'border-[var(--ln)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2.5">
                      <div className="space-y-0.5 min-w-[200px] flex-1">
                        <div className="text-[11px] font-bold flex flex-wrap items-center gap-1.5">
                          <span className={typeColor}>{typeLabel}</span>
                          <span className="text-[var(--mut)]">· {rec.sessionYear}</span>
                          <span className="text-[var(--mut)]" dir="ltr">
                            · {rec.recordDate}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] ${
                              rec.status === 'paid'
                                ? 'bg-emerald-500/15 text-emerald-500'
                                : rec.status === 'pending'
                                ? 'bg-amber-500/15 text-amber-500'
                                : 'bg-rose-500/15 text-rose-500'
                            }`}
                          >
                            {rec.status === 'paid'
                              ? t('Paid', 'ادا شدہ')
                              : rec.status === 'pending'
                              ? t('Pending', 'واجب الادا')
                              : t('Refunded', 'واپس شدہ')}
                          </span>
                          {timingBadge && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] bg-[var(--surface)] text-[var(--mut)] border border-[var(--ln)]">
                              {timingBadge}
                            </span>
                          )}
                        </div>
                        <div className="font-bold text-sm leading-snug">{rec.title}</div>
                        <div className="text-[11px] text-[var(--mut)] flex flex-wrap gap-x-2.5 gap-y-0.5">
                          {rec.personName && (
                            <span>
                              <strong className="text-[var(--ink)]">{rec.personName}</strong>
                            </span>
                          )}
                          {rec.grade && <span>{trGrade(rec.grade, isUrdu)}</span>}
                          {rec.category && <span>{rec.category}</span>}
                          <span>{rec.paymentMethod}</span>
                          {rec.referenceNo && <span dir="ltr">Ref: {rec.referenceNo}</span>}
                        </div>
                        {rec.notes && (
                          <div className="text-[11px] text-[var(--mut)]">{rec.notes}</div>
                        )}
                        {isSafeHttpsUrl(rec.slipUrl) && (
                          <div className="pt-0.5">
                            <a
                              href={rec.slipUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--te)] no-underline hover:underline"
                            >
                              <ExternalLink className="w-3 h-3 shrink-0" />
                              <span>
                                {t('View Deposit Slip', 'ڈپازٹ سلپ دیکھیں')}
                                {rec.slipFileName ? ` (${rec.slipFileName})` : ''}
                              </span>
                            </a>
                          </div>
                        )}
                      </div>

                      <div className="text-end shrink-0 space-y-1.5">
                        <div className={`text-sm font-extrabold tabular-nums ${typeColor}`}>
                          {formatPkr(rec.amount)}
                        </div>
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {rec.recordType === 'fee_collection' && rec.status === 'pending' && (
                            <button
                              type="button"
                              disabled={verifyingId === rec.id}
                              onClick={() => handleMarkVerifiedPaid(rec)}
                              className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-extrabold bg-emerald-500 text-white border-0 cursor-pointer hover:opacity-90 disabled:opacity-60"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              <span>
                                {verifyingId === rec.id
                                  ? t('Verifying...', 'تصدیق...')
                                  : t('Verify & Mark Paid', 'تصدیق کریں (Paid)')}
                              </span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => loadRecordForEdit(rec)}
                            className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--co)] cursor-pointer"
                          >
                            <Pencil className="w-3 h-3 text-[var(--co)]" />
                            <span>{t('Edit', 'ترمیم')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (editingId === rec.id) resetForm(recordType);
                              void deleteFinanceRecord(rec.id);
                            }}
                            aria-label={t('Delete finance record', 'مالیاتی ریکارڈ حذف کریں')}
                            className="inline-flex items-center justify-center h-7 px-2 rounded-lg bg-rose-500/15 text-rose-500 border-0 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

