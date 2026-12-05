import { describe, it, expect } from "vitest";
import { analyzeWithRules } from "../lib/scamAnalyzer";

describe("analyzeWithRules", () => {
  it("detects OTP and payment-related warning signs", () => {
    const result = analyzeWithRules(
      "Your bank account is blocked. Share your OTP and UPI PIN immediately.",
      "SMS",
      "Test fallback"
    );

    expect(result.riskLevel).toBe("HIGH");
    expect(result.riskScore).toBeGreaterThanOrEqual(60);
    expect(result.analysisMode).toBe("fallback");
    expect(result.suspiciousPhrases.length).toBeGreaterThan(0);
  });

  it("returns a low-risk result for an ordinary message", () => {
    const result = analyzeWithRules(
      "Hi, your appointment is confirmed for tomorrow.",
      "SMS",
      "Test fallback"
    );

    expect(result.riskLevel).toBe("LOW");
    expect(result.analysisMode).toBe("fallback");
  });

  it("detects urgency and possible brand impersonation", () => {
    const result = analyzeWithRules(
      "Dear customer, your account is suspended immediately.",
      "SMS",
      "Test fallback"
    );

    expect(result.riskLevel).toBe("MEDIUM");
    expect(result.redFlags.length).toBeGreaterThan(0);
  });

  it("uses the correct verification advice for WhatsApp", () => {
    const result = analyzeWithRules(
      "Hello, your appointment is confirmed.",
      "WhatsApp",
      "Test fallback"
    );

    expect(
      result.beforeYouAct.verificationChecklist.some(
        (item) => item.includes("unknown personal phone number")
      )
    ).toBe(true);
  });

  it("uses the correct verification advice for Email", () => {
    const result = analyzeWithRules(
      "Hello, your appointment is confirmed.",
      "Email",
      "Test fallback"
    );

    expect(
      result.beforeYouAct.verificationChecklist.some(
        (item) => item.includes("full email address")
      )
    ).toBe(true);
  });

  it("includes the fallback notice", () => {
    const result = analyzeWithRules(
      "Hello, how are you?",
      "SMS",
      "Test fallback notice"
    );

    expect(result.modeNotice).toBe("Test fallback notice");
  });
});
