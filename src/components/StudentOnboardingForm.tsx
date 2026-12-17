import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FileUp,
  GraduationCap,
  Landmark,
  Phone,
  ShieldCheck,
  Smartphone,
  Upload,
  User,
  Wallet,
} from 'lucide-react';
import { BOARDS, getGradesForBoard } from '../data/syllabusData';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { trBoard, trGrade } from '../lib/i18n';
import type { PaymentMethod, UserProfile } from '../types';

export const PAYMENT_METHOD_OPTIONS: Array<{
  id: PaymentMethod;
  label: string;
  urduLabel: string;
  hint: string;
  urduHint: string;
}> = [
  {
    id: 'JazzCash',
    label: 'JazzCash',
    urduLabel: 'جاز کیش (JazzCash)',
    hint: 'Mobile Wallet',
    urduHint: 'موبائل والٹ',
  },
  {
    id: 'Easypaisa',
    label: 'Easypaisa',
    urduLabel: 'ایزی پیسہ (Easypaisa)',
    hint: 'Mobile Wallet',
    urduHint: 'موبائل والٹ',
  },
  {
    id: 'Bank Account',
    label: 'Bank Account',
    urduLabel: 'بینک اکاؤنٹ (Bank Account)',
    hint: 'IBAN / Bank Transfer',
    urduHint: 'بینک ٹرانسفر',
  },
];

const SESSION_YEAR_PRESETS = ['2025-2026', '2026-2027', '2027-2028'];

interface GatewayConfigStatus {
  jazzCashMerchantConfigured: boolean;
  easypaisaMerchantConfigured: boolean;
}

export function isStudentFormComplete(profile: UserProfile | null): boolean {
  if (!profile || profile.role !== 'student') return true;
  const hasName = Boolean(profile.displayName?.trim());
  const hasGrade = Boolean(profile.grade?.trim());
  const hasSchool = Boolean(profile.schoolName?.trim());
  const hasStudentWhatsapp = Boolean(profile.studentWhatsapp?.trim());
  const hasGuardianName = Boolean(profile.parentName?.trim());
  const hasGuardianWhatsapp = Boolean(profile.guardianWhatsapp?.trim());
  const hasSession = Boolean(profile.sessionYear?.trim());
  const hasPayment =
    profile.paymentMethod === 'JazzCash' ||
    profile.paymentMethod === 'Easypaisa' ||
    profile.paymentMethod === 'Bank Account';

  return (
    hasName &&
    hasGrade &&
    hasSchool &&
    hasStudentWhatsapp &&
    hasGuardianName &&
    hasGuardianWhatsapp &&
    hasSession &&
    hasPayment
  );
}

interface StudentOnboardingFormProps {
  title?: string;
  subtitle?: string;
  submitLabel?: string;
  onComplete?: () => void;
  onCancel?: () => void;
}

export const StudentOnboardingForm: React.FC<StudentOnboardingFormProps> = ({
  title,
  subtitle,
  submitLabel,
  onComplete,
  onCancel,
}) => {
  const { user, profile, updateMyProfile } = useAuth();
  const {
    financeRecords,
    paymentConfig,
    uploadDepositSlipFile,
    submitStudentFeeCollection,
  } = useData();
  const { isUrdu, t } = useLanguage();

  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [board, setBoard] = useState(profile?.board || 'Federal Board');
  const [grade, setGrade] = useState(profile?.grade || 'Grade 10');
  const [schoolName, setSchoolName] = useState(profile?.schoolName || '');
  const [studentWhatsapp, setStudentWhatsapp] = useState(profile?.studentWhatsapp || '');
  const [guardianName, setGuardianName] = useState(profile?.parentName || '');
  const [guardianWhatsapp, setGuardianWhatsapp] = useState(profile?.guardianWhatsapp || '');
  const [sessionYear, setSessionYear] = useState(profile?.sessionYear || '2026-2027');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | ''>(
    profile?.paymentMethod || ''
  );
  const [paymentTiming, setPaymentTiming] = useState<'deposit_slip' | 'online_checkout'>('deposit_slip');
  const [feeAmount, setFeeAmount] = useState<string>(
    String(paymentConfig.defaultSessionFee || 2500)
  );
  const [paymentReference, setPaymentReference] = useState(profile?.paymentReference || '');
  const [slipUrl, setSlipUrl] = useState('');
  const [slipFileName, setSlipFileName] = useState('');
  const [uploadingSlip, setUploadingSlip] = useState(false);

  const [gatewayConfig, setGatewayConfig] = useState<GatewayConfigStatus>({
    jazzCashMerchantConfigured: false,
    easypaisaMerchantConfigured: false,
  });

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const existingFeeRecord = useMemo(() => {
    if (!user) return undefined;
    return financeRecords.find(
      (r) =>
        r.recordType === 'fee_collection' &&
        r.personId === user.uid &&
        r.sessionYear === sessionYear.trim()
    );
  }, [financeRecords, user, sessionYear]);

  useEffect(() => {
    let active = true;
    fetch('/api/payments/config')
      .then((r) => (r.ok ? r.json() : null))
      .then((json: GatewayConfigStatus | null) => {
        if (active && json) {
          setGatewayConfig({
            jazzCashMerchantConfigured: Boolean(json.jazzCashMerchantConfigured),
            easypaisaMerchantConfigured: Boolean(json.easypaisaMerchantConfigured),
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.displayName || '');
    setBoard(profile.board || 'Federal Board');
    setGrade(profile.grade || 'Grade 10');
    setSchoolName(profile.schoolName || '');
    setStudentWhatsapp(profile.studentWhatsapp || '');
    setGuardianName(profile.parentName || '');
    setGuardianWhatsapp(profile.guardianWhatsapp || '');
    setSessionYear(profile.sessionYear || '2026-2027');
    setPaymentMethod(profile.paymentMethod || '');
    setPaymentReference(profile.paymentReference || '');
  }, [profile]);

  useEffect(() => {
    if (existingFeeRecord) {
      setFeeAmount(String(existingFeeRecord.amount || paymentConfig.defaultSessionFee || 2500));
      if (existingFeeRecord.referenceNo && !paymentReference) {
        setPaymentReference(existingFeeRecord.referenceNo);
      }
      if (existingFeeRecord.slipUrl) {
        setSlipUrl(existingFeeRecord.slipUrl);
        setSlipFileName(existingFeeRecord.slipFileName || 'Deposit Slip');
      }
    } else if (paymentConfig.defaultSessionFee) {
      setFeeAmount(String(paymentConfig.defaultSessionFee));
    }
  }, [existingFeeRecord, paymentConfig.defaultSessionFee, paymentReference]);

  const availableGrades = useMemo(() => getGradesForBoard(board), [board]);

  const selectedOnlineConfigured =
    (paymentMethod === 'JazzCash' && gatewayConfig.jazzCashMerchantConfigured) ||
    (paymentMethod === 'Easypaisa' && gatewayConfig.easypaisaMerchantConfigured);

  const handleSlipUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setUploadingSlip(true);
    try {
      const uploaded = await uploadDepositSlipFile(file);
      setSlipUrl(uploaded.slipUrl);
      setSlipFileName(uploaded.slipFileName);
      setSuccessMsg(
        t(
          `✓ Deposit slip "${uploaded.slipFileName}" uploaded! Submit the form below to send it to Finance.`,
          `✓ ڈپازٹ سلپ "${uploaded.slipFileName}" اپ لوڈ ہو گئی! فنانس کو بھیجنے کے لیے فارم محفوظ کریں۔`
        )
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `${err.message} ${t('You can still enter your Transaction ID (TID) and save.', 'آپ پھر بھی ٹرانزیکشن ID درج کر کے فارم محفوظ کر سکتے ہیں۔')}`
          : t('Unable to upload deposit slip.', 'ڈپازٹ سلپ اپ لوڈ نہیں ہو سکی۔')
      );
    } finally {
      setUploadingSlip(false);
    }
  };

  const submitCheckoutForm = (checkoutUrl: string, formFields: Record<string, string>) => {
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = checkoutUrl;
    Object.entries(formFields).forEach(([k, v]) => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = k;
      input.value = v;
      form.appendChild(input);
    });
    document.body.appendChild(form);
    form.submit();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (
      !displayName.trim() ||
      !grade.trim() ||
      !schoolName.trim() ||
      !studentWhatsapp.trim() ||
      !guardianName.trim() ||
      !guardianWhatsapp.trim() ||
      !sessionYear.trim()
    ) {
      setErrorMsg(
        t(
          'Please complete all required student and guardian fields before continuing.',
          'آگے بڑھنے سے پہلے طالب علم اور سرپرست کے تمام مطلوبہ خانے پُر کریں۔'
        )
      );
      return;
    }

    if (!paymentMethod) {
      setErrorMsg(
        t(
          'Please select a Payment Method (JazzCash, Easypaisa, or Bank Account).',
          'براہ کرم ادائیگی کا طریقہ منتخب کریں (JazzCash، Easypaisa یا Bank Account)۔'
        )
      );
      return;
    }

    const numericFee = Math.max(0, Math.min(500000, Number(feeAmount) || 0));

    setSaving(true);
    try {
      let resolvedRef = paymentReference.trim();
      let checkoutPayload: {
        checkoutUrl: string;
        formFields: Record<string, string>;
        txnRefNo: string;
      } | null = null;

      if (
        paymentTiming === 'online_checkout' &&
        (paymentMethod === 'JazzCash' || paymentMethod === 'Easypaisa') &&
        user
      ) {
        const idToken = await user.getIdToken();
        const resp = await fetch('/api/payments/initiate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            provider: paymentMethod,
            amountPkr: numericFee > 0 ? numericFee : paymentConfig.defaultSessionFee || 2500,
            studentName: displayName.trim(),
            sessionYear: sessionYear.trim(),
            grade,
          }),
        });
        const initJson = (await resp.json()) as {
          ok?: boolean;
          configured?: boolean;
          checkoutUrl?: string;
          formFields?: Record<string, string>;
          txnRefNo?: string;
          message?: string;
          error?: string;
        };

        if (initJson.ok && initJson.configured && initJson.checkoutUrl && initJson.formFields) {
          resolvedRef = initJson.txnRefNo || resolvedRef;
          checkoutPayload = {
            checkoutUrl: initJson.checkoutUrl,
            formFields: initJson.formFields,
            txnRefNo: initJson.txnRefNo || '',
          };
        } else {
          // Merchant keys not yet configured on server: record as deposit_slip pending and inform student cleanly
          setErrorMsg(
            initJson.message ||
              initJson.error ||
              t(
                'Online checkout is not activated yet. Please send fee to our account below and enter your TID / Deposit Slip.',
                'آن لائن چیک آؤٹ ابھی فعال نہیں ہے۔ براہ کرم نیچے دیے گئے اکاؤنٹ پر فیس بھیج کر TID یا ڈپازٹ سلپ درج کریں۔'
              )
          );
          setPaymentTiming('deposit_slip');
          setSaving(false);
          return;
        }
      }

      await updateMyProfile({
        displayName: displayName.trim(),
        board,
        grade,
        parentEmail: profile?.parentEmail || '',
        notifyParent: Boolean(profile?.notifyParent),
        schoolName: schoolName.trim(),
        studentWhatsapp: studentWhatsapp.trim(),
        parentName: guardianName.trim(),
        guardianWhatsapp: guardianWhatsapp.trim(),
        sessionYear: sessionYear.trim(),
        paymentMethod,
        paymentReference: resolvedRef,
        studentFormCompleted: true,
      });

      // Automatically sync student fee record to Admin -> Manage Finance
      await submitStudentFeeCollection({
        studentName: displayName.trim(),
        grade,
        sessionYear: sessionYear.trim(),
        amount: numericFee,
        paymentMethod,
        paymentTiming,
        referenceNo: resolvedRef || undefined,
        slipUrl: slipUrl || undefined,
        slipFileName: slipFileName || undefined,
        notes: `School: ${schoolName.trim()} · Student WA: ${studentWhatsapp.trim()} · Guardian: ${guardianName.trim()} (${guardianWhatsapp.trim()})`.slice(
          0,
          500
        ),
      });

      if (checkoutPayload) {
        setSuccessMsg(
          t(
            `Redirecting to ${paymentMethod} secure payment gateway (Ref: ${checkoutPayload.txnRefNo})...`,
            `${paymentMethod} ادائیگی گیٹ وے پر منتقل کیا جا رہا ہے (Ref: ${checkoutPayload.txnRefNo})...`
          )
        );
        submitCheckoutForm(checkoutPayload.checkoutUrl, checkoutPayload.formFields);
        return;
      }

      setSuccessMsg(
        t(
          '✓ Student registration and fee record synced to Finance!',
          '✓ طالب علم کی رجسٹریشن اور فیس کا ریکارڈ فنانس میں محفوظ ہو گیا!'
        )
      );
      onComplete?.();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : t('Unable to save student form. Please try again.', 'اسٹوڈنٹ فارم محفوظ نہیں ہو سکا۔ دوبارہ کوشش کریں۔')
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bb-panel a max-w-[820px] mx-auto space-y-6 text-start">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[var(--ln)]">
        <div className="flex items-start gap-3">
          <div
            className="w-12 h-12 rounded-2xl grid place-items-center shrink-0"
            style={{ background: 'rgba(255, 106, 61, 0.16)' }}
          >
            <GraduationCap className="w-6 h-6 text-[var(--co)]" />
          </div>
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
              {t('Student Registration & Payment Details', 'اسٹوڈنٹ رجسٹریشن اور ادائیگی کی تفصیلات')}
            </div>
            <h2 className="text-2xl font-extrabold m-0 mt-0.5">
              {title ||
                t(
                  'Complete Your Student Form Before Starting Tests',
                  'ٹیسٹ شروع کرنے سے پہلے اپنا اسٹوڈنٹ فارم مکمل کریں'
                )}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--mut)] m-0 mt-1">
              {subtitle ||
                t(
                  'Fill in your academic details, WhatsApp contacts, session year, and fee payment details. Fee entries automatically sync with Admin Finance.',
                  'اپنی تعلیمی تفصیلات، واٹس ایپ نمبرز، سیشن سال اور فیس کی تفصیل درج کریں۔ آپ کی فیس خودکار طور پر ایڈمن فنانس میں شامل ہو جاتی ہے۔'
                )}
            </p>
          </div>
        </div>
        {existingFeeRecord && (
          <span
            className={`px-3 py-1 rounded-full text-xs font-extrabold ${
              existingFeeRecord.status === 'paid'
                ? 'bg-emerald-500/15 text-emerald-500'
                : 'bg-amber-500/15 text-amber-500'
            }`}
          >
            {existingFeeRecord.status === 'paid'
              ? t('Fee Verified & Paid ✓', 'فیس تصدیق شدہ ✓')
              : t('Fee Synced · Pending Verification', 'فیس درج ہے · تصدیق زیر التوا')}
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Student Info */}
        <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-4">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--co)] flex items-center gap-1.5">
            <User className="w-4 h-4" />
            <span>{t('1. Student Academic Details', '1۔ طالب علم کی تعلیمی تفصیلات')}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1.5">
                {t('Name', 'نام')} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={t('Enter student full name', 'طالب علم کا پورا نام درج کریں')}
                className="bb-input text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">
                {t('School / College Name', 'اسکول / کالج کا نام')} <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-[var(--mut)] absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  maxLength={150}
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder={t('e.g. Beaconhouse / Govt. High School', 'مثلاً گورنمنٹ ہائی اسکول')}
                  className="bb-input text-sm ps-9"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1.5">
                {t('Exam Board', 'تعلیمی بورڈ')}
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
                className="bb-input text-sm"
              >
                {BOARDS.map((b) => (
                  <option key={b.name} value={b.name}>
                    {trBoard(b.name, isUrdu)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">
                {t('Class', 'جماعت / کلاس')} <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="bb-input text-sm"
              >
                {availableGrades.map((g) => (
                  <option key={g} value={g}>
                    {trGrade(g, isUrdu)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">
                {t('Session Year', 'سیشن سال')} <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-[var(--mut)] absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  maxLength={30}
                  dir="ltr"
                  value={sessionYear}
                  onChange={(e) => setSessionYear(e.target.value)}
                  placeholder="2026-2027"
                  className="bb-input text-sm ps-9"
                />
              </div>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {SESSION_YEAR_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setSessionYear(preset)}
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      sessionYear === preset
                        ? 'border-[var(--co)] bg-[var(--co)]/15 text-[var(--co)]'
                        : 'border-[var(--ln)] bg-[var(--surface)] text-[var(--mut)]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5">
              {t("Student's WhatsApp No", 'طالب علم کا واٹس ایپ نمبر')}{' '}
              <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[var(--mut)] absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                required
                dir="ltr"
                maxLength={30}
                value={studentWhatsapp}
                onChange={(e) => setStudentWhatsapp(e.target.value)}
                placeholder="+92 300 1234567"
                className="bb-input text-sm ps-9"
              />
            </div>
          </div>
        </div>

        {/* Guardian Info */}
        <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-4">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--te)] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>{t('2. Guardian Information', '2۔ سرپرست / والدین کی معلومات')}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1.5">
                {t("Guardian's Name", 'سرپرست کا نام')} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={guardianName}
                onChange={(e) => setGuardianName(e.target.value)}
                placeholder={t('e.g. Mr. Tariq Mahmood', 'مثلاً جناب طارق محمود')}
                className="bb-input text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">
                {t("Guardian's WhatsApp No", 'سرپرست کا واٹس ایپ نمبر')}{' '}
                <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[var(--mut)] absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  dir="ltr"
                  maxLength={30}
                  value={guardianWhatsapp}
                  onChange={(e) => setGuardianWhatsapp(e.target.value)}
                  placeholder="+92 300 7654321"
                  className="bb-input text-sm ps-9"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Payment Method & Auto-Sync Fee Submission */}
        <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--sk)] flex items-center gap-1.5">
              <CreditCard className="w-4 h-4" />
              <span>
                {t('3. Payment Method & Fee Submission', '3۔ ادائیگی کا طریقہ اور فیس جمع کروانا')}{' '}
                <span className="text-rose-500">*</span>
              </span>
            </div>
            <span className="text-xs font-extrabold text-[var(--ink)] tabular-nums">
              {t('Session Fee:', 'سیشن فیس:')} PKR{' '}
              {Number(feeAmount || paymentConfig.defaultSessionFee || 2500).toLocaleString('en-US')}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {PAYMENT_METHOD_OPTIONS.map((opt) => {
              const selected = paymentMethod === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setPaymentMethod(opt.id);
                    if (opt.id === 'Bank Account') {
                      setPaymentTiming('deposit_slip');
                    }
                  }}
                  className={`p-3.5 rounded-2xl border text-start cursor-pointer transition-all flex items-center gap-3 ${
                    selected
                      ? 'border-[var(--co)] bg-[var(--co)]/12 shadow-sm ring-2 ring-[var(--co)]/30'
                      : 'border-[var(--ln)] bg-[var(--surface)] hover:border-[var(--co)]/50'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl grid place-items-center shrink-0 ${
                      selected
                        ? 'bg-[var(--co)] text-white'
                        : 'bg-[var(--surface-soft)] text-[var(--mut)]'
                    }`}
                  >
                    {opt.id === 'JazzCash' ? (
                      <Smartphone className="w-5 h-5" />
                    ) : opt.id === 'Easypaisa' ? (
                      <Wallet className="w-5 h-5" />
                    ) : (
                      <Landmark className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-extrabold text-[var(--ink)]">
                      {isUrdu ? opt.urduLabel : opt.label}
                    </div>
                    <div className="text-[11px] text-[var(--mut)]">
                      {isUrdu ? opt.urduHint : opt.hint}
                    </div>
                  </div>
                  {selected && <CheckCircle2 className="w-4 h-4 text-[var(--co)] shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Payment Timing Switch: Pay Online Now vs Send Deposit Slip */}
          {paymentMethod && (
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaymentTiming('deposit_slip')}
                  className={`p-3 rounded-xl border text-start cursor-pointer transition-all ${
                    paymentTiming === 'deposit_slip'
                      ? 'border-[var(--te)] bg-[var(--te)]/12'
                      : 'border-[var(--ln)] bg-[var(--surface)]'
                  }`}
                >
                  <div className="text-xs font-extrabold text-[var(--ink)] flex items-center gap-1.5">
                    <FileUp className="w-3.5 h-3.5 text-[var(--te)]" />
                    <span>
                      {t(
                        'Pay via Wallet / Send Deposit Slip',
                        'والٹ سے بھیجیں / ڈپازٹ سلپ اپ لوڈ کریں'
                      )}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--mut)] mt-0.5">
                    {t(
                      'Send fee from your JazzCash, Easypaisa or Bank app now or later, and attach TID or deposit slip.',
                      'اپنی JazzCash، Easypaisa یا بینک ایپ سے فیس بھیج کر TID یا رسید کی تصویر منسلک کریں۔'
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  disabled={paymentMethod === 'Bank Account'}
                  onClick={() => setPaymentTiming('online_checkout')}
                  className={`p-3 rounded-xl border text-start cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                    paymentTiming === 'online_checkout'
                      ? 'border-[var(--co)] bg-[var(--co)]/12'
                      : 'border-[var(--ln)] bg-[var(--surface)]'
                  }`}
                >
                  <div className="text-xs font-extrabold text-[var(--ink)] flex items-center gap-1.5">
                    <ExternalLink className="w-3.5 h-3.5 text-[var(--co)]" />
                    <span>
                      {t(
                        'Pay Online Now (Direct Checkout)',
                        'ابھی آن لائن ادائیگی کریں (ڈائریکٹ چیک آؤٹ)'
                      )}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--mut)] mt-0.5">
                    {paymentMethod === 'Bank Account'
                      ? t('Available for JazzCash & Easypaisa only', 'صرف JazzCash اور Easypaisa کے لیے دستیاب')
                      : selectedOnlineConfigured
                        ? t(
                            `${paymentMethod} Merchant Gateway Ready ✓`,
                            `${paymentMethod} مرچنٹ گیٹ وے تیار ہے ✓`
                          )
                        : t(
                            'Requires Merchant API credentials in server settings',
                            'سرور سیٹنگز میں مرچنٹ API کی ضرورت ہے'
                          )}
                  </div>
                </button>
              </div>

              {/* Academy Account Info Box for Wallet / Bank Transfers */}
              <div className="p-3 rounded-xl border border-[var(--ln)] bg-[var(--surface)] text-xs space-y-1">
                <div className="font-extrabold text-[var(--ink)]">
                  {t(
                    `Where to Send Fee (${paymentMethod}):`,
                    `فیس بھیجنے کی تفصیل (${paymentMethod}):`
                  )}
                </div>
                {paymentMethod === 'JazzCash' && (
                  <p className="text-[var(--mut)] m-0" dir="ltr">
                    JazzCash Account:{' '}
                    <strong className="text-[var(--ink)]">
                      {paymentConfig.jazzCashNumber || t('Contact Admin for JazzCash Number', 'ایڈمن سے JazzCash نمبر حاصل کریں')}
                    </strong>{' '}
                    {paymentConfig.jazzCashTitle ? `(${paymentConfig.jazzCashTitle})` : ''}
                  </p>
                )}
                {paymentMethod === 'Easypaisa' && (
                  <p className="text-[var(--mut)] m-0" dir="ltr">
                    Easypaisa Account:{' '}
                    <strong className="text-[var(--ink)]">
                      {paymentConfig.easypaisaNumber || t('Contact Admin for Easypaisa Number', 'ایڈمن سے Easypaisa نمبر حاصل کریں')}
                    </strong>{' '}
                    {paymentConfig.easypaisaTitle ? `(${paymentConfig.easypaisaTitle})` : ''}
                  </p>
                )}
                {paymentMethod === 'Bank Account' && (
                  <p className="text-[var(--mut)] m-0" dir="ltr">
                    {paymentConfig.bankIban || paymentConfig.bankName ? (
                      <>
                        {paymentConfig.bankName ? `${paymentConfig.bankName} · ` : ''}
                        <strong className="text-[var(--ink)]">{paymentConfig.bankIban}</strong>
                        {paymentConfig.bankAccountTitle ? ` (${paymentConfig.bankAccountTitle})` : ''}
                      </>
                    ) : (
                      t('Contact Admin for Bank Account / IBAN details.', 'ایڈمن سے بینک اکاؤنٹ / IBAN تفصیلات حاصل کریں۔')
                    )}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1.5">
                    {t('Fee Amount (PKR)', 'فیس کی رقم (PKR)')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={500000}
                    step="any"
                    dir="ltr"
                    value={feeAmount}
                    onChange={(e) => setFeeAmount(e.target.value)}
                    className="bb-input text-sm font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1.5">
                    {t(
                      'Transaction ID / Reference (Optional if paying later)',
                      'ٹرانزیکشن ID / ریفرنس (بعد میں ادائیگی کی صورت میں اختیاری)'
                    )}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    maxLength={100}
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    placeholder={
                      paymentMethod === 'Bank Account'
                        ? t('e.g. IBAN / Reference ID', 'مثلاً بینک ریفرنس نمبر')
                        : t('e.g. TID # or 03XX-XXXXXXX', 'مثلاً ٹرانزیکشن ID یا موبائل نمبر')
                    }
                    className="bb-input text-sm"
                  />
                </div>
              </div>

              {/* Deposit Slip Upload */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border border-dashed border-[var(--ln)] bg-[var(--surface)]">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[var(--ink)]">
                    {t('Upload Deposit Slip / Screenshot (Optional)', 'ڈپازٹ سلپ / اسکرین شاٹ اپ لوڈ کریں (اختیاری)')}
                  </div>
                  <div className="text-[11px] text-[var(--mut)] truncate">
                    {slipFileName
                      ? t(`Attached: ${slipFileName}`, `منسلک فائل: ${slipFileName}`)
                      : t('JPG, PNG, WebP or PDF up to 5 MB', 'JPG، PNG، WebP یا PDF (زیادہ سے زیادہ 5 MB)')}
                  </div>
                </div>
                <label className="bb-btn gh sm cursor-pointer shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {uploadingSlip
                      ? t('Uploading...', 'اپ لوڈ ہو رہا ہے...')
                      : slipFileName
                        ? t('Replace Slip', 'سلپ تبدیل کریں')
                        : t('Choose Slip', 'سلپ منتخب کریں')}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={handleSlipUpload}
                    disabled={uploadingSlip}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl border border-rose-500/40 bg-rose-500/10 text-xs sm:text-sm font-bold text-rose-500">
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs sm:text-sm font-bold text-emerald-500">
            {successMsg}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          {onCancel && (
            <button type="button" onClick={onCancel} className="bb-btn gh sm">
              {t('Cancel', 'منسوخ کریں')}
            </button>
          )}
          <button type="submit" disabled={saving || uploadingSlip} className="bb-btn">
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {saving
                ? t('Saving Form...', 'فارم محفوظ ہو رہا ہے...')
                : paymentTiming === 'online_checkout' && selectedOnlineConfigured
                  ? t(`Pay PKR ${feeAmount || 2500} via ${paymentMethod} →`, `${paymentMethod} سے ابھی ادائیگی کریں ←`)
                  : submitLabel || t('Save & Continue to Test →', 'محفوظ کریں اور ٹیسٹ شروع کریں ←')}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};

