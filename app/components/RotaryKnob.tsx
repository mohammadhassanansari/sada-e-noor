"use client";

import React, { useRef } from "react";
import { UiTheme } from "../types/pedal";

interface RotaryKnobProps {
  label: string;
  readout: string;
  min: number;
  max: number;
  step: number;
  value: number;
  theme: UiTheme;
  onChange: (val: number) => void;
}

export function RotaryKnob({
  label,
  readout,
  min,
  max,
  step,
  value,
  theme,
  onChange,
}: RotaryKnobProps) {
  const dragStartRef = useRef<{ y: number; x: number; startVal: number } | null>(
    null
  );

  const ratio = Math.min(1, Math.max(0, (value - min) / (max - min)));
  const angle = -135 + ratio * 270;

  const clampAndStep = (raw: number) => {
    const clamped = Math.min(max, Math.max(min, raw));
    const stepped = Math.round(clamped / step) * step;
    return Number(Math.min(max, Math.max(min, stepped)).toFixed(4));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { y: e.clientY, x: e.clientX, startVal: value };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dy = dragStartRef.current.y - e.clientY;
    const dx = e.clientX - dragStartRef.current.x;
    const deltaPx = dy + dx * 0.65;
    const nextVal =
      dragStartRef.current.startVal + (deltaPx / 125) * (max - min);
    onChange(clampAndStep(nextVal));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragStartRef.current = null;
  };

  const isMarshall = theme === "MARSHALL";

  return (
    <div className="flex flex-col items-center min-w-0 select-none">
      <span
        className={`text-[9px] sm:text-[10px] font-bold tracking-[0.12em] uppercase truncate max-w-full ${
          isMarshall ? "text-[#ecc972]" : "text-zinc-100"
        }`}
      >
        {label}
      </span>

      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowRight") {
            e.preventDefault();
            onChange(clampAndStep(value + step));
          } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
            e.preventDefault();
            onChange(clampAndStep(value - step));
          }
        }}
        className={`relative mt-2 h-13 w-13 sm:h-16 sm:w-16 rounded-full p-[2.5px] touch-none cursor-ns-resize transition-transform active:scale-[0.98] ${
          isMarshall
            ? "bg-gradient-to-b from-[#fbe29f] via-[#c79232] to-[#56370c] shadow-[0_10px_18px_rgba(0,0,0,0.92),0_3px_0_#311f06]"
            : "bg-gradient-to-b from-[#7ad6ff] via-[#1c92e6] to-[#0a4685] shadow-[0_9px_16px_rgba(0,0,0,0.85),0_3px_0_#062342]"
        }`}
      >
        <div
          className={`relative h-full w-full rounded-full flex items-center justify-center ${
            isMarshall
              ? "bg-gradient-to-br from-[#3a3026] via-[#171310] to-[#090807] border border-amber-300/35 shadow-[inset_0_3px_6px_rgba(255,232,175,0.25),inset_0_-5px_10px_rgba(0,0,0,0.95)]"
              : "bg-gradient-to-b from-[#54c1ff] via-[#1f95ea] to-[#0e5ea8] border border-sky-200/55 shadow-[inset_0_3px_6px_rgba(255,255,255,0.6),inset_0_-5px_8px_rgba(3,24,54,0.78)]"
          }`}
        >
          <div
            className="h-full w-full rounded-full flex items-start justify-center pt-1.5"
            style={{ transform: `rotate(${angle}deg)` }}
          >
            <span
              className={`h-3.5 sm:h-4 w-1 rounded-full ${
                isMarshall
                  ? "bg-gradient-to-b from-[#fff6d6] to-[#eab308] shadow-[0_0_8px_rgba(250,204,21,0.9)]"
                  : "bg-zinc-950 shadow-[0_0_2px_rgba(255,255,255,0.35)]"
              }`}
            />
          </div>
          <div className="pointer-events-none absolute inset-2 rounded-full border border-white/15" />
        </div>
      </div>

      <div className="mt-1.5 flex items-center gap-1 max-w-full">
        <span
          className={`h-1.5 w-1.5 rounded-full shrink-0 ${
            isMarshall ? "bg-amber-400" : "bg-sky-400"
          }`}
        />
        <span
          className={`text-[10px] sm:text-[11px] font-mono tabular-nums font-semibold truncate ${
            isMarshall ? "text-amber-200/95" : "text-zinc-200"
          }`}
        >
          {readout}
        </span>
      </div>
    </div>
  );
}