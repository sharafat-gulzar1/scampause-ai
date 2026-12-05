"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  Loader2,
  Lock,
  Mail,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Type,
} from "lucide-react";
import AnalysisResult from "@/components/AnalysisResult";
import ScamPauseLogo from "@/components/ScamPauseLogo";
import { SAMPLE_MESSAGES } from "@/lib/sampleMessages";

const CHANNELS = [
  { id: "SMS", label: "SMS", Icon: Smartphone },
  { id: "WhatsApp", label: "WhatsApp", Icon: MessageSquare },
  { id: "Email", label: "Email", Icon: Mail },
];

export default function HomePage() {
  const [message, setMessage] = useState("");
  const [channel, setChannel] = useState("SMS");
  const [largeText, setLargeText] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [analyzedMessage, setAnalyzedMessage] = useState("");
  const [resultId, setResultId] = useState(0);

  const resultRef = useRef(null);

  async function handleAnalyze(event) {
    event?.preventDefault();
    const trimmed = message.trim();

    if (!trimmed) {
      setError("Please paste a suspicious message or select a sample scenario first.");
      return;
    }

    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: trimmed,
          channel,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data?.error || "Unable to analyze that message. Please try again.");
        return;
      }

      setResult(data);
      setAnalyzedMessage(trimmed);
      setResultId((prev) => prev + 1);

      setTimeout(() => {
        resultRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    } catch {
      setError(
        "Unable to reach the analysis service. Please verify your connection and try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleSelectSample(sample) {
    setMessage(sample.text);
    setChannel(sample.channel);
    setError("");
    setResult(null);
  }

  function handleClear() {
    setMessage("");
    setError("");
    setResult(null);
    setAnalyzedMessage("");
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#060d1f] text-slate-100">
      {/* Top Bar */}
      <header className="border-b border-slate-800/90 bg-[#081126]/95 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <ScamPauseLogo className="w-10 h-10 shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg sm:text-xl tracking-tight text-white">
                  ScamPause AI
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded-full">
                  <ShieldCheck className="w-3 h-3" />
                  Fraud Shield
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Message Risk &amp; Verification Assistant
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLargeText((prev) => !prev)}
            aria-pressed={largeText}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold transition cursor-pointer ${
              largeText
                ? "bg-blue-600 border-blue-500 text-white shadow-sm shadow-blue-950"
                : "bg-[#0e1a33] border-slate-700 text-slate-200 hover:border-blue-500/60 hover:text-white"
            }`}
          >
            <Type className="w-4 h-4 shrink-0" />
            <span>{largeText ? "Large Text: ON" : "Large Text"}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Hero */}
        <section className="max-w-3xl mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300 mb-4">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Built for everyday digital safety
          </div>
          <h1
            className={`font-bold tracking-tight text-white ${
              largeText
                ? "text-4xl sm:text-5xl leading-tight"
                : "text-3xl sm:text-4xl leading-tight"
            }`}
          >
            Stop. Think. Verify.
          </h1>
          <p
            className={`mt-2.5 text-slate-300 leading-relaxed ${
              largeText ? "text-xl" : "text-base sm:text-lg"
            }`}
          >
            Your AI-powered shield against online scams.
          </p>
        </section>

        {/* Analyzer Card */}
        <form
          onSubmit={handleAnalyze}
          className="rounded-2xl border border-slate-800 bg-[#0c172d] p-5 sm:p-7 shadow-xl shadow-black/30"
        >
          {/* Channel Selector */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-slate-200 mb-2.5">
              Message Source
            </label>
            <div className="grid grid-cols-3 sm:inline-flex gap-2.5">
              {CHANNELS.map(({ id, label, Icon }) => {
                const active = channel === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setChannel(id)}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 min-h-[44px] text-sm font-semibold transition cursor-pointer ${
                      active
                        ? "bg-blue-600 border-blue-500 text-white shadow-sm shadow-blue-950"
                        : "bg-[#081123] border-slate-700/80 text-slate-300 hover:border-slate-500 hover:text-white"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sample Messages */}
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
              Try a sample scenario
            </p>
            <div className="flex flex-wrap gap-2.5">
              {SAMPLE_MESSAGES.map((sample) => {
                const isSelected = message === sample.text;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSelectSample(sample)}
                    className={`rounded-xl border px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm font-medium transition cursor-pointer ${
                      isSelected
                        ? "bg-blue-500/20 border-blue-400 text-blue-200"
                        : "bg-[#081123] border-slate-700/80 text-slate-200 hover:border-blue-500/60 hover:bg-[#0e1c38]"
                    }`}
                  >
                    {sample.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Message Input Area */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <label
                htmlFor="suspicious-message"
                className="block text-sm font-semibold text-slate-200"
              >
                Paste the suspicious SMS, WhatsApp message, or email
              </label>
              <span className="text-xs font-mono text-slate-400 shrink-0">
                {message.length} / 4000
              </span>
            </div>

            <textarea
              id="suspicious-message"
              rows={5}
              maxLength={4000}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (error) setError("");
              }}
              placeholder="Paste the full message text here (for example: an urgent bank alert, unexpected job offer, or unknown delivery link)..."
              className={`w-full rounded-xl border border-slate-700 bg-[#081123] p-4 text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition ${
                largeText ? "text-lg leading-7" : "text-base leading-6"
              }`}
            />
          </div>

          {/* Privacy Note */}
          <div className="mt-3.5 rounded-xl border border-slate-800 bg-[#081123]/80 px-3.5 py-2.5 flex items-start gap-2.5 text-slate-300">
            <Lock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <p className={largeText ? "text-sm leading-relaxed" : "text-xs leading-relaxed"}>
              <strong className="text-slate-100">Privacy reminder:</strong>{" "}
              Never paste your passwords, OTPs, PINs, card numbers, or private
              banking credentials into any tool.
            </p>
          </div>

          {/* Error Banner */}
          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3.5 flex items-start gap-3 text-sm font-medium text-rose-200"
            >
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800/70 px-7 py-3.5 min-h-[52px] text-base font-bold text-white shadow-md shadow-blue-950/60 transition cursor-pointer disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Analyzing Message...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  <span>Analyze Message</span>
                </>
              )}
            </button>

            {message && (
              <button
                type="button"
                onClick={handleClear}
                disabled={isLoading}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-[#081123] hover:border-slate-500 hover:text-white px-5 py-3 min-h-[48px] text-sm font-semibold text-slate-300 transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Clear</span>
              </button>
            )}
          </div>

          {/* Loading State Card */}
          {isLoading && (
            <div className="mt-5 rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3.5 flex items-center gap-3 text-sm text-blue-200">
              <Loader2 className="w-4 h-4 text-blue-400 animate-spin shrink-0" />
              <span>
                Checking for urgency traps, suspicious links, and impersonation
                cues...
              </span>
            </div>
          )}
        </form>

        {/* Results Section */}
        <div ref={resultRef}>
          <AnalysisResult
            result={result}
            analyzedMessage={analyzedMessage}
            resultId={resultId}
            largeText={largeText}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/90 bg-[#081126] mt-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2">
          <span>ScamPause AI — Stop. Think. Verify.</span>
          <span>
            This tool assists your judgment; always confirm through official
            apps or known phone numbers.
          </span>
        </div>
      </footer>
    </div>
  );
}
