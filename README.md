# ScamPause AI

**Stop. Think. Verify.** — Your AI-powered shield against online scams.

Built for **PromptWars x Quad Bengaluru** under the **Fraud Shield: Fighting AI-Powered Scams** problem statement.

---

## Problem Statement

Everyday users—especially elderly parents, first-time smartphone users, students, and job seekers—are increasingly targeted by convincing SMS, WhatsApp, and email scams. Modern fraud relies on psychological pressure (fake bank KYC blocks, upfront job registration fees, and urgent family emergency impersonation) to push victims into clicking malicious links, sharing OTPs, or transferring money before they have time to verify.

## Solution Overview

**ScamPause AI** acts as an accessible safety checkpoint between receiving a suspicious message and taking action. Users paste any suspicious SMS, WhatsApp text, or email (or test built-in scenarios), and the server analyzes it securely using the **Google Gemini API** (with an automatic, clearly labeled **Rule-Based Fallback Mode** if no API key is configured or the AI service is unreachable).

Instead of overwhelming non-technical users with jargon or absolute claims, ScamPause AI highlights risky phrases inline, explains red flags in plain English, and guides users through an interactive **"Before You Act"** verification pause—plus a 1-click **"Share With Family"** summary so users can get a quick second opinion before clicking or paying.

---

## Key Features

- **Multi-Channel Message Checker:** Analyze suspicious **SMS**, **WhatsApp**, and **Email** messages, plus 1-tap sample scenarios (**Bank Scam**, **Fake Job**, **Family Emergency**, and **Normal Message**).
- **Clear Risk Assessment:** Displays distinct **HIGH**, **MEDIUM**, and **LOW** risk indicators, a `0–100` risk score bar, cautious verdict titles, and a simple-English explanation.
- **Interactive Suspicious Phrase Highlighting:** Highlights flagged phrases directly inside the original message; clicking any highlight shows why that specific wording is risky.
- **Plain-English Red Flags & Next Steps:** Lists easy-to-understand red flags and clear recommended actions under **"What should you do now?"**.
- **"Before You Act" Pause Shield:** A prominent verification card with an immediate pause rule and a 4-item interactive safety checklist (*Do not click suspicious links*, *Never share OTPs or passwords*, *Verify using the official app or phone number*, *Contact the person through a known number if impersonation is suspected*).
- **Share With Family:** Copies a clean, readable safety summary ready to paste into WhatsApp or SMS (with a built-in preview toggle and browser-blocked copy fallback).
- **Accessibility-First Design:** Dark navy cybersecurity SaaS UI with high-contrast text, mobile responsiveness, privacy reminder, and a **`Large Text`** mode toggle.
- **Transparent Fallback Mode:** Explicitly labels whether an analysis came from **Gemini AI Analysis** or **Rule-Based Fallback Mode (Not AI)**.

---

## Technologies Used

- **Framework:** [Next.js](https://nextjs.org/) (`16.5.0`, App Router, JavaScript)
- **UI Library:** [React](https://react.dev/) (`19.3.1`)
- **Styling & Icons:** [Tailwind CSS](https://tailwindcss.com/) (`v4`) & [Lucide React](https://lucide.dev/)
- **AI Integration:** Google Gemini API (`gemini-3.5-flash-lite`) called strictly via server-side Route Handler (`/api/analyze`)

---

## Local Setup Instructions

### 1. Prerequisites
- **Node.js** (v18 or newer recommended) and **npm**

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env.local` file in the project root (next to `package.json`) and add your Google Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

> **Security Note:**
> - Never commit `.env.local` or share your real API key publicly. `.env.local` is excluded by `.gitignore`.
> - `GEMINI_API_KEY` is read **only on the server** in `lib/scamAnalyzer.js` and is never exposed to client/browser code.
> - Optional: You can override the Gemini model name by adding `GEMINI_MODEL=gemini-3.5-flash-lite` to `.env.local`.
> - If `GEMINI_API_KEY` is omitted, the application still runs safely in **Rule-Based Fallback Mode (Not AI)** using local pattern matching.

### 4. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Production Build & Start (Optional)
```bash
npm run build
npm run start
```
