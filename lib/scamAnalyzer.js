const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    riskLevel: {
      type: "STRING",
      enum: ["LOW", "MEDIUM", "HIGH"],
    },
    riskScore: {
      type: "INTEGER",
    },
    verdictTitle: {
      type: "STRING",
    },
    scamCategory: {
      type: "STRING",
    },
    summary: {
      type: "STRING",
    },
    suspiciousPhrases: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          phrase: { type: "STRING" },
          reason: { type: "STRING" },
          severity: {
            type: "STRING",
            enum: ["HIGH", "MEDIUM"],
          },
        },
        required: ["phrase", "reason", "severity"],
      },
    },
    redFlags: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          title: { type: "STRING" },
          explanation: { type: "STRING" },
        },
        required: ["title", "explanation"],
      },
    },
    safeNextSteps: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
    beforeYouAct: {
      type: "OBJECT",
      properties: {
        pauseHeadline: { type: "STRING" },
        doNotDo: { type: "STRING" },
        verificationChecklist: {
          type: "ARRAY",
          items: { type: "STRING" },
        },
      },
      required: ["pauseHeadline", "doNotDo", "verificationChecklist"],
    },
  },
  required: [
    "riskLevel",
    "riskScore",
    "verdictTitle",
    "scamCategory",
    "summary",
    "suspiciousPhrases",
    "redFlags",
    "safeNextSteps",
    "beforeYouAct",
  ],
};

function buildPrompt(message, channel) {
  return `You are ScamPause AI, a helpful safety assistant protecting elderly parents, first-time smartphone users, students, and job seekers from scams.

Analyze the following ${channel} message carefully.

Rules for your analysis:
1. Write in clear, calm, everyday English (no technical cybersecurity jargon).
2. Never claim a message is definitely fraudulent or 100% safe—including in "verdictTitle". Use cautious, evidence-based language such as "Likely Bank Impersonation Scam", "Possible Job Scam", "shows strong signs of a scam", "needs independent verification", or "no obvious scam indicators were found, though you should still confirm the sender".
3. Be honest and balanced:
   - If the message looks like a genuine normal message with no scam signs, set riskLevel to "LOW", riskScore between 0 and 20, suspiciousPhrases to [], and redFlags to [].
   - If the message has some questionable signs or needs verification, set riskLevel to "MEDIUM" (riskScore 35-69).
   - If the message shows strong scam indicators (fake urgency, suspicious links, requests for OTP/PIN/money/fees, impersonation, family-emergency money requests, too-good-to-be-true job/prize), set riskLevel to "HIGH" (riskScore 70-100).
4. For "suspiciousPhrases", copy exact substrings directly from the message (case-sensitive match preferred) so they can be highlighted in the text. Keep each phrase short and focused (2 to 8 words or a URL).
5. For "beforeYouAct", help the user pause before clicking, paying, or replying:
   - "pauseHeadline": Short 4-7 word calming instruction.
   - "doNotDo": One clear sentence telling them what NOT to do right now.
   - "verificationChecklist": 3 practical, independent steps they can verify on their own (e.g., calling the number on the back of their bank card, opening the official app directly, calling the family member on their saved number).

Message (${channel}):
"""
${message}
"""`;
}

/**
 * Normalizes phrases so only phrases that actually appear in the message are returned.
 */
function sanitizeResult(raw, originalMessage) {
  const validLevels = ["LOW", "MEDIUM", "HIGH"];
  const riskLevel = validLevels.includes(raw?.riskLevel) ? raw.riskLevel : "MEDIUM";
  const numericScore = Number.isFinite(Number(raw?.riskScore))
    ? Math.max(0, Math.min(100, Math.round(Number(raw.riskScore))))
    : riskLevel === "HIGH"
    ? 85
    : riskLevel === "MEDIUM"
    ? 50
    : 10;

  const lowerMessage = originalMessage.toLowerCase();
  const seen = new Set();
  const suspiciousPhrases = (Array.isArray(raw?.suspiciousPhrases) ? raw.suspiciousPhrases : [])
    .filter((item) => item && typeof item.phrase === "string" && item.phrase.trim().length > 1)
    .map((item) => {
      const trimmed = item.phrase.trim();
      const idx = lowerMessage.indexOf(trimmed.toLowerCase());
      if (idx === -1) return null;
      const exactSlice = originalMessage.slice(idx, idx + trimmed.length);
      const key = exactSlice.toLowerCase();
      if (seen.has(key)) return null;
      seen.add(key);
      return {
        phrase: exactSlice,
        reason: String(item.reason || "This wording is commonly used in scam messages."),
        severity: item.severity === "HIGH" ? "HIGH" : "MEDIUM",
      };
    })
    .filter(Boolean)
    .slice(0, 8);

  const redFlags = (Array.isArray(raw?.redFlags) ? raw.redFlags : [])
    .filter((item) => item && item.title && item.explanation)
    .slice(0, 5)
    .map((item) => ({
      title: String(item.title),
      explanation: String(item.explanation),
    }));

  const safeNextSteps = (Array.isArray(raw?.safeNextSteps) ? raw.safeNextSteps : [])
    .filter((step) => typeof step === "string" && step.trim())
    .slice(0, 5);

  const checklist = (
    Array.isArray(raw?.beforeYouAct?.verificationChecklist)
      ? raw.beforeYouAct.verificationChecklist
      : []
  )
    .filter((step) => typeof step === "string" && step.trim())
    .slice(0, 4);

  return {
    riskLevel,
    riskScore: numericScore,
    verdictTitle:
      String(raw?.verdictTitle || "").trim() ||
      (riskLevel === "HIGH"
        ? "High Risk — Strong Scam Indicators Found"
        : riskLevel === "MEDIUM"
        ? "Medium Risk — Needs Independent Verification"
        : "Low Risk — No Clear Scam Signs Found"),
    scamCategory: String(raw?.scamCategory || "").trim() || "General Message Check",
    summary:
      String(raw?.summary || "").trim() ||
      "Review the highlights and check the safe steps below before taking action.",
    suspiciousPhrases,
    redFlags,
    safeNextSteps:
      safeNextSteps.length > 0
        ? safeNextSteps
        : [
            "Do not click links or send money until you verify through an official source.",
            "Show this message to a trusted family member or friend if you feel unsure.",
          ],
    beforeYouAct: {
      pauseHeadline:
        String(raw?.beforeYouAct?.pauseHeadline || "").trim() ||
        "Take 10 seconds to pause before acting",
      doNotDo:
        String(raw?.beforeYouAct?.doNotDo || "").trim() ||
        "Do not tap any link, reply with personal details, or send money right now.",
      verificationChecklist:
        checklist.length > 0
          ? checklist
          : [
              "Open the official app or website yourself instead of using any link in this message.",
              "Call the official customer care number printed on your card, bill, or official website.",
              "Check with a trusted family member or friend before replying or paying.",
            ],
    },
  };
}

const HEURISTIC_RULES = [
  {
    id: "short-or-suspicious-link",
    regex: /\b(?:https?:\/\/[^\s]+|(?:bit\.ly|tinyurl\.com|rb\.gy|t\.co|cutt\.ly|is\.gd)\/[^\s]+)/gi,
    weight: 30,
    severity: "HIGH",
    flagTitle: "Unverified or shortened web link",
    flagExplanation:
      "Scammers hide fake websites behind shortened or unfamiliar links to steal logins, card details, or money.",
    phraseReason: "Never tap unverified or shortened links inside unexpected messages.",
    category: "Suspicious Link / Phishing",
  },
  {
    id: "urgency-threat",
    regex: /\b(?:urgent|immediately|within \d+ hours?|blocked today|will be blocked|suspended|frozen|legal action|arrest|police|warrant|disconnected)\b/gi,
    weight: 28,
    severity: "HIGH",
    flagTitle: "Creates panic or fake urgency",
    flagExplanation:
      "Scammers threaten account blocks, legal trouble, or tight deadlines so you rush without checking.",
    phraseReason: "Pressure tactics try to make you act fast before thinking.",
    category: "Urgency & Fear Scam",
  },
  {
    id: "otp-kyc-bank",
    regex: /\b(?:otp|pin|cvv|kyc|pan card|update your pan|aadhaar|bank details|upi pin|verify your account)\b/gi,
    weight: 32,
    severity: "HIGH",
    flagTitle: "Asks for sensitive banking or KYC details",
    flagExplanation:
      "Real banks and government offices never ask for OTPs, PINs, or KYC updates through random message links.",
    phraseReason: "Requests for OTP, PIN, PAN, or KYC are classic signs of banking fraud.",
    category: "Bank / KYC Impersonation",
  },
  {
    id: "upfront-fee-or-payment",
    regex: /\b(?:registration fee|processing fee|clearance fee|customs fee|pay now|send money|upi|pay rs\.?\s*\d+|send rs\.?\s*[\d,]+)\b/gi,
    weight: 28,
    severity: "HIGH",
    flagTitle: "Requests urgent payment or upfront fee",
    flagExplanation:
      "Unexpected requests to send money via UPI or pay an upfront registration or clearance fee are strong warning signs.",
    phraseReason: "Never send money or pay upfront fees before verifying independently.",
    category: "Payment / Fee Request",
  },
  {
    id: "family-emergency-impersonation",
    regex: /\b(?:new number|phone (?:fell|broke|lost)|don't call|do not call|urgent bill|stuck at|upi app is blocked)\b/gi,
    weight: 30,
    severity: "HIGH",
    flagTitle: "Possible family or friend impersonation",
    flagExplanation:
      "Messages from an unfamiliar number claiming an emergency while asking you not to call may be impersonation.",
    phraseReason: "Always call the person back on their old saved number before sending money.",
    category: "Possible Impersonation",
  },
  {
    id: "job-or-prize-bait",
    regex: /\b(?:earn\s+(?:rs\.?|₹|\$)?\s*[\d,]+.*?(?:daily|per day)|work from home|liking youtube videos|selected you|congratulations|you have won|lottery|guaranteed job)\b/gi,
    weight: 30,
    severity: "HIGH",
    flagTitle: "Too-good-to-be-true income or prize promise",
    flagExplanation:
      "Promises of high daily income for tiny tasks or surprise prizes are designed to hook job seekers and everyday users.",
    phraseReason: "Unrealistic easy-money or prize offers are commonly used to lure victims.",
    category: "Fake Job / Prize Scam",
  },
  {
    id: "generic-impersonation",
    regex: /\b(?:dear customer|hr team|customs|sbi bank|hdfc|icici|dhl alert|fedex)\b/gi,
    weight: 14,
    severity: "MEDIUM",
    flagTitle: "Claims to be a well-known bank or brand",
    flagExplanation:
      "Scammers pretend to be trusted banks, HR teams, or delivery companies to gain your trust quickly.",
    phraseReason: "Verify independently that this message really came from this organization.",
    category: "Brand Impersonation",
  },
];

/**
 * Deterministic rule-based fallback when Gemini API key is missing or unreachable.
 * Clearly labeled as non-AI fallback mode so users never receive fake AI claims.
 */
export function analyzeWithRules(message, channel, notice) {
  let score = 0;
  const suspiciousPhrases = [];
  const redFlags = [];
  const seenPhrases = new Set();
  const matchedCategories = [];

  for (const rule of HEURISTIC_RULES) {
    const matches = [...message.matchAll(rule.regex)];
    if (matches.length === 0) continue;

    score += rule.weight;
    matchedCategories.push(rule.category);
    redFlags.push({
      title: rule.flagTitle,
      explanation: rule.flagExplanation,
    });

    for (const match of matches) {
      const phrase = match[0];
      const key = phrase.toLowerCase();
      if (seenPhrases.has(key)) continue;
      seenPhrases.add(key);
      suspiciousPhrases.push({
        phrase,
        reason: rule.phraseReason,
        severity: rule.severity,
      });
    }
  }

  const boundedScore = Math.min(96, Math.max(5, score));
  const riskLevel =
    boundedScore >= 60 ? "HIGH" : boundedScore >= 25 ? "MEDIUM" : "LOW";

  const scamCategory = matchedCategories[0] || (riskLevel === "LOW" ? "Likely Routine Message" : "Needs Manual Check");

  const summary =
    riskLevel === "HIGH"
      ? "Local safety checks noticed multiple warning signs often seen in scams, such as urgency, risky links, impersonation cues, or money/OTP requests. Verify independently before taking any action."
      : riskLevel === "MEDIUM"
      ? "Local safety checks noticed at least one warning sign that could indicate risk. Please verify through an official channel before responding."
      : "Local safety checks did not find common scam patterns in this text, though you should still confirm you know and trust the sender.";

  const safeNextSteps =
    riskLevel === "LOW"
      ? [
          "Still confirm the sender if you were not expecting this message.",
          "Avoid sharing personal passwords, OTPs, or card details over messages.",
        ]
      : [
          "Do not tap any link or reply to the sender.",
          "Delete or block the sender if you verify the message is fake.",
          "If you already shared banking details or paid money, contact your bank immediately and report cyber fraud (1930 in India).",
        ];

  const channelCheck =
    channel === "Email"
      ? "Check the sender's full email address carefully (not just the display name) before trusting it."
      : channel === "WhatsApp"
      ? "Check if this came from an unknown personal phone number instead of a verified official business account."
      : "Open the official company app or call the official number printed on your card instead of replying to this SMS.";

  const sanitized = sanitizeResult(
    {
      riskLevel,
      riskScore: boundedScore,
      verdictTitle:
        riskLevel === "HIGH"
          ? "High Risk — Strong Scam Indicators Found"
          : riskLevel === "MEDIUM"
          ? "Medium Risk — Verify Before Responding"
          : "Low Risk — No Common Scam Patterns Found",
      scamCategory,
      summary,
      suspiciousPhrases,
      redFlags,
      safeNextSteps,
      beforeYouAct: {
        pauseHeadline:
          riskLevel === "LOW"
            ? "Quick check before you reply"
            : "Stop and pause for 10 seconds",
        doNotDo:
          riskLevel === "LOW"
            ? "Do not share passwords, OTPs, or payment information unless you are 100% sure who is asking."
            : "Do not click any link, share an OTP/PIN, or send any money right now.",
        verificationChecklist: [
          channelCheck,
          "Search for the company's official website yourself instead of trusting links in the message.",
          "Ask a trusted family member or friend for a second opinion before taking action.",
        ],
      },
    },
    message
  );

  return {
    ...sanitized,
    analysisMode: "fallback",
    modeNotice: notice,
  };
}

export async function analyzeMessage(message, channel = "SMS") {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return analyzeWithRules(
      message,
      channel,
      "Rule-Based Fallback Mode: GEMINI_API_KEY is not set on the server, so this check used local pattern matching instead of AI."
    );
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: buildPrompt(message, channel) }],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
          responseSchema: RESPONSE_SCHEMA,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      console.error("Gemini API error:", response.status, errorText);
      return analyzeWithRules(
        message,
        channel,
        `Rule-Based Fallback Mode: Gemini AI returned status ${response.status}, so local pattern matching was used instead.`
      );
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      return analyzeWithRules(
        message,
        channel,
        "Rule-Based Fallback Mode: Gemini AI returned an empty response, so local pattern matching was used instead."
      );
    }

    const parsed = JSON.parse(rawText);
    const cleanResult = sanitizeResult(parsed, message);

    return {
      ...cleanResult,
      analysisMode: "gemini",
      modeNotice: `Analyzed securely with Gemini AI (${GEMINI_MODEL}).`,
    };
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return analyzeWithRules(
      message,
      channel,
      "Rule-Based Fallback Mode: Could not reach Gemini AI right now, so local pattern matching was used instead."
    );
  }
}

