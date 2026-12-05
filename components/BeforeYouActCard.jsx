"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  Hand,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";

const CORE_SAFETY_CHECKLIST = [
  "Do not click suspicious links.",
  "Never share OTPs or passwords.",
  "Verify using the official app or phone number.",
  "Contact the person through a known number if impersonation is suspected.",
];

function buildFamilySummary(result) {
  const riskBadge =
    result.riskLevel === "HIGH"
      ? "HIGH RISK"
      : result.riskLevel === "MEDIUM"
      ? "MEDIUM RISK"
      : "LOW RISK";

  const redFlagLines =
    result.redFlags && result.redFlags.length > 0
      ? result.redFlags.map((flag) => `• ${flag.title}: ${flag.explanation}`)
      : ["• No major red flags found, just double-checking before acting."];

  const actionLines = (result.safeNextSteps || [])
    .slice(0, 3)
    .map((step, i) => `${i + 1}. ${step}`);

  return [
    `ScamPause AI Safety Check`,
    `Risk Level: ${riskBadge} (${result.riskScore}/100)`,
    `Assessment: ${result.verdictTitle}`,
    "",
    `What it says in simple English:`,
    `${result.summary}`,
    "",
    `Warning Signs:`,
    ...redFlagLines,
    "",
    `Recommended Next Steps:`,
    ...actionLines,
    "",
    `Can you please help me double-check this before I click, reply, or pay?`,
  ].join("\n");
}

function copyWithTextareaFallback(text) {
  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.position = "fixed";
  helper.style.left = "-9999px";
  helper.style.opacity = "0";
  document.body.appendChild(helper);
  helper.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(helper);
  return ok;
}

export default function BeforeYouActCard({ result, largeText = false }) {
  const [checkedSteps, setCheckedSteps] = useState({});
  const [copied, setCopied] = useState(false);
  const [copyBlocked, setCopyBlocked] = useState(false);
  const [showSharePreview, setShowSharePreview] = useState(false);

  const completedCount = CORE_SAFETY_CHECKLIST.filter(
    (_, idx) => checkedSteps[idx]
  ).length;

  const sharedSummaryText = buildFamilySummary(result);

  function toggleStep(index) {
    setCheckedSteps((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  }

  async function handleCopyFamilyNote() {
    setCopyBlocked(false);
    let didCopy = false;

    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(sharedSummaryText);
        didCopy = true;
      } catch {
        didCopy = false;
      }
    }

    if (!didCopy) {
      try {
        didCopy = copyWithTextareaFallback(sharedSummaryText);
      } catch {
        didCopy = false;
      }
    }

    if (didCopy) {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } else {
      setCopyBlocked(true);
      setShowSharePreview(true);
    }
  }

  return (
    <section
      aria-label="Before You Act"
      className="rounded-2xl border-2 border-blue-500/50 bg-[#0e1b36] p-6 sm:p-7 shadow-xl shadow-black/40"
    >
      {/* Prominent Header + Family Share Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="rounded-2xl bg-blue-600 p-3 text-white shrink-0 shadow-md shadow-blue-950/60">
            <Hand className="w-6 h-6" />
          </div>
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-300 bg-blue-500/15 border border-blue-500/30 px-2.5 py-0.5 rounded-full">
              Before You Act
            </span>
            <h3
              className={`mt-1.5 font-bold text-white ${
                largeText ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
              }`}
            >
              {result?.beforeYouAct?.pauseHeadline ||
                "Pause and verify before taking any action"}
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyFamilyNote}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 min-h-[48px] text-sm font-bold transition cursor-pointer shadow-sm ${
              copied
                ? "bg-emerald-600 border border-emerald-400 text-white"
                : "bg-blue-600 hover:bg-blue-500 border border-blue-400/50 text-white"
            }`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 shrink-0" />
                <span>Copied — Ready to Share</span>
              </>
            ) : (
              <>
                <Users className="w-4 h-4 shrink-0" />
                <span>Share With Family</span>
                <Copy className="w-3.5 h-3.5 opacity-80 shrink-0" />
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowSharePreview((prev) => !prev)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-[#081123] hover:border-slate-500 px-3.5 py-3 min-h-[48px] text-xs font-semibold text-slate-300 transition cursor-pointer"
          >
            {showSharePreview ? (
              <>
                <EyeOff className="w-4 h-4" />
                <span>Hide Preview</span>
              </>
            ) : (
              <>
                <Eye className="w-4 h-4" />
                <span>Preview Share Note</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Share Preview Box */}
      {showSharePreview && (
        <div className="mt-4 rounded-xl border border-slate-700 bg-[#081123] p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-300 mb-2">
            {copyBlocked
              ? "Automatic copy was blocked by your browser — select and copy this summary:"
              : "Family-friendly summary (ready for WhatsApp or SMS)"}
          </p>
          <pre className="whitespace-pre-wrap break-words font-sans text-sm text-slate-200 leading-relaxed select-all">
            {sharedSummaryText}
          </pre>
        </div>
      )}

      {/* Do Not Do Warning Box */}
      <div className="mt-5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-rose-300">
            Immediate Pause Rule
          </p>
          <p
            className={`mt-1 font-medium text-rose-100 leading-relaxed ${
              largeText ? "text-lg" : "text-base"
            }`}
          >
            {result?.beforeYouAct?.doNotDo ||
              "Do not tap links, share OTPs, or transfer money until you confirm through an official source."}
          </p>
        </div>
      </div>

      {/* Core 4-Item Interactive Safety Checklist */}
      <div className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <p
            className={`font-semibold text-white ${
              largeText ? "text-lg" : "text-sm sm:text-base"
            }`}
          >
            Safety Checklist — verify before clicking, replying, or paying:
          </p>
          <span className="text-xs font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 rounded-full">
            {completedCount} of {CORE_SAFETY_CHECKLIST.length} checked
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {CORE_SAFETY_CHECKLIST.map((step, index) => {
            const isChecked = Boolean(checkedSteps[index]);
            return (
              <button
                key={index}
                type="button"
                onClick={() => toggleStep(index)}
                className={`w-full text-left rounded-xl border p-4 min-h-[56px] flex items-start gap-3 transition cursor-pointer ${
                  isChecked
                    ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-100"
                    : "bg-[#081123] border-slate-700/80 hover:border-blue-500/60 text-slate-100"
                }`}
              >
                <span
                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition ${
                    isChecked
                      ? "bg-emerald-500 border-emerald-400 text-slate-950"
                      : "border-slate-500 bg-slate-900"
                  }`}
                >
                  {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </span>
                <span
                  className={`leading-snug ${largeText ? "text-lg" : "text-sm"} ${
                    isChecked ? "line-through opacity-80" : "font-medium"
                  }`}
                >
                  {step}
                </span>
              </button>
            );
          })}
        </div>

        {completedCount === CORE_SAFETY_CHECKLIST.length && (
          <div className="mt-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 px-4 py-3 flex items-center gap-2.5 text-emerald-200 text-sm font-medium">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>
              All safety checks completed. If anything still feels uncertain,
              ignore the message or ask a trusted family member.
            </span>
          </div>
        )}
      </div>

      {/* Emergency Support Line */}
      <div className="mt-5 pt-4 border-t border-slate-800 flex items-start gap-2.5 text-slate-300">
        <PhoneCall className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
        <p className={largeText ? "text-sm leading-relaxed" : "text-xs leading-relaxed"}>
          <strong className="text-white">
            Already shared an OTP, clicked a link, or sent money?
          </strong>{" "}
          Call your bank&apos;s official helpline right away to block your card
          or account, and report cyber fraud (in India, call{" "}
          <strong className="text-emerald-300">1930</strong> or visit{" "}
          <span className="underline text-blue-300">cybercrime.gov.in</span>).
        </p>
      </div>
    </section>
  );
}
