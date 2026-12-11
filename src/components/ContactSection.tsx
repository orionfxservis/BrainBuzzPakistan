import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Mail, MessageSquare, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';

export const ContactSection: React.FC = () => {
  const { profile } = useAuth();
  const { submitContactMessage } = useData();
  const { t } = useLanguage();
  const [name, setName] = useState(profile?.displayName || '');
  const [email, setEmail] = useState(profile?.email || '');
  const [topic, setTopic] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (profile) {
      setName((prev) => prev || profile.displayName);
      setEmail((prev) => prev || profile.email);
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');

    if (!name.trim() || !email.trim() || message.trim().length < 5) {
      setErrorMsg(
        t(
          'Please enter your name, a valid email, and a message (at least 5 characters).',
          'براہ کرم اپنا نام، درست ای میل اور کم از کم 5 حروف کا پیغام درج کریں۔'
        )
      );
      return;
    }

    setSubmitting(true);
    try {
      // Primary cloud persistence in Firestore so contact submissions work everywhere (including GitHub Pages)
      await submitContactMessage({
        name: name.trim(),
        email: email.trim(),
        topic,
        message: message.trim(),
      });

      // Best-effort optional email notification via Express backend if running
      try {
        const resp = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            topic,
            message: message.trim(),
          }),
        });
        const contentType = resp.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const json = (await resp.json()) as { ok?: boolean; message?: string };
          if (json.ok && json.message) {
            setStatusMsg(json.message);
            setMessage('');
            return;
          }
        }
      } catch {
        // Static hosting (GitHub Pages) uses Firestore inbox directly
      }

      setStatusMsg(
        t(
          'Thank you! Your message has been received by the BrainBuzzPakistan support team.',
          'شکریہ! آپ کا پیغام BrainBuzzPakistan سپورٹ ٹیم کو موصول ہو گیا ہے۔'
        )
      );
      setMessage('');
    } catch {
      setErrorMsg(
        t(
          'Unable to send right now. You can also email us at orionfxservis@gmail.com.',
          'اس وقت پیغام بھیجنے میں دشواری ہے، آپ orionfxservis@gmail.com پر ای میل بھی کر سکتے ہیں۔'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="bb-contact-section" className="w-full px-4 sm:px-6 lg:px-10 pt-10">
      <div className="bb-panel a grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-start">
        <div className="lg:col-span-5 space-y-5">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
              {t('Student Support & Feedback', 'طلباء کی رہنمائی اور فیڈبیک')}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1 mb-2">
              {t('Contact Us', 'ہم سے رابطہ کریں')}
            </h2>
            <p className="text-sm text-[var(--mut)] leading-relaxed m-0">
              {t(
                'Have a question about MCQs, want to report an answer correction, request a board past paper, or ask about Teacher access? Send us a message anytime.',
                'MCQs، جوابات کی درستگی، بورڈ کے پرانے پرچوں یا ٹیچر اکاؤنٹ کے بارے میں کوئی سوال ہو تو ہمیں پیغام بھیجیں۔'
              )}
            </p>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex items-start gap-3">
              <div
                className="w-9 h-9 rounded-xl grid place-items-center shrink-0 text-[var(--co)]"
                style={{ backgroundColor: 'rgba(255, 106, 61, 0.15)' }}
              >
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[var(--mut)]">
                  {t('Support Email', 'سپورٹ ای میل')}
                </div>
                <div dir="ltr" className="text-sm font-extrabold break-all">
                  orionfxservis@gmail.com
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex items-start gap-3">
              <div
                className="w-9 h-9 rounded-xl grid place-items-center shrink-0 text-[var(--te)]"
                style={{ backgroundColor: 'rgba(15, 181, 168, 0.15)' }}
              >
                <MessageSquare className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[var(--mut)]">
                  {t('Academic & Content Desk', 'تعلیمی و نصابی ڈیسک')}
                </div>
                <div className="text-sm font-semibold">
                  {t(
                    'Sindh, Federal, Punjab, O/A Level, AKU-EB, CSS & NCCIA',
                    'سندھ، فیڈرل، پنجاب، او/اے لیول، آغا خان، CSS اور NCCIA'
                  )}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex items-start gap-3">
              <div
                className="w-9 h-9 rounded-xl grid place-items-center shrink-0 text-[var(--sk)]"
                style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)' }}
              >
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[var(--mut)]">
                  {t('Response Time', 'جواب کا وقت')}
                </div>
                <div className="text-sm font-semibold">
                  {t('Typically within 24–48 hours', 'عموماً 24 سے 48 گھنٹوں میں')}
                </div>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="contact-name" className="block text-xs font-bold mb-1.5">
                {t('Full Name', 'پورا نام')}
              </label>
              <input
                id="contact-name"
                type="text"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('Your full name', 'اپنا پورا نام لکھیں')}
                className="bb-input text-sm"
              />
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-xs font-bold mb-1.5">
                {t('Email Address', 'ای میل ایڈریس')}
              </label>
              <input
                id="contact-email"
                type="email"
                dir="ltr"
                required
                maxLength={254}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="bb-input text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-topic" className="block text-xs font-bold mb-1.5">
              {t('Subject / Inquiry Type', 'موضوع')}
            </label>
            <select
              id="contact-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="bb-input text-sm"
            >
              <option value="General Inquiry">{t('General Inquiry', 'عمومی معلومات')}</option>
              <option value="MCQ Correction / Explanation">
                {t('MCQ Correction / Explanation', 'MCQ کی درستگی یا وضاحت')}
              </option>
              <option value="Past Paper Request">
                {t('Past Paper / Study Resource Request', 'پرانے پرچے یا اسٹڈی نوٹس کی درخواست')}
              </option>
              <option value="Teacher Account / Standard Access">
                {t('Teacher Account / Standard Access', 'ٹیچر اکاؤنٹ یا رسائی')}
              </option>
              <option value="Technical Support">{t('Technical Support', 'تکنیکی مدد')}</option>
            </select>
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-xs font-bold mb-1.5">
              {t('Message', 'پیغام')}
            </label>
            <textarea
              id="contact-message"
              rows={4}
              required
              maxLength={2000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t(
                'Write your question, feedback, or request here...',
                'اپنا سوال، تجویز یا پیغام یہاں لکھیں...'
              )}
              className="bb-input text-sm"
            />
          </div>

          {errorMsg && <p className="text-xs font-bold text-rose-500 m-0">{errorMsg}</p>}
          {statusMsg && (
            <div className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs sm:text-sm font-bold text-emerald-500 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          <button type="submit" disabled={submitting} className="bb-btn sm">
            <Send className="w-4 h-4" />
            <span>
              {submitting ? t('Sending Message...', 'بھیجا جا رہا ہے...') : t('Send Message', 'پیغام بھیجیں')}
            </span>
          </button>
        </form>
      </div>
    </section>
  );
};
