import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Mail, MessageSquare, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const ContactSection: React.FC = () => {
  const { profile } = useAuth();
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
      setErrorMsg('Please enter your name, a valid email, and a message (at least 5 characters).');
      return;
    }

    setSubmitting(true);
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
      if (!contentType.includes('application/json')) {
        setStatusMsg(
          'Static hosting detected: please send your message directly to orionfxservis@gmail.com.'
        );
        return;
      }
      const json = (await resp.json()) as { ok?: boolean; message?: string; error?: string };
      if (!resp.ok || !json.ok) {
        setErrorMsg(json.error || 'Unable to send your message right now. Please try again.');
        return;
      }
      setStatusMsg(json.message || 'Thank you! Your message has been sent to BrainBuzzPakistan.');
      setMessage('');
    } catch {
      setErrorMsg('Unable to reach server. You can email us directly at orionfxservis@gmail.com.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="bb-contact-section" className="w-full px-4 sm:px-6 lg:px-10 pt-10">
      <div className="bb-panel a grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Info Column */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
              Get in Touch
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1 mb-2">Contact Us</h2>
            <p className="text-sm text-[var(--mut)] leading-relaxed m-0">
              Have a question about MCQs, want to report an answer correction, request a board past paper, or ask
              about Teacher access? Send us a message anytime.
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
                <div className="text-xs font-bold text-[var(--mut)]">Support Email</div>
                <div className="text-sm font-extrabold break-all">orionfxservis@gmail.com</div>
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
                <div className="text-xs font-bold text-[var(--mut)]">Academic &amp; Content Desk</div>
                <div className="text-sm font-semibold">
                  Sindh, Federal, Punjab, O/A Level, AKU-EB, CSS &amp; NCCIA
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
                <div className="text-xs font-bold text-[var(--mut)]">Response Time</div>
                <div className="text-sm font-semibold">Typically within 24–48 hours</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Column */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="contact-name" className="block text-xs font-bold mb-1.5">
                Full Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="bb-input text-sm"
              />
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-xs font-bold mb-1.5">
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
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
              Subject / Inquiry Type
            </label>
            <select
              id="contact-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="bb-input text-sm"
            >
              <option value="General Inquiry">General Inquiry</option>
              <option value="MCQ Correction / Explanation">MCQ Correction / Explanation</option>
              <option value="Past Paper Request">Past Paper / Syllabus Request</option>
              <option value="Teacher Account / Standard Access">Teacher Account / Standard Access</option>
              <option value="Technical Support">Technical Support</option>
            </select>
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-xs font-bold mb-1.5">
              Message
            </label>
            <textarea
              id="contact-message"
              rows={4}
              required
              maxLength={2000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your question, feedback, or request here..."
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
            <span>{submitting ? 'Sending Message...' : 'Send Message'}</span>
          </button>
        </form>
      </div>
    </section>
  );
};
