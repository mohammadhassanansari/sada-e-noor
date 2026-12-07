"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Sliders, Mic, Music2, Settings2, X } from "lucide-react";
import { UiTheme } from "../types/pedal";

interface OnboardingModalProps {
  open: boolean;
  theme: UiTheme;
  onClose: () => void;
}

const PAGES = [
  {
    step: "1 / 4",
    title: "Knobs, Tap & Echo Loop",
    desc: "E.LEVEL, FEEDBACK aur TIME knobs ko seedha drag karke ghumayein. TAP se tempo set karein aur HOLD se echo loop pakrein.",
    icon: Sliders,
  },
  {
    step: "2 / 4",
    title: "Live Mic & Feedback Safety",
    desc: "Live qirat ya naat ke liye wired earphones ya AUX speaker use karein. Speaker ko mic se door rakhein taaki seeti (howl) na aaye.",
    icon: Mic,
  },
  {
    step: "3 / 4",
    title: "File Echo & 5-Band EQ",
    desc: "Bina mic ke bhi FILE ECHO mein audio clip chala kar echo test karein. EQUALIZER mein NAAT VOICE aur WHERE TO APPLY toggles set karein.",
    icon: Music2,
  },
  {
    step: "4 / 4",
    title: "Single / Dual, Theme & 4 Zubanein",
    desc: "SETTINGS mein Single ya Dual (LONG + SHORT) delay chunein, MARSHALL ya CLASSIC theme badlein, aur Urdu, Hindi, Hinglish ya English select karein.",
    icon: Settings2,
  },
];

export function OnboardingModal({ open, theme, onClose }: OnboardingModalProps) {
  const [pageIdx, setPageIdx] = useState(0);

  if (!open) return null;

  const current = PAGES[pageIdx];
  const Icon = current.icon;
  const isMarshall = theme === "MARSHALL";

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div
        className={`w-full max-w-sm rounded-3xl p-5 border shadow-2xl space-y-4 ${
          isMarshall
            ? "bg-gradient-to-b from-[#241d16] to-[#0f0c09] text-amber-50 border-amber-500/45"
            : "bg-[#19191d] text-zinc-100 border-sky-400/35"
        }`}
      >
        <div className="flex items-center justify-between">
          <span
            className={`text-[11px] font-mono font-bold tracking-widest uppercase ${
              isMarshall ? "text-amber-300" : "text-sky-400"
            }`}
          >
            SADA-E-NOOR GUIDE · {current.step}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="rounded-2xl bg-black/45 border border-white/10 p-4 space-y-3">
          <div
            className={`h-11 w-11 rounded-xl flex items-center justify-center ${
              isMarshall
                ? "bg-amber-400/15 text-amber-300 border border-amber-400/30"
                : "bg-sky-500/15 text-sky-400 border border-sky-400/30"
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold tracking-tight">{current.title}</h2>
          <p className="text-xs sm:text-sm opacity-80 leading-relaxed">
            {current.desc}
          </p>
        </div>

        {/* Page Dots */}
        <div className="flex items-center justify-center gap-2">
          {PAGES.map((p, idx) => (
            <button
              key={p.step}
              type="button"
              onClick={() => setPageIdx(idx)}
              aria-label={`Tip page ${idx + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === pageIdx
                  ? isMarshall
                    ? "w-6 bg-amber-400"
                    : "w-6 bg-sky-400"
                  : "w-2 bg-white/25"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            disabled={pageIdx === 0}
            onClick={() => setPageIdx((i) => Math.max(0, i - 1))}
            className="px-3 py-2 rounded-xl text-xs font-mono font-bold bg-white/10 disabled:opacity-35 flex items-center gap-1 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </button>

          {pageIdx < PAGES.length - 1 ? (
            <button
              type="button"
              onClick={() =>
                setPageIdx((i) => Math.min(PAGES.length - 1, i + 1))
              }
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1 cursor-pointer ${
                isMarshall
                  ? "bg-amber-400 text-zinc-950"
                  : "bg-sky-500 text-white"
              }`}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold cursor-pointer ${
                isMarshall
                  ? "bg-amber-400 text-zinc-950"
                  : "bg-sky-500 text-white"
              }`}
            >
              Start Using
            </button>
          )}
        </div>
      </div>
    </div>
  );
}