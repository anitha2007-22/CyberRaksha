# CyberRaksha — Explainable Multilingual Scam Analysis & Safety Workspace

CyberRaksha is an advanced AI-powered digital safety and scam analysis workspace designed to protect users from modern financial fraud, phishing SMS alerts, malicious UPI links, and authority impersonation scams. Built with React 19, TypeScript, Tailwind CSS v4, Express, and the `@google/genai` SDK.

---

## 🌟 Key Features

1. **Multilingual Scam Scanner**
   - Supports text analysis and OCR screenshot extraction.
   - Fully supports English, Tamil (தமிழ்), Tamil-English (Tanglish), Hindi, Telugu, Malayalam, Kannada, Bengali, and Marathi.
   - Evaluates risk score (0-100), risk levels (Low, Medium, High, Critical), and confidence metrics.

2. **5-Stage Scam Journey Flow**
   - Maps psychological manipulation across 5 distinct stages: Impersonation, Psychological Pressure, Requested Action, Potential Harm, and Safe Intervention.

3. **Dynamic Threat Severity Gauge**
   - Real-time SVG/CSS radial telemetry gauge that dynamically updates based on the risk score of the most recent scan result.

4. **Explainable AI Analysis & Reporting**
   - Highlights exact suspicious verbatim substrings in message text.
   - Evidence-based risk indicator breakdown with severity points.
   - Export analysis findings locally as JSON or formatted Markdown (`.md`) reports.
   - 'Share Results' and 'Copy Message' clipboard actions.

5. **Scam Case Manager & SafeAction Center**
   - Organize incident notes, timelines, and auto-generated cybercrime reporting summaries.
   - Interactive security checklists and digital safety learning modules.

---

## 🚀 Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, Lucide / Material Symbols.
- **Backend**: Node.js, Express, TypeScript (`server.ts`).
- **AI Engine**: Google GenAI SDK (`@google/genai`, `gemini-2.5-flash`).

---

## 🛠️ Local Development & Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables in `.env`:
   ```env
   GEMINI_API_KEY="your_gemini_api_key"
   ```
3. Start development server:
   ```bash
   npm run dev
   ```
