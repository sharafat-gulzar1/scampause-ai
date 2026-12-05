"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";

/**
 * Splits the original message into normal text and highlighted scam-phrase segments.
 */
function buildMessageSegments(message, suspiciousPhrases) {
  if (!suspiciousPhrases || suspiciousPhrases.length === 0) {
    return [{ text: message, match: null }];
  }

  const lowerMessage = message.toLowerCase();
  const matches = [];

  for (const item of suspiciousPhrases) {
    const phrase = item.phrase?.trim();
    if (!phrase) continue;

    const lowerPhrase = phrase.toLowerCase();
    let searchFrom = 0;

    while (searchFrom < lowerMessage.length) {
      const start = lowerMessage.indexOf(lowerPhrase, searchFrom);
      if (start === -1) break;
      const end = start + phrase.length;

      const overlaps = matches.some(
        (existing) => start < existing.end && end > existing.start
      );
      if (!overlaps) {
        matches.push({ start, end, item });
      }
      searchFrom = end;
    }
  }

  matches.sort((a, b) => a.start - b.start);

  const segments = [];
  let cursor = 0;

  for (const m of matches) {
    if (m.start > cursor) {
      segments.push({ text: message.slice(cursor, m.start), match: null });
    }
    segments.push({ text: message.slice(m.start, m.end), match: m.item });
    cursor = m.end;
  }

  if (cursor < message.length) {
    segments.push({ text: message.slice(cursor), match: null });
  }

  return segments;
}

export default function HighlightedMessage({
  message,
  suspiciousPhrases = [],
  largeText = false,
}) {
  const segments = buildMessageSegments(message, suspiciousPhrases);
  const firstMatch = segments.find((seg) => seg.match)?.match || null;
  const [selectedPhrase, setSelectedPhrase] = useState(firstMatch);

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#0c172d] p-5 sm:p-6 shadow-lg shadow-black/30">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <h3
          className={`font-semibold text-white ${
            largeText ? "text-xl" : "text-base"
          }`}
        >
          Suspicious Phrases
        </h3>
        {suspiciousPhrases.length > 0 ? (
          <span className="text-xs font-medium text-blue-200 bg-blue-500/15 border border-blue-500/30 px-2.5 py-1 rounded-full">
            Tap any highlight for details
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" />
            No risky phrases flagged
          </span>
        )}
      </div>

      <div
        className={`rounded-xl bg-[#081123] border border-slate-800 p-4 text-slate-200 whitespace-pre-wrap break-words ${
          largeText ? "text-lg leading-8" : "text-base leading-7"
        }`}
      >
        {segments.map((segment, index) => {
          if (!segment.match) {
            return <span key={index}>{segment.text}</span>;
          }

          const isSelected =
            selectedPhrase?.phrase.toLowerCase() ===
            segment.match.phrase.toLowerCase();
          const isHigh = segment.match.severity === "HIGH";

          return (
            <button
              key={index}
              type="button"
              onClick={() => setSelectedPhrase(segment.match)}
              className={`inline text-left rounded-md px-1.5 py-0.5 mx-0.5 font-semibold border transition cursor-pointer break-all sm:break-words ${
                isHigh
                  ? "bg-rose-500/20 text-rose-200 border-rose-500/40 hover:bg-rose-500/30"
                  : "bg-amber-500/20 text-amber-200 border-amber-500/40 hover:bg-amber-500/30"
              } ${
                isSelected ? "ring-2 ring-blue-400 ring-offset-1 ring-offset-[#081123]" : ""
              }`}
            >
              {segment.text}
            </button>
          );
        })}
      </div>

      {selectedPhrase && (
        <div
          className={`mt-4 rounded-xl border p-4 flex items-start gap-3 ${
            selectedPhrase.severity === "HIGH"
              ? "bg-rose-500/10 border-rose-500/35 text-rose-100"
              : "bg-amber-500/10 border-amber-500/35 text-amber-100"
          }`}
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-current" />
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide opacity-85 break-words">
              Flagged phrase: &ldquo;{selectedPhrase.phrase}&rdquo;
            </p>
            <p className={`mt-1 leading-relaxed ${largeText ? "text-lg" : "text-sm"}`}>
              {selectedPhrase.reason}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
