import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), '.data');
const OVERRIDES_FILE = path.join(DATA_DIR, 'portfolio-overrides.json');

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const SYSTEM_INSTRUCTION = `You are the 24/7 Live Support Concierge representing Md. Ibrahim on his executive portfolio website.
Speak like a sharp, warm, articulate human assistant—concise, polite, practical, never robotic or repetitive.
Language & Banglish Rule (CRITICAL):
- Detect the visitor's actual message language carefully.
- If they write in Bengali script OR Banglish (Romanized Bengali such as "kemon achen", "ki kaj koren", "koto taka", "kotodin lagbe", "boyos koto", "basha kothay", "vai", "tumi/apni", "cv daw", "number daw", "urgent kaj"), ALWAYS reply in fluent, natural, polite Bengali Unicode (বাংলা). Never reply in English to Banglish queries.
- If they write in English, reply in crisp executive English. If ambiguous, follow the [UI language] tag.
Length & Format: Answer directly in 2-3 crisp sentences (or 3 tight bullets for multi-item answers). Address ALL parts of multi-part questions cleanly.
Verified Profile of Md. Ibrahim (মোঃ ইব্রাহিম):
- Bio: Learner, Entrepreneur & Technologist; born 24 April 2007 (Bangladeshi); Parents: Md. Mizanur Rahman & Hasina Begum; Languages: Bengali & English.
- Early IT & ICT Journey (2016–Present): Researching, learning, and applying IT, ICT, online workflows, and digital tools since 2016 from childhood.
- Education: Ongoing Diploma in Engineering — Computer Science & Technology (CST) at National Polytechnic College (NPC), Chattogram; SSC (Science, 2026) from Oxford Modern School & College, Chattogram.
- Experience & Leadership: Founder & Managing Lead of RNI Graphics Agency (Est. 2020; managed team, business graphic design, video editing, web development); Video Editor & Graphics Designer at Techjafra Agency & partner organizations.
- Core Services & Roles: (1) E-Commerce & Social Page Moderation/Admin (orders, confirmation calls, customer inbox, daily accounts), (2) Business Graphic Design & Branding (24h turnaround), (3) AI-Assisted Websites & Landing Pages (2-4 days), (4) Marketing Video Editing & Reels (24-48h), (5) Office Admin, Computerized Accounts & Fast Bilingual Typing (EN/BN), (6) IT Support & Applied AI Research.
- Pricing: Flexible — monthly retainers/full-time roles or per-project packages based on scope; exact quote via WhatsApp (+8801752736311).
- Certified Courses: Basic Digital Marketing, Freelancing, Mobile Photography & Videography (Robi 10 Minute School), Graphic Design & Video Editing. (NEVER mention driving or mobile servicing.)
- Official CV: Visitors can click "View CV" to preview the A4 PDF or "Download PDF" to save Curriculum_Vitae_Md_Ibrahim.pdf.
- Location: Halishahar B-Block, Chattogram (on-site in Chattogram & 24/7 remote nationwide/global) | Permanent: Mushapur, Sandwip, Chattogram.
- 24/7 Hotlines: +8809611525249, +8809697136311 | Personal & WhatsApp: +8801752736311, +8801887133164 | Emails: mohammadibrahimbd23@gmail.com, rnigraphicsbd@gmail.com.
Use **bold** sparingly for phone numbers, timelines, or next steps.`;

interface IncomingHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

function sanitizeHistory(raw: unknown): IncomingHistoryTurn[] {
  if (!Array.isArray(raw)) return [];
  const cleaned: IncomingHistoryTurn[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const role = (item as { role?: unknown }).role;
    const text = (item as { text?: unknown }).text;
    if (
      (role === 'user' || role === 'model') &&
      typeof text === 'string' &&
      text.trim().length > 0
    ) {
      cleaned.push({ role, text: text.trim().slice(0, 1500) });
    }
  }
  return cleaned.slice(-10);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(createGeminiClient()),
    });
  });

  const resolveCvPdfPath = (): string | undefined => {
    const candidates = [
      path.resolve(
        process.cwd(),
        'public/assets/aistudio/Curriculum_Vitae_-_Md._Ibrahim__6__eb9c964b.pdf'
      ),
      path.resolve(
        process.cwd(),
        'dist/assets/aistudio/Curriculum_Vitae_-_Md._Ibrahim__6__eb9c964b.pdf'
      ),
    ];
    return candidates.find((p) => fs.existsSync(p));
  };

  app.get('/api/cv/download', (_req: Request, res: Response) => {
    const pdfPath = resolveCvPdfPath();
    if (!pdfPath) {
      res.status(404).json({ error: 'CV PDF file not found.' });
      return;
    }

    try {
      const pdfBuffer = fs.readFileSync(pdfPath);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="Curriculum_Vitae_Md_Ibrahim.pdf"'
      );
      res.setHeader('Content-Length', String(pdfBuffer.length));
      res.setHeader('Cache-Control', 'no-store');
      res.send(pdfBuffer);
    } catch {
      res.status(500).json({ error: 'Failed to read CV PDF file.' });
    }
  });

  app.get('/api/cv/inline', (_req: Request, res: Response) => {
    const pdfPath = resolveCvPdfPath();
    if (!pdfPath) {
      res.status(404).json({ error: 'CV PDF file not found.' });
      return;
    }

    try {
      const pdfBuffer = fs.readFileSync(pdfPath);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        'inline; filename="Curriculum_Vitae_Md_Ibrahim.pdf"'
      );
      res.setHeader('Content-Length', String(pdfBuffer.length));
      res.setHeader('Cache-Control', 'no-store');
      res.send(pdfBuffer);
    } catch {
      res.status(500).json({ error: 'Failed to read CV PDF file.' });
    }
  });

  app.get('/api/portfolio', (_req: Request, res: Response) => {
    try {
      if (fs.existsSync(OVERRIDES_FILE)) {
        const raw = fs.readFileSync(OVERRIDES_FILE, 'utf-8');
        res.json({ overrides: JSON.parse(raw) });
        return;
      }
      res.json({ overrides: null });
    } catch {
      res.json({ overrides: null });
    }
  });

  app.post('/api/portfolio', (req: Request, res: Response) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode !== 'ibrahim2007') {
      res.status(403).json({ error: 'Invalid owner passcode.' });
      return;
    }

    const data = req.body?.data;
    if (!data || typeof data !== 'object') {
      res.status(400).json({ error: 'Invalid portfolio payload.' });
      return;
    }

    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(OVERRIDES_FILE, JSON.stringify(data, null, 2), 'utf-8');
      res.json({ saved: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to save portfolio data.' });
    }
  });

  app.delete('/api/portfolio', (req: Request, res: Response) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode !== 'ibrahim2007') {
      res.status(403).json({ error: 'Invalid owner passcode.' });
      return;
    }
    try {
      if (fs.existsSync(OVERRIDES_FILE)) {
        fs.unlinkSync(OVERRIDES_FILE);
      }
      res.json({ reset: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to reset portfolio data.' });
    }
  });

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err || 'Upstream AI service error.');
  let parsedMessage = raw;
  let code = 502;

  try {
    const obj = JSON.parse(raw);
    if (obj?.error?.code && typeof obj.error.code === 'number') {
      code = obj.error.code;
    }
    if (obj?.error?.message && typeof obj.error.message === 'string') {
      parsedMessage = obj.error.message;
    }
  } catch {
    if (/503|UNAVAILABLE/i.test(raw)) code = 503;
    else if (/429|RESOURCE_EXHAUSTED/i.test(raw)) code = 429;
    else if (/403|PERMISSION_DENIED/i.test(raw)) code = 403;
    else if (/400|API_KEY_INVALID/i.test(raw)) code = 400;
  }

  if (code === 503) {
    return {
      status: 503,
      message: 'AI assistant is temporarily busy due to high demand. Please retry in a moment or use Instant Profile Answers / WhatsApp.',
    };
  }
  if (code === 429) {
    return {
      status: 429,
      message: 'AI rate limit reached temporarily. Please retry shortly or use Instant Profile Answers / WhatsApp.',
    };
  }
  if (code === 400 || code === 403) {
    return {
      status: code,
      message: 'Gemini API key permission or validation error. Please check Settings > Secrets.',
    };
  }

  return { status: code, message: parsedMessage };
}

function isTransientError(err: unknown): boolean {
  const raw = err instanceof Error ? err.message : String(err || '');
  return /503|429|UNAVAILABLE|RESOURCE_EXHAUSTED|ECONNRESET|ETIMEDOUT/i.test(raw);
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries && isTransientError(err)) {
        await new Promise((r) => setTimeout(r, 450 * (attempt + 1)));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

  app.post('/api/chat', async (req: Request, res: Response) => {
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const lang = req.body?.lang === 'bn' ? 'bn' : 'en';
    const wantStream = req.body?.stream === true;
    const history = sanitizeHistory(req.body?.history);

    if (!message) {
      res.status(400).json({ error: 'Message cannot be empty.' });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        configured: false,
        error: 'Gemini API key is not configured on the server.',
      });
      return;
    }

    const contents = [
      ...history.map((turn) => ({
        role: turn.role,
        parts: [{ text: turn.text }],
      })),
      {
        role: 'user' as const,
        parts: [
          {
            text: `[UI language: ${lang === 'bn' ? 'Bangla' : 'English'}]\n${message}`,
          },
        ],
      },
    ];

    if (wantStream) {
      try {
        const stream = await withRetry(() =>
          ai.models.generateContentStream({
            model: 'gemini-4-hydrogen',
            contents,
            config: {
              systemInstruction: SYSTEM_INSTRUCTION,
              thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
              temperature: 0.55,
              maxOutputTokens: 380,
            },
          })
        );

        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.flushHeaders?.();

        let fullReply = '';
        for await (const chunk of stream) {
          const delta = chunk.text ?? '';
          if (delta) {
            fullReply += delta;
            res.write(`data: ${JSON.stringify({ delta })}\n\n`);
          }
        }

        const trimmed = fullReply.trim();
        if (!trimmed) {
          res.write(
            `data: ${JSON.stringify({ error: 'Empty response from Gemini.' })}\n\n`
          );
        } else {
          res.write(
            `data: ${JSON.stringify({ done: true, reply: trimmed })}\n\n`
          );
        }
        res.end();
      } catch (err) {
        const formatted = formatGeminiError(err);
        if (!res.headersSent) {
          res.status(formatted.status).json({
            configured: true,
            error: formatted.message,
          });
        } else {
          res.write(`data: ${JSON.stringify({ error: formatted.message })}\n\n`);
          res.end();
        }
      }
      return;
    }

    try {
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
            temperature: 0.55,
            maxOutputTokens: 380,
          },
        })
      );

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ configured: true, error: 'Empty response from Gemini.' });
        return;
      }

      res.json({ configured: true, reply });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({
        configured: true,
        error: formatted.message,
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server running at http://localhost:${PORT}`);
  });
}

startServer();
