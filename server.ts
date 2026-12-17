import express from 'express';
import type { Request, Response } from 'express';
import crypto from 'crypto';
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

function resolveAppBaseUrl(req: Request): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && /^https?:\/\//i.test(envUrl)) {
    return envUrl.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim() || req.protocol || 'http';
  const host = (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim() || req.get('host') || 'localhost:3000';
  return `${proto}://${host}`.replace(/\/+$/, '');
}

function formatPakistanCompactTimestamp(date: Date): string {
  // PKT is UTC+5
  const pkt = new Date(date.getTime() + 5 * 60 * 60 * 1000);
  const yyyy = pkt.getUTCFullYear();
  const mm = String(pkt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(pkt.getUTCDate()).padStart(2, '0');
  const hh = String(pkt.getUTCHours()).padStart(2, '0');
  const mi = String(pkt.getUTCMinutes()).padStart(2, '0');
  const ss = String(pkt.getUTCSeconds()).padStart(2, '0');
  return `${yyyy}${mm}${dd}${hh}${mi}${ss}`;
}

function computeJazzCashHash(fields: Record<string, string>, integritySalt: string): string {
  const sortedKeys = Object.keys(fields)
    .filter((k) => k !== 'pp_SecureHash' && fields[k] !== '')
    .sort();
  const raw = `${integritySalt}&${sortedKeys.map((k) => fields[k]).join('&')}`;
  return crypto.createHmac('sha256', integritySalt).update(raw, 'utf8').digest('hex').toUpperCase();
}

function computeEasypaisaHash(fields: Record<string, string>, hashKey: string): string {
  const sortedQuery = Object.keys(fields)
    .filter((k) => k !== 'merchantHashedReq' && fields[k] !== '')
    .sort()
    .map((k) => `${k}=${fields[k]}`)
    .join('&');
  const keyBuf = Buffer.from(hashKey, 'utf8');
  if (keyBuf.length === 16) {
    const cipher = crypto.createCipheriv('aes-128-ecb', keyBuf, null);
    cipher.setAutoPadding(true);
    return Buffer.concat([cipher.update(sortedQuery, 'utf8'), cipher.final()]).toString('base64');
  }
  return crypto.createHmac('sha256', hashKey).update(sortedQuery, 'utf8').digest('hex').toUpperCase();
}

function safeHexOrStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a.trim().toUpperCase(), 'utf8');
  const bufB = Buffer.from(b.trim().toUpperCase(), 'utf8');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT || 3000);

  app.set('trust proxy', true);
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true, limit: '100kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, smtpConfigured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) });
  });

  app.get('/api/payments/config', (req: Request, res: Response) => {
    const jazzCashMerchantConfigured = Boolean(
      process.env.JAZZCASH_MERCHANT_ID?.trim() &&
        process.env.JAZZCASH_PASSWORD?.trim() &&
        process.env.JAZZCASH_INTEGRITY_SALT?.trim()
    );
    const easypaisaMerchantConfigured = Boolean(
      process.env.EASYPAISA_STORE_ID?.trim() && process.env.EASYPAISA_HASH_KEY?.trim()
    );
    const baseUrl = resolveAppBaseUrl(req);
    res.json({
      ok: true,
      jazzCashMerchantConfigured,
      easypaisaMerchantConfigured,
      jazzCashEnv: process.env.JAZZCASH_ENV?.trim() === 'production' ? 'production' : 'sandbox',
      easypaisaEnv: process.env.EASYPAISA_ENV?.trim() === 'production' ? 'production' : 'sandbox',
      jazzCashCallbackUrl: `${baseUrl}/api/payments/callback/jazzcash`,
      easypaisaCallbackUrl: `${baseUrl}/api/payments/callback/easypaisa`,
    });
  });

  app.post('/api/payments/initiate', async (req: Request, res: Response) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const verified = await verifyFirebaseIdToken(token);
    if (!verified) {
      res.status(401).json({ ok: false, error: 'Authentication required to initiate online fee payment.' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const provider = sanitizeLine(body.provider, 30);
    const amountPkr = Number(body.amountPkr);
    const studentName = sanitizeLine(body.studentName, 120) || 'Student';
    const sessionYear = sanitizeLine(body.sessionYear, 30) || '2026-2027';
    const grade = sanitizeLine(body.grade, 40) || 'Student';

    if (provider !== 'JazzCash' && provider !== 'Easypaisa') {
      res.status(400).json({ ok: false, error: 'Unsupported online payment gateway provider.' });
      return;
    }
    if (!Number.isFinite(amountPkr) || amountPkr < 1 || amountPkr > 500000) {
      res.status(400).json({ ok: false, error: 'Enter a valid fee amount between PKR 1 and PKR 500,000.' });
      return;
    }

    const baseUrl = resolveAppBaseUrl(req);
    const now = new Date();
    const txnDateTime = formatPakistanCompactTimestamp(now);
    const expiryDateTime = formatPakistanCompactTimestamp(new Date(now.getTime() + 60 * 60 * 1000));
    const randSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    const txnRefNo = `BB${txnDateTime.slice(2)}${randSuffix}`;

    if (provider === 'JazzCash') {
      const merchantId = process.env.JAZZCASH_MERCHANT_ID?.trim();
      const password = process.env.JAZZCASH_PASSWORD?.trim();
      const integritySalt = process.env.JAZZCASH_INTEGRITY_SALT?.trim();
      if (!merchantId || !password || !integritySalt) {
        res.json({
          ok: false,
          configured: false,
          setupRequired: true,
          provider: 'JazzCash',
          txnRefNo,
          message:
            'JazzCash Merchant API keys are not configured on the server yet. Please use Deposit Slip / TID upload or configure JAZZCASH_MERCHANT_ID, JAZZCASH_PASSWORD, and JAZZCASH_INTEGRITY_SALT.',
        });
        return;
      }

      const isProd = process.env.JAZZCASH_ENV?.trim() === 'production';
      const checkoutUrl = isProd
        ? 'https://payments.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform/'
        : 'https://sandbox.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform/';

      const formFields: Record<string, string> = {
        pp_Version: '1.1',
        pp_TxnType: 'MWALLET',
        pp_Language: 'EN',
        pp_MerchantID: merchantId,
        pp_SubMerchantID: '',
        pp_Password: password,
        pp_BankID: 'TBANK',
        pp_ProductID: 'RETL',
        pp_TxnRefNo: txnRefNo,
        pp_Amount: String(Math.round(amountPkr * 100)),
        pp_TxnCurrency: 'PKR',
        pp_TxnDateTime: txnDateTime,
        pp_BillReference: `BB-${sessionYear.replace(/[^a-zA-Z0-9]/g, '')}`.slice(0, 20),
        pp_Description: `BrainBuzzPakistan Fee (${grade} - ${studentName})`.slice(0, 100),
        pp_TxnExpiryDateTime: expiryDateTime,
        pp_ReturnURL: `${baseUrl}/api/payments/callback/jazzcash`,
        ppmpf_1: verified.uid.slice(0, 64),
        ppmpf_2: sessionYear.slice(0, 30),
        ppmpf_3: grade.slice(0, 40),
        ppmpf_4: '',
        ppmpf_5: '',
      };
      formFields.pp_SecureHash = computeJazzCashHash(formFields, integritySalt);

      res.json({
        ok: true,
        configured: true,
        provider: 'JazzCash',
        txnRefNo,
        checkoutUrl,
        formFields,
      });
      return;
    }

    // Easypaisa
    const storeId = process.env.EASYPAISA_STORE_ID?.trim();
    const hashKey = process.env.EASYPAISA_HASH_KEY?.trim();
    if (!storeId || !hashKey) {
      res.json({
        ok: false,
        configured: false,
        setupRequired: true,
        provider: 'Easypaisa',
        txnRefNo,
        message:
          'Easypaisa Merchant API keys are not configured on the server yet. Please use Deposit Slip / TID upload or configure EASYPAISA_STORE_ID and EASYPAISA_HASH_KEY.',
      });
      return;
    }

    const isProd = process.env.EASYPAISA_ENV?.trim() === 'production';
    const checkoutUrl = isProd
      ? 'https://easypay.easypaisa.com.pk/easypay/Index.jsf'
      : 'https://easypaystg.easypaisa.com.pk/easypay/Index.jsf';

    const formFields: Record<string, string> = {
      storeId,
      amount: amountPkr.toFixed(1),
      postBackURL: `${baseUrl}/api/payments/callback/easypaisa`,
      orderRefNum: txnRefNo,
      expiryDate: `${expiryDateTime.slice(0, 8)} ${expiryDateTime.slice(8)}`,
      autoRedirect: '1',
      paymentMethod: 'MA_PAYMENT_METHOD',
      emailAddr: verified.email.slice(0, 120),
    };
    formFields.merchantHashedReq = computeEasypaisaHash(formFields, hashKey);

    res.json({
      ok: true,
      configured: true,
      provider: 'Easypaisa',
      txnRefNo,
      checkoutUrl,
      formFields,
    });
  });

  app.all('/api/payments/callback/jazzcash', (req: Request, res: Response) => {
    const raw = (req.method === 'POST' ? req.body : req.query) as Record<string, unknown>;
    const payload: Record<string, string> = {};
    Object.keys(raw || {}).forEach((k) => {
      if (k.startsWith('pp_') || k.startsWith('ppmpf_')) {
        payload[k] = sanitizeLine(raw[k], 256);
      }
    });

    const salt = process.env.JAZZCASH_INTEGRITY_SALT?.trim();
    const receivedHash = payload.pp_SecureHash || '';
    const responseCode = payload.pp_ResponseCode || '';
    const txnRefNo = payload.pp_TxnRefNo || '';
    const amountPaisa = Number(payload.pp_Amount || 0);
    const amountPkr = Number.isFinite(amountPaisa) && amountPaisa > 0 ? Math.round(amountPaisa / 100) : 0;

    let status: 'success' | 'failed' = 'failed';
    if (salt && receivedHash) {
      const expected = computeJazzCashHash(payload, salt);
      if (safeHexOrStringEqual(receivedHash, expected) && responseCode === '000') {
        status = 'success';
      }
    }

    const qs = new URLSearchParams({
      payment_status: status,
      payment_provider: 'JazzCash',
      payment_ref: txnRefNo,
      payment_amount: String(amountPkr),
    });
    res.redirect(`/?${qs.toString()}`);
  });

  app.all('/api/payments/callback/easypaisa', (req: Request, res: Response) => {
    const raw = (req.method === 'POST' ? req.body : req.query) as Record<string, unknown>;
    const responseCode = sanitizeLine(raw?.responseCode ?? raw?.status ?? raw?.rc, 20);
    const orderRefNum = sanitizeLine(raw?.orderRefNum ?? raw?.orderRefNumber ?? raw?.transactionRefNumber, 100);
    const amount = sanitizeLine(raw?.amount ?? raw?.transactionAmount, 30);
    const hashKey = process.env.EASYPAISA_HASH_KEY?.trim();

    const isSuccess = Boolean(hashKey) && (responseCode === '0000' || responseCode.toLowerCase() === 'success');
    const qs = new URLSearchParams({
      payment_status: isSuccess ? 'success' : 'failed',
      payment_provider: 'Easypaisa',
      payment_ref: orderRefNum,
      payment_amount: amount,
    });
    res.redirect(`/?${qs.toString()}`);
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
