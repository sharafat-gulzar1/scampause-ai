"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import HighlightedMessage from "./HighlightedMessage";
import BeforeYouActCard from "./BeforeYouActCard";

const RISK_STYLES = {
  HIGH: {
    wrapper: "border-rose-500/45 bg-[#190f1d]",
    badge: "bg-rose-600 text-white",
    scoreBox: "border-rose-500/40 bg-rose-950/50",
    scoreText: "text-rose-300",
    bar: "bg-rose-500",
    label: "HIGH RISK",
    Icon: ShieldAlert,
  },
  MEDIUM: {
    wrapper: "border-amber-500/45 bg-[#19150d]",
    badge: "bg-amber-500 text-slate-950",
    scoreBox: "border-amber-500/40 bg-amber-950/40",
    scoreText: "text-amber-300",
    bar: "bg-amber-400",
    label: "MEDIUM RISK",
    Icon: AlertTriangle,
  },
  LOW: {
    wrapper: "border-emerald-500/45 bg-[#0b1c1c]",
    badge: "bg-emerald-500 text-slate-950",
    scoreBox: "border-emerald-500/40 bg-emerald-950/40",
    scoreText: "text-emerald-300",
    bar: "bg-emerald-400",
    label: "LOW RISK",
    Icon: ShieldCheck,
  },
};

export default function AnalysisResult({
  result,
  analyzedMessage,
  resultId,
  largeText = false,
}) {
  if (!result) return null;

  const style = RISK_STYLES[result.riskLevel] || RISK_STYLES.MEDIUM;
  const RiskIcon = style.Icon;
  const isGemini = result.analysisMode === "gemini";

  return (
    <div className="space-y-6 mt-8">
      {/* Honest Engine Mode Banner */}
      <div
        className={`rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm ${
          isGemini
            ? "border-blue-500/30 bg-blue-500/10 text-blue-100"
            : "border-amber-500/40 bg-amber-500/10 text-amber-100"
        }`}
      >
        <div className="flex items-center gap-2 font-semibold">
          {isGemini ? (
            <>
              <Sparkles className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Gemini AI Analysis</span>
            </>
          ) : (
            <>
              <Cpu className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Rule-Based Fallback Mode (Not AI)</span>
            </>
          )}
        </div>
        <p className="text-xs sm:text-sm text-slate-300">{result.modeNotice}</p>
      </div>

      {/* Main Risk Verdict & Large Score Card */}
      <section
        aria-label="Risk Assessment"
        className={`rounded-2xl border-2 p-5 sm:p-7 shadow-xl shadow-black/30 ${style.wrapper}`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className={`rounded-2xl p-3.5 shrink-0 ${style.badge}`}>
              <RiskIcon className="w-8 h-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full ${style.badge}`}
                >
                  {style.label}
                </span>
                <span className="text-xs font-semibold bg-slate-900/90 text-slate-200 px-3 py-1 rounded-full border border-slate-700">
                  {result.scamCategory}
                </span>
              </div>
              <h2
                className={`mt-2.5 font-bold text-white ${
                  largeText ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
                }`}
              >
                {result.verdictTitle}
              </h2>
            </div>
          </div>

          {/* Large Visually Clear Risk Score */}
          <div
            className={`rounded-2xl border px-5 py-4 min-w-[180px] shrink-0 ${style.scoreBox}`}
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Risk Score
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className={`text-4xl sm:text-5xl font-extrabold tracking-tight ${style.scoreText}`}>
                {result.riskScore}
              </span>
              <span className="text-base font-semibold text-slate-400">
                / 100
              </span>
            </div>
            <div
              className="mt-2.5 h-2.5 w-full rounded-full bg-slate-800 overflow-hidden"
              role="progressbar"
              aria-valuenow={result.riskScore}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Risk score"
            >
              <div
                className={`h-full rounded-full transition-all ${style.bar}`}
                style={{ width: `${result.riskScore}%` }}
              />
            </div>
          </div>
        </div>

        {/* Short Simple-English Explanation */}
        <div className="mt-5 pt-5 border-t border-white/10">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Simple explanation
          </p>
          <p
            className={`text-slate-100 leading-relaxed ${
              largeText ? "text-lg" : "text-base"
            }`}
          >
            {result.summary}
          </p>
        </div>
      </section>

      {/* Highlighted Message + Red Flags & Recommended Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <HighlightedMessage
          key={`highlight-${resultId}`}
          message={analyzedMessage}
          suspiciousPhrases={result.suspiciousPhrases}
          largeText={largeText}
        />

        <div className="space-y-6">
          {/* Red Flags Bullet List */}
          <div className="rounded-2xl border border-slate-800 bg-[#0c172d] p-5 sm:p-6 shadow-lg shadow-black/30">
            <h3
              className={`font-semibold text-white mb-3.5 ${
                largeText ? "text-xl" : "text-base"
              }`}
            >
              Red Flags Found
            </h3>

            {result.redFlags && result.redFlags.length > 0 ? (
              <ul className="space-y-3">
                {result.redFlags.map((flag, idx) => (
                  <li
                    key={idx}
                    className="rounded-xl border border-slate-800 bg-[#081123] p-4 flex items-start gap-3"
                  >
                    <span
                      className="mt-2 w-2 h-2 rounded-full bg-blue-400 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <p
                        className={`font-semibold text-slate-100 ${
                          largeText ? "text-lg" : "text-sm"
                        }`}
                      >
                        {flag.title}
                      </p>
                      <p
                        className={`mt-1 text-slate-300 leading-relaxed ${
                          largeText ? "text-base" : "text-sm"
                        }`}
                      >
                        {flag.explanation}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-start gap-3 text-emerald-100">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-400" />
                <p className={largeText ? "text-base" : "text-sm"}>
                  No common scam red flags were detected in this message. Still,
                  only respond if you recognize and trust the sender.
                </p>
              </div>
            )}
          </div>

          {/* Recommended Actions */}
          <div className="rounded-2xl border border-slate-800 bg-[#0c172d] p-5 sm:p-6 shadow-lg shadow-black/30">
            <h3
              className={`font-semibold text-white mb-3.5 ${
                largeText ? "text-xl" : "text-base"
              }`}
            >
              What should you do now?
            </h3>
            <ul className="space-y-3">
              {(result.safeNextSteps || []).map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-slate-200"
                >
                  <span className="mt-0.5 w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span
                    className={`leading-relaxed ${
                      largeText ? "text-lg" : "text-sm"
                    }`}
                  >
                    {step}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Prominent Before You Act & Family Sharing Card */}
      <BeforeYouActCard
        key={`pause-${resultId}`}
        result={result}
        largeText={largeText}
      />
    </div>
  );
}
