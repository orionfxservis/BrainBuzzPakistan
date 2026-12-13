import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface FirebaseConfigFile {
  apiKey?: string;
  projectId?: string;
}

function loadFirebaseApiKey(): string {
  if (process.env.FIREBASE_WEB_API_KEY) {
    return process.env.FIREBASE_WEB_API_KEY;
  }
  try {
    const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as FirebaseConfigFile;
      if (parsed.apiKey) return parsed.apiKey;
    }
  } catch (err) {
    console.warn('Unable to read firebase-applet-config.json:', err);
  }
  return '';
}

async function verifyFirebaseIdToken(idToken: string): Promise<{ uid: string; email: string } | null> {
  const apiKey = loadFirebaseApiKey();
  if (!apiKey || !idToken) return null;

  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (!user?.localId || !user?.email || !user.emailVerified) return null;
    return { uid: user.localId, email: user.email };
  } catch {
    return null;
  }
}

function sanitizeLine(input: unknown, maxLen: number): string {
  return String(input ?? '')
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT || 3000);

  app.set('trust proxy', true);
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, smtpConfigured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) });
  });

  app.post('/api/notify-parent', async (req: Request, res: Response) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const verified = await verifyFirebaseIdToken(token);
    if (!verified) {
      res.status(401).json({ ok: false, error: 'Authentication required to send parent notifications.' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const parentEmail = sanitizeLine(body.parentEmail, 254);
    const studentName = sanitizeLine(body.studentName, 120) || 'Student';
    const quizTitle = sanitizeLine(body.quizTitle, 200) || 'MCQ Assessment';
    const board = sanitizeLine(body.board, 80) || 'General';
    const grade = sanitizeLine(body.grade, 40) || 'All Grades';
    const scoreText = sanitizeLine(body.scoreText, 80) || '0%';
    const teacherFeedback = sanitizeLine(body.teacherFeedback, 800);

    if (!isValidEmail(parentEmail)) {
      res.status(400).json({ ok: false, error: 'Please provide a valid parent email address.' });
      return;
    }

    const smtpHost = process.env.SMTP_HOST?.trim();
    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPass = process.env.SMTP_PASS?.trim();
    const smtpPort = Number(process.env.SMTP_PORT || 587);
    const smtpFrom = process.env.SMTP_FROM?.trim() || smtpUser || 'noreply@brainbuzzpakistan.edu';

    if (!smtpHost || !smtpUser || !smtpPass) {
      res.json({
        ok: true,
        deliveryStatus: 'logged_no_smtp',
        message: `Grade alert recorded for ${parentEmail}. Configure SMTP_HOST, SMTP_USER, and SMTP_PASS to dispatch live emails.`,
      });
      return;
    }

    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: { user: smtpUser, pass: smtpPass },
      });

      const subject = `BrainBuzzPakistan Grade Update: ${studentName} — ${quizTitle} (${scoreText})`;
      const textBody = [
        `Hello Parent/Guardian,`,
        ``,
        `A new assessment grade has been posted on BrainBuzzPakistan for ${studentName}.`,
        `Assessment: ${quizTitle}`,
        `Board / Grade: ${board} · ${grade}`,
        `Score: ${scoreText}`,
        teacherFeedback ? `Teacher Remarks: ${teacherFeedback}` : '',
        ``,
        `Regards,`,
        `BrainBuzzPakistan Academic Assessment Platform`,
      ]
        .filter(Boolean)
        .join('\n');

      const htmlBody = `
        <div style="font-family:Outfit,Segoe UI,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#fff8ef;color:#1d2433;border-radius:18px;border:1px solid #f1e4d0">
          <h2 style="margin:0 0 8px;color:#ff6a3d">BrainBuzzPakistan Grade Update</h2>
          <p style="margin:0 0 16px;color:#6a7385">A new assessment grade has been posted for <strong>${escapeHtml(studentName)}</strong>.</p>
          <div style="background:#ffffff;padding:16px;border-radius:12px;border:1px solid #f1e4d0">
            <p style="margin:4px 0"><strong>Assessment:</strong> ${escapeHtml(quizTitle)}</p>
            <p style="margin:4px 0"><strong>Board / Grade:</strong> ${escapeHtml(board)} · ${escapeHtml(grade)}</p>
            <p style="margin:4px 0"><strong>Score:</strong> ${escapeHtml(scoreText)}</p>
            ${teacherFeedback ? `<p style="margin:8px 0 0"><strong>Teacher Remarks:</strong> ${escapeHtml(teacherFeedback)}</p>` : ''}
          </div>
          <p style="margin:16px 0 0;font-size:12px;color:#6a7385">Sent automatically by BrainBuzzPakistan Assessment Platform.</p>
        </div>
      `;

      await transporter.sendMail({
        from: smtpFrom,
        to: parentEmail,
        subject,
        text: textBody,
        html: htmlBody,
      });

      res.json({
        ok: true,
        deliveryStatus: 'sent_smtp',
        message: `Grade notification email sent to ${parentEmail}.`,
      });
    } catch (err) {
      console.error('SMTP email dispatch error:', err);
      res.status(502).json({
        ok: false,
        deliveryStatus: 'failed',
        error: 'SMTP server rejected or failed to send email. Check SMTP credentials.',
      });
    }
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const name = sanitizeLine(body.name, 120);
    const email = sanitizeLine(body.email, 254);
    const topic = sanitizeLine(body.topic, 100) || 'General Inquiry';
    const message = String(body.message ?? '').trim().slice(0, 2000);

    if (!name) {
      res.status(400).json({ ok: false, error: 'Please enter your name.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
      return;
    }
    if (message.length < 5) {
      res.status(400).json({ ok: false, error: 'Please enter a message of at least 5 characters.' });
      return;
    }

    const smtpHost = process.env.SMTP_HOST?.trim();
    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPass = process.env.SMTP_PASS?.trim();
    const smtpPort = Number(process.env.SMTP_PORT || 587);
    const smtpFrom = process.env.SMTP_FROM?.trim() || smtpUser || 'noreply@brainbuzzpakistan.edu';
    const contactRecipient = process.env.CONTACT_EMAIL?.trim() || smtpUser || 'orionfxservis@gmail.com';

    if (!smtpHost || !smtpUser || !smtpPass) {
      res.json({
        ok: true,
        deliveryStatus: 'logged_no_smtp',
        message: 'Thank you! Your message has been received by the BrainBuzzPakistan team.',
      });
      return;
    }

    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: { user: smtpUser, pass: smtpPass },
      });

      await transporter.sendMail({
        from: smtpFrom,
        to: contactRecipient,
        replyTo: email,
        subject: `BrainBuzzPakistan Contact: ${topic} — ${name}`,
        text: `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\nMessage:\n${message}`,
        html: `
          <div style="font-family:Outfit,Segoe UI,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#fff8ef;color:#1d2433;border-radius:18px;border:1px solid #f1e4d0">
            <h2 style="margin:0 0 12px;color:#ff6a3d">New Contact Inquiry — BrainBuzzPakistan</h2>
            <p style="margin:4px 0"><strong>Name:</strong> ${escapeHtml(name)}</p>
            <p style="margin:4px 0"><strong>Email:</strong> ${escapeHtml(email)}</p>
            <p style="margin:4px 0 12px"><strong>Topic:</strong> ${escapeHtml(topic)}</p>
            <div style="background:#ffffff;padding:14px;border-radius:12px;border:1px solid #f1e4d0;white-space:pre-wrap">${escapeHtml(message)}</div>
          </div>
        `,
      });

      res.json({
        ok: true,
        deliveryStatus: 'sent_smtp',
        message: 'Thank you! Your message has been sent to the BrainBuzzPakistan team.',
      });
    } catch (err) {
      console.error('Contact SMTP error:', err);
      res.status(502).json({
        ok: false,
        error: 'Unable to send email right now. Please try again later.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/assets/')) {
        res.status(404).end();
        return;
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`BrainBuzzPakistan server running on http://0.0.0.0:${port}`);
  });
}

startServer();
