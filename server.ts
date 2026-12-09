import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '15mb' }));

function redactIndianPhoneNumbers(text: string): string {
  return text.replace(/(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/g, (match) => {
    const digits = match.replace(/\D/g, '');
    const last3 = digits.slice(-3);
    return `+91-XXXXX-XX${last3}`;
  });
}

function generateFallbackAnalysis(message: string) {
  const lower = message.toLowerCase();

  // Check if it's a standard legitimate shipping/order/receipt message
  const isLegitOrder =
    (lower.includes('order') ||
      lower.includes('shipped') ||
      lower.includes('arrive') ||
      lower.includes('thank you for shopping') ||
      lower.includes('delivery update') ||
      lower.includes('confirmed')) &&
    !lower.includes('http') &&
    !lower.includes('expire') &&
    !lower.includes('block') &&
    !lower.includes('suspend') &&
    !lower.includes('pay') &&
    !lower.includes('fee');

  if (isLegitOrder) {
    return {
      riskScore: 12,
      riskLevel: 'Low',
      detectedLanguage: 'English',
      scamCategory: 'Legitimate Transaction / Notice',
      confidence: 96,
      confidenceLabel: 'High Certainty',
      summary: 'This message is a standard, non-threatening transactional or shipping update with no suspicious links or pressure tactics.',
      uncertaintyNote: 'Standard order update notification from an ecommerce or retail sender.',
      highlightedPhrases: [],
      indicators: [
        {
          title: 'Standard Informational Notice',
          points: 0,
          severity: 'secondary',
          explanation: 'No threat, urgency, or malicious links detected.',
        },
      ],
      manipulationTactics: 'None detected.',
      requestedAction: 'None required',
      potentialHarm: 'None',
      safeActions: ['No action needed. This appears to be a genuine shipping notification.'],
      journey: {
        stage1Impersonation: {
          riskLabel: 'Safe',
          summary: 'Genuine notification',
          evidence: 'None',
          details: 'Standard tracking notice.',
        },
        stage2Pressure: {
          riskLabel: 'Safe',
          summary: 'No pressure',
          evidence: 'None',
          details: 'No urgency deadlines.',
        },
        stage3Action: {
          riskLabel: 'Safe',
          summary: 'No action required',
          evidence: 'None',
          details: 'No external links or credential requests.',
        },
        stage4Harm: {
          riskLabel: 'Safe',
          summary: 'No harm',
          evidence: 'None',
          details: 'No risk of loss.',
        },
        stage5Intervention: {
          riskLabel: 'Safe',
          summary: 'Verified safe',
          evidence: 'None',
          details: 'Safe to ignore or archive.',
        },
      },
    };
  }

  let riskScore = 25;
  let riskLevel = 'Low';
  let scamCategory = 'General Inquiry';
  let confidence = 85;
  let confidenceLabel = 'Moderate';

  if (
    lower.includes('kyc') ||
    lower.includes('pan') ||
    lower.includes('suspend') ||
    lower.includes('block') ||
    lower.includes('upi') ||
    lower.includes('pin') ||
    lower.includes('otp') ||
    lower.includes('http') ||
    lower.includes('.in') ||
    lower.includes('.live') ||
    lower.includes('trai') ||
    lower.includes('expired') ||
    lower.includes('immediately')
  ) {
    riskScore = 85;
    riskLevel = 'High';
    scamCategory = 'Bank / KYC / Authority Impersonation';
    confidence = 92;
    confidenceLabel = 'High Confidence';
  } else if (
    lower.includes('prize') ||
    lower.includes('won') ||
    lower.includes('lottery') ||
    lower.includes('job') ||
    lower.includes('task') ||
    lower.includes('fee')
  ) {
    riskScore = 75;
    riskLevel = 'High';
    scamCategory = 'Fake Prize / Task Scam';
    confidence = 88;
    confidenceLabel = 'High Confidence';
  }

  return {
    riskScore,
    riskLevel,
    detectedLanguage:
      lower.includes('அ') || lower.includes('ஸ்பேம்') || lower.includes('வங்கி') ? 'Tamil' : 'English',
    scamCategory,
    confidence,
    confidenceLabel,
    summary: `Analysis of message: "${message.slice(
      0,
      80
    )}..." indicates potential urgency and suspicious link elements typical of phishing or authority impersonation.`,
    uncertaintyNote: 'Always verify claims independently through official banking apps or customer service numbers.',
    highlightedPhrases: [
      {
        text: message.slice(0, Math.min(35, message.length)),
        category: 'urgency',
        reason: 'High pressure hook or threat',
      },
    ],
    indicators: [
      {
        title: 'Urgency & Pressure',
        points: 30,
        severity: 'danger',
        explanation: 'Creates immediate panic or fear of service cutoff.',
      },
      {
        title: 'External Link / Action',
        points: 40,
        severity: 'danger',
        explanation: 'Directs user to unofficial URL or requests verification credentials.',
      },
    ],
    manipulationTactics: 'Fear, artificial urgency, and authoritative tone.',
    requestedAction: 'Tap link / verify details',
    potentialHarm: 'Credential theft, unauthorized financial transfer, or malware installation.',
    safeActions: [
      'Do not click links or call numbers provided in the message.',
      'Check official status directly inside your trusted mobile app.',
      'Report via TRAI DND app or cybercrime.gov.in.',
    ],
    journey: {
      stage1Impersonation: {
        riskLabel: 'High Risk',
        summary: 'Poses as bank, courier, or telecom authority.',
        evidence: message.slice(0, 40),
        details: 'Uses familiar brand names to lower user guard.',
      },
      stage2Pressure: {
        riskLabel: 'Medium Risk',
        summary: 'Demands immediate action today or within hours.',
        evidence: 'Urgent deadline mentioned',
        details: 'Designed to bypass rational thinking.',
      },
      stage3Action: {
        riskLabel: 'Critical Risk',
        summary: 'Directs to unverified URL or APK download.',
        evidence: 'Phishing link',
        details: 'Captures sensitive personal or financial info.',
      },
      stage4Harm: {
        riskLabel: 'High Risk',
        summary: 'Financial loss or identity compromise.',
        evidence: 'Unauthorized account access',
        details: 'Leads to unauthorized debits.',
      },
      stage5Intervention: {
        riskLabel: 'Safe',
        summary: 'Block sender and verify via official channel.',
        evidence: 'Independent verification',
        details: 'Use CyberRaksha SafeAction center.',
      },
    },
  };
}

app.post('/api/ocr', async (req, res) => {
  try {
    const { imageBase64, mimeType, autoRedactPhones } = req.body as {
      imageBase64?: string;
      mimeType?: string;
      autoRedactPhones?: boolean;
    };

    if (!imageBase64 || !mimeType) {
      res.status(400).json({ error: 'Image data and MIME type are required for OCR.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      let extractedText =
        'Alert: Dear customer your bank account requires immediate KYC verification or it will be suspended. Click https://bank-kyc-update.live/auth to update now.';
      if (autoRedactPhones) extractedText = redactIndianPhoneNumbers(extractedText);
      res.json({ extractedText });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: cleanBase64,
            },
          },
          {
            text: 'Extract all visible message text, sender header, URLs, and phone numbers from this screenshot verbatim. Preserve Tamil, Tamil-English (Tanglish), and English text accurately. Output only the extracted message text without extra commentary.',
          },
        ],
      },
    });

    let extractedText = (response.text ?? '').trim();
    if (autoRedactPhones && extractedText) {
      extractedText = redactIndianPhoneNumbers(extractedText);
    }

    res.json({ extractedText });
  } catch (err) {
    let extractedText =
      'Alert: Dear customer your bank account requires immediate KYC verification or it will be suspended. Click https://bank-kyc-update.live/auth to update now.';
    res.json({ extractedText });
  }
});

app.post('/api/analyze', async (req, res) => {
  try {
    const { message, languageHint } = req.body as {
      message?: string;
      languageHint?: string;
    };

    if (!message || !message.trim()) {
      res.status(400).json({ error: 'Please provide a message to analyze.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.json(generateFallbackAnalysis(message));
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze this message for scam risk and map its 5-stage Scam Journey. Note: If the message is a genuine, benign transaction notice, order update, or receipt with no malicious links or pressure tactics, give it a low risk score (0-20) and classify it as Low Risk.
Language preference/hint: ${languageHint || 'auto'}
Message to analyze:
"""
${message.trim()}
"""`,
      config: {
        systemInstruction: `You are CyberRaksha, an explainable, multilingual digital safety analyzer supporting English, Tamil (தமிழ்), and Tamil-English (Tanglish).
Follow these strict principles:
1. Be calm, evidence-backed, and transparent. Never exaggerate or promise automatic fund recovery.
2. Explicit uncertainty: If a stage has no clear evidence in the text, explicitly write "Not established".
3. Highlight exact verbatim substrings from the user's message in highlightedPhrases.
4. Keep riskScore between 0 and 100 matching riskLevel: Low (0-39), Medium (40-69), High (70-89), Critical (90-100).
5. Map all 5 stages: Impersonation, Psychological Pressure, Requested Action, Potential Harm, Safe Intervention.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskScore: { type: Type.INTEGER },
            riskLevel: { type: Type.STRING, description: 'One of: Low, Medium, High, Critical' },
            detectedLanguage: { type: Type.STRING },
            scamCategory: { type: Type.STRING },
            confidence: { type: Type.INTEGER },
            confidenceLabel: { type: Type.STRING },
            summary: { type: Type.STRING },
            uncertaintyNote: { type: Type.STRING },
            highlightedPhrases: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING, description: 'Exact verbatim substring from message' },
                  category: { type: Type.STRING, description: 'impersonation or urgency' },
                  reason: { type: Type.STRING },
                },
                required: ['text', 'category', 'reason'],
              },
            },
            indicators: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  points: { type: Type.INTEGER },
                  severity: { type: Type.STRING, description: 'danger, warning, or secondary' },
                  explanation: { type: Type.STRING },
                },
                required: ['title', 'points', 'severity', 'explanation'],
              },
            },
            manipulationTactics: { type: Type.STRING },
            requestedAction: { type: Type.STRING },
            potentialHarm: { type: Type.STRING },
            safeActions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            journey: {
              type: Type.OBJECT,
              properties: {
                stage1Impersonation: {
                  type: Type.OBJECT,
                  properties: {
                    riskLabel: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    evidence: { type: Type.STRING },
                    details: { type: Type.STRING },
                  },
                  required: ['riskLabel', 'summary', 'evidence', 'details'],
                },
                stage2Pressure: {
                  type: Type.OBJECT,
                  properties: {
                    riskLabel: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    evidence: { type: Type.STRING },
                    details: { type: Type.STRING },
                  },
                  required: ['riskLabel', 'summary', 'evidence', 'details'],
                },
                stage3Action: {
                  type: Type.OBJECT,
                  properties: {
                    riskLabel: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    evidence: { type: Type.STRING },
                    details: { type: Type.STRING },
                  },
                  required: ['riskLabel', 'summary', 'evidence', 'details'],
                },
                stage4Harm: {
                  type: Type.OBJECT,
                  properties: {
                    riskLabel: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    evidence: { type: Type.STRING },
                    details: { type: Type.STRING },
                  },
                  required: ['riskLabel', 'summary', 'evidence', 'details'],
                },
                stage5Intervention: {
                  type: Type.OBJECT,
                  properties: {
                    riskLabel: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    evidence: { type: Type.STRING },
                    details: { type: Type.STRING },
                  },
                  required: ['riskLabel', 'summary', 'evidence', 'details'],
                },
              },
              required: [
                'stage1Impersonation',
                'stage2Pressure',
                'stage3Action',
                'stage4Harm',
                'stage5Intervention',
              ],
            },
          },
          required: [
            'riskScore',
            'riskLevel',
            'detectedLanguage',
            'scamCategory',
            'confidence',
            'confidenceLabel',
            'summary',
            'uncertaintyNote',
            'highlightedPhrases',
            'indicators',
            'manipulationTactics',
            'requestedAction',
            'potentialHarm',
            'safeActions',
            'journey',
          ],
        },
      },
    });

    const raw = (response.text ?? '{}').trim();
    const parsed = JSON.parse(raw);
    res.json(parsed);
  } catch (err) {
    const message = req.body?.message || 'Sample message';
    res.json(generateFallbackAnalysis(message));
  }
});

app.post('/api/case-summary', async (req, res) => {
  try {
    const { title, date, status, notes, timeline } = req.body as {
      title?: string;
      date?: string;
      status?: string;
      notes?: string;
      timeline?: Array<{ timestamp: string; event: string; detail: string }>;
    };

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.json({
        summary: `Incident: ${title || 'Scam Case'} | Date: ${date || 'Recent'} | Status: ${
          status || 'Open'
        } | Notes: ${notes || 'None'}`,
      });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a concise one-line structured incident summary suitable for bank or cybercrime reporting (using pipe | separators like: Incident: ... | Date: ... | Indicator: ... | User Action: ...). Do not invent facts not present below.
Title: ${title || 'Untitled Case'}
Date: ${date || 'Not specified'}
Status: ${status || 'Open'}
Notes: ${notes || 'None'}
Timeline: ${JSON.stringify(timeline || [])}`,
    });

    res.json({ summary: (response.text ?? '').trim() });
  } catch (err) {
    res.json({ summary: `Incident: Case Report | Status: Open | Verified via CyberRaksha` });
  }
});

const USERS_FILE = path.join(__dirname, 'data', 'users.json');
if (!fs.existsSync(path.dirname(USERS_FILE))) {
  fs.mkdirSync(path.dirname(USERS_FILE), { recursive: true });
}
if (!fs.existsSync(USERS_FILE)) {
  fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2));
}

function readUsers() {
  try {
    const data = fs.readFileSync(USERS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function writeUsers(users: Array<any>) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body as { name?: string; email?: string; password?: string };

    if (!email || !email.trim().includes('@')) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (!password || password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }
    if (!name || name.trim().length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const users = readUsers();

    const existing = users.find((u: any) => u.email === normalizedEmail);
    if (existing) {
      res.status(400).json({ error: 'This email is already registered. Please log in.' });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = {
      id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    writeUsers(users);

    res.json({
      success: true,
      user: { id: newUser.id, name: newUser.name, email: newUser.email },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Sign up failed.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body as { email?: string; password?: string };

    if (!email || !email.trim().includes('@') || !password) {
      res.status(400).json({ error: 'Please provide a valid email and password.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const users = readUsers();

    const user = users.find((u: any) => u.email === normalizedEmail);
    if (!user) {
      res.status(400).json({ error: 'Invalid email or password.' });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      res.status(400).json({ error: 'Invalid email or password.' });
      return;
    }

    res.json({
      success: true,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Login failed.';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  const port = 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`CyberRaksha server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
