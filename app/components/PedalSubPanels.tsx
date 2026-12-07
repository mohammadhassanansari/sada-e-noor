"use client";

import React, { useRef, useState } from "react";
import { EQ_FREQUENCIES, EQ_PRESETS, GITHUB_URL, LANGUAGES } from "../constants/pedal";
import { UI_STRINGS } from "../i18n";
import {
  AudioInputOption,
  BottomTab,
  DelayRouting,
  EqPresetKey,
  LangMode,
  PedalPreset,
  UiTheme,
} from "../types/pedal";

interface PedalSubPanelsProps {
  activeTab: BottomTab;
  lang: LangMode;
  theme: UiTheme;
  routing: DelayRouting;
  onRoutingChange: (r: DelayRouting) => void;
  micActive: boolean;
  inputLevel: number;
  inputDevices: AudioInputOption[];
  selectedDeviceId: string;
  onSelectDevice: (id: string) => void;
  onToggleMic: () => void;
  isRecording: boolean;
  recordedUrl: string | null;
  onToggleRecord: () => void;
  fileName: string | null;
  filePlaying: boolean;
  fileRepeat: boolean;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onToggleFileRepeat: () => void;
  onToggleFilePlayback: () => void;
  allPresets: PedalPreset[];
  customPresetIds: string[];
  newPresetName: string;
  onNewPresetNameChange: (val: string) => void;
  onApplyPreset: (p: PedalPreset) => void;
  onSavePreset: () => void;
  onDeletePreset: (id: string) => void;
  onImportPreset: (rawText: string) => boolean;
  eqBands: number[];
  activeEqPreset: EqPresetKey;
  eqLiveMic: boolean;
  eqFileEcho: boolean;
  onBandChange: (idx: number, val: number) => void;
  onApplyEqPreset: (key: EqPresetKey) => void;
  onToggleEqLiveMic: () => void;
  onToggleEqFileEcho: () => void;
  micBoostDb: number;
  outputBoostDb: number;
  limiterOn: boolean;
  onThemeToggle: () => void;
  onLangChange: (l: LangMode) => void;
  onMicBoostChange: (val: number) => void;
  onOutputBoostChange: (val: number) => void;
  onLimiterToggle: () => void;
  onResetDefaults: () => void;
}

export function PedalSubPanels(props: PedalSubPanelsProps) {
  const { activeTab, lang, theme } = props;
  const isMarshall = theme === "MARSHALL";
  const isObsidian = theme === "OBSIDIAN";
  const t = UI_STRINGS[lang];

  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [presetNotice, setPresetNotice] = useState<string | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const longPressTimerRef = useRef<number | null>(null);
  const longPressTriggeredRef = useRef(false);

  const showNotice = (msg: string) => {
    setPresetNotice(msg);
    window.setTimeout(() => {
      setPresetNotice((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  const clearLongPress = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handlePresetPointerDown = (presetId: string) => {
    longPressTriggeredRef.current = false;
    clearLongPress();
    longPressTimerRef.current = window.setTimeout(() => {
      longPressTriggeredRef.current = true;
      setSelectedPresetId(presetId);
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        try {
          navigator.vibrate(20);
        } catch {
          // Ignore vibrate errors
        }
      }
    }, 480);
  };

  const handlePresetClick = (preset: PedalPreset) => {
    if (longPressTriggeredRef.current) {
      longPressTriggeredRef.current = false;
      return;
    }
    if (selectedPresetId === preset.id) {
      setSelectedPresetId(null);
    }
    props.onApplyPreset(preset);
    showNotice(`Loaded: ${preset.name}`);
  };

  const handleSharePreset = async (preset: PedalPreset) => {
    const payload = JSON.stringify({
      sadaENoorPreset: 1,
      name: preset.name,
      mode: preset.mode,
      routing: preset.routing,
      delayTimeMs: preset.delayTimeMs,
      feedback: preset.feedback,
      eLevel: preset.eLevel,
      pingPong: preset.pingPong,
      micBoostDb: preset.micBoostDb,
      outputBoostDb: preset.outputBoostDb,
      eqBands: preset.eqBands,
      eqLiveMic: preset.eqLiveMic,
      eqFileEcho: preset.eqFileEcho,
    });

    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({
          title: `Sada-e-Noor Preset: ${preset.name}`,
          text: payload,
        });
        showNotice("Shared!");
        return;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
    }

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(payload);
        showNotice("Preset copied!");
        return;
      }
    } catch {
      // Fallback below
    }

    showNotice("Copy failed");
  };

  const handleDeletePreset = (id: string, name: string) => {
    props.onDeletePreset(id);
    if (selectedPresetId === id) {
      setSelectedPresetId(null);
    }
    showNotice(`Deleted: ${name}`);
  };

  const handleImportSubmit = () => {
    const ok = props.onImportPreset(importText);
    if (ok) {
      setImportText("");
      setImportOpen(false);
      showNotice("Preset imported!");
    } else {
      showNotice("Invalid preset code");
    }
  };

  const langTypography =
    lang === "URDU"
      ? "font-urdu-noori"
      : lang === "HINDI"
      ? "font-[var(--font-hindi)] text-xs leading-snug"
      : "font-[var(--font-sans)] text-xs leading-snug";

  const panelSurface = isMarshall
    ? "bg-gradient-to-b from-[#13100d] to-[#0a0908] text-amber-50 border-amber-500/30 shadow-[inset_0_3px_10px_rgba(0,0,0,0.92)]"
    : isObsidian
    ? "bg-gradient-to-b from-[#15171c] to-[#0b0c0f] text-zinc-100 border-zinc-500/30 shadow-[inset_0_3px_10px_rgba(0,0,0,0.95)]"
    : "bg-white text-zinc-900 border-stone-300 shadow-[inset_0_1px_3px_rgba(0,0,0,0.06)]";

  const mutedBox = isMarshall
    ? "bg-black/50 border-white/10 text-amber-100"
    : isObsidian
    ? "bg-zinc-900/85 border-zinc-700/60 text-zinc-100"
    : "bg-stone-100 border-stone-300 text-zinc-900";

  const accentText = isMarshall
    ? "text-[#f3d179]"
    : isObsidian
    ? "text-zinc-200"
    : "text-[#1d5bd6]";

  const accentFill = isMarshall
    ? "bg-amber-400"
    : isObsidian
    ? "bg-zinc-200"
    : "bg-[#1d5bd6]";

  const accentRange = isMarshall
    ? "accent-amber-400"
    : isObsidian
    ? "accent-zinc-200"
    : "accent-[#1d5bd6]";

  const primaryBtn = isMarshall
    ? "bg-gradient-to-b from-[#f5d485] to-[#c7932c] text-[#14110c] border-[#ffe7a3]/70"
    : isObsidian
    ? "bg-gradient-to-b from-[#f4f4f5] to-[#a1a1aa] text-zinc-950 border-white/70"
    : "bg-gradient-to-b from-[#2b74f5] to-[#174ec2] text-white border-blue-300/50";

  return (
    <div
      dir="ltr"
      className={`rounded-xl p-2.5 sm:p-3 border space-y-2 min-w-0 ${langTypography} ${panelSurface}`}
    >
      {activeTab === "LIVE MIC" && (
        <>
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="opacity-75">{t.inputLevel}</span>
            <span className={`font-mono font-bold ${accentText}`}>
              {props.inputLevel}%
            </span>
          </div>

          <div
            className={`h-1.5 w-full rounded-full overflow-hidden border ${
              isMarshall || isObsidian
                ? "bg-black/70 border-white/10"
                : "bg-stone-200 border-stone-300"
            }`}
          >
            <div
              className={`h-full transition-all duration-75 ${
                isMarshall
                  ? "bg-gradient-to-r from-emerald-400 via-[#f3d179] to-rose-500"
                  : isObsidian
                  ? "bg-gradient-to-r from-zinc-500 via-white to-rose-400"
                  : "bg-gradient-to-r from-emerald-500 via-[#1d5bd6] to-rose-500"
              }`}
              style={{ width: `${props.inputLevel}%` }}
            />
          </div>

          {props.inputDevices.length > 0 && (
            <select
              value={props.selectedDeviceId}
              onChange={(e) => props.onSelectDevice(e.target.value)}
              aria-label="Microphone Device"
              className={`w-full rounded-lg border px-2.5 py-1.5 text-[11px] font-mono ${
                isMarshall || isObsidian
                  ? "bg-black/60 border-white/15 text-zinc-100"
                  : "bg-stone-50 border-stone-300 text-zinc-900"
              }`}
            >
              {props.inputDevices.map((dev) => (
                <option key={dev.deviceId} value={dev.deviceId}>
                  {dev.label}
                </option>
              ))}
            </select>
          )}

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={props.onToggleMic}
              className={`py-1.5 px-2 rounded-lg font-bold border transition-all active:translate-y-0.5 cursor-pointer truncate ${
                props.micActive
                  ? "bg-gradient-to-b from-emerald-500 to-emerald-700 text-white border-emerald-300/40"
                  : primaryBtn
              }`}
            >
              {props.micActive ? t.stopMic : t.startMic}
            </button>

            <button
              type="button"
              onClick={props.onToggleRecord}
              className={`py-1.5 px-2 rounded-lg font-bold border transition-all active:translate-y-0.5 cursor-pointer truncate ${
                props.isRecording
                  ? "bg-gradient-to-b from-rose-500 to-rose-700 text-white border-rose-300/40"
                  : isMarshall || isObsidian
                  ? "bg-gradient-to-b from-[#2b2927] to-[#171615] text-zinc-100 border-white/15"
                  : "bg-stone-200 hover:bg-stone-300 text-zinc-900 border-stone-300"
              }`}
            >
              {props.isRecording ? t.recStop : t.recStart}
            </button>
          </div>

          {props.recordedUrl && (
            <div
              className={`flex items-center justify-between gap-2 pt-1 border-t ${
                isMarshall || isObsidian ? "border-white/10" : "border-stone-200"
              }`}
            >
              <audio
                src={props.recordedUrl}
                controls
                className="h-7 flex-1 min-w-[120px]"
              />
              <a
                href={props.recordedUrl}
                download="sada-e-noor-echo.webm"
                className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-emerald-600 text-white shrink-0"
              >
                {t.save}
              </a>
            </div>
          )}

          <p className="text-[11px] opacity-75">{t.micTip}</p>
        </>
      )}

      {activeTab === "FILE ECHO" && (
        <>
          <div className="flex items-center justify-between gap-2">
            <label
              className={`flex-1 min-w-0 text-center py-1.5 px-2.5 rounded-lg border font-semibold cursor-pointer truncate ${
                isMarshall
                  ? "bg-gradient-to-b from-[#282420] to-[#161412] border-amber-500/30 text-[#f3d179]"
                  : isObsidian
                  ? "bg-gradient-to-b from-[#25282e] to-[#15171b] border-zinc-400/30 text-zinc-100"
                  : "bg-stone-100 hover:bg-stone-200 border-stone-300 text-[#1d5bd6]"
              }`}
            >
              {t.chooseFile}
              <input
                type="file"
                accept="audio/*"
                onChange={props.onFileChange}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={props.onToggleFileRepeat}
              className={`py-1.5 px-2.5 rounded-lg text-[11px] font-mono font-bold border cursor-pointer shrink-0 ${
                props.fileRepeat
                  ? `${accentFill} ${
                      isMarshall || isObsidian
                        ? "text-zinc-950 border-white/60"
                        : "text-white border-blue-300"
                    }`
                  : isMarshall || isObsidian
                  ? "bg-zinc-900 text-zinc-400 border-zinc-800"
                  : "bg-stone-200 text-zinc-600 border-stone-300"
              }`}
            >
              {props.fileRepeat ? "ON" : "OFF"}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px] opacity-85">
            <span className="truncate min-w-0 flex-1">
              {props.fileName || t.noFile}
            </span>
            <button
              type="button"
              disabled={!props.fileName}
              onClick={props.onToggleFilePlayback}
              className="px-3 py-1 rounded-md bg-emerald-600 disabled:opacity-40 text-white font-bold cursor-pointer shrink-0"
            >
              {props.filePlaying ? t.pause : t.playEcho}
            </button>
          </div>
        </>
      )}

      {activeTab === "PRESETS" && (
        <>
          <div className="flex items-center justify-between gap-2 text-[10px] opacity-75">
            <span>Long-tap preset: Share / Delete</span>
            <button
              type="button"
              onClick={() => setImportOpen((o) => !o)}
              className={`font-mono font-bold underline cursor-pointer shrink-0 ${accentText}`}
            >
              {importOpen ? "Close" : "Import"}
            </button>
          </div>

          {presetNotice && (
            <div className={`text-[10px] font-mono font-bold ${accentText}`}>
              {presetNotice}
            </div>
          )}

          {importOpen && (
            <div className={`rounded-lg border p-2 space-y-1.5 ${mutedBox}`}>
              <textarea
                rows={2}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="Paste shared preset code..."
                className={`w-full rounded-md border px-2 py-1 text-[10px] font-mono ${
                  isMarshall || isObsidian
                    ? "bg-black/60 border-white/15 text-white placeholder:text-zinc-500"
                    : "bg-white border-stone-300 text-zinc-900 placeholder:text-zinc-400"
                }`}
              />
              <button
                type="button"
                onClick={handleImportSubmit}
                className={`w-full py-1 rounded-md text-[10px] font-bold border cursor-pointer ${primaryBtn}`}
              >
                Add Preset
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-1.5">
            {props.allPresets.map((p) => {
              const isCustom = props.customPresetIds.includes(p.id);
              const isSelected = selectedPresetId === p.id;
              return (
                <div key={p.id} className="space-y-1">
                  <button
                    type="button"
                    onPointerDown={() => handlePresetPointerDown(p.id)}
                    onPointerUp={clearLongPress}
                    onPointerLeave={clearLongPress}
                    onPointerCancel={clearLongPress}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setSelectedPresetId(p.id);
                    }}
                    onClick={() => handlePresetClick(p)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-left cursor-pointer select-none touch-manipulation ${
                      isSelected
                        ? isMarshall
                          ? "bg-amber-500/20 border-amber-400 text-amber-100"
                          : isObsidian
                          ? "bg-zinc-700/60 border-zinc-200 text-white"
                          : "bg-blue-50 border-[#1d5bd6] text-zinc-900"
                        : mutedBox
                    }`}
                  >
                    <span className="font-semibold truncate">{p.name}</span>
                    <span className={`text-[10px] font-mono shrink-0 ${accentText}`}>
                      {p.mode} · {p.delayTimeMs}ms
                    </span>
                  </button>

                  {isSelected && (
                    <div className="flex items-center justify-end gap-1.5 px-1">
                      <button
                        type="button"
                        onClick={() => handleSharePreset(p)}
                        className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold border cursor-pointer ${primaryBtn}`}
                      >
                        Share
                      </button>
                      {isCustom && (
                        <button
                          type="button"
                          onClick={() => handleDeletePreset(p.id, p.name)}
                          className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-600 text-white border border-rose-300/40 cursor-pointer"
                        >
                          Delete
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedPresetId(null)}
                        className={`px-2.5 py-0.5 rounded-md text-[10px] font-mono border cursor-pointer ${mutedBox}`}
                      >
                        Done
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={props.newPresetName}
              onChange={(e) => props.onNewPresetNameChange(e.target.value)}
              placeholder="..."
              className={`flex-1 min-w-0 rounded-lg border px-2.5 py-1 text-xs ${
                isMarshall || isObsidian
                  ? "bg-black/60 border-white/15 text-white placeholder:text-zinc-500"
                  : "bg-stone-50 border-stone-300 text-zinc-900 placeholder:text-zinc-400"
              }`}
            />
            <button
              type="button"
              onClick={props.onSavePreset}
              className={`px-3 py-1 rounded-lg font-bold border cursor-pointer shrink-0 ${primaryBtn}`}
            >
              {t.save}
            </button>
          </div>
        </>
      )}

      {activeTab === "EQUALIZER" && (
        <div className="space-y-2">
          <div className={`rounded-lg border p-2 ${mutedBox}`}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-bold text-[11px]">{t.eqTitle}</span>
              <span className="h-2 w-2 rounded-full bg-zinc-500" />
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {EQ_FREQUENCIES.map((freq, idx) => (
                <div key={freq} className="flex flex-col items-center min-w-0">
                  <span className="text-[9px] font-mono tabular-nums opacity-85">
                    {props.eqBands[idx] > 0
                      ? `+${props.eqBands[idx]}`
                      : props.eqBands[idx]}
                  </span>
                  <input
                    type="range"
                    min={-12}
                    max={12}
                    step={0.5}
                    value={props.eqBands[idx]}
                    onChange={(e) =>
                      props.onBandChange(idx, Number(e.target.value))
                    }
                    aria-label={`${freq}Hz band`}
                    className={`w-full my-1 cursor-pointer ${accentRange}`}
                  />
                  <span className="text-[9px] font-mono opacity-75">
                    {freq >= 1000 ? `${freq / 1000}K` : `${freq}`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {(Object.keys(EQ_PRESETS) as EqPresetKey[]).map((key) => {
              const active = props.activeEqPreset === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => props.onApplyEqPreset(key)}
                  className={`py-1.5 px-2 rounded-lg text-[10px] font-mono font-bold uppercase border cursor-pointer truncate ${
                    active
                      ? isMarshall
                        ? "bg-amber-400 text-zinc-950 border-amber-200"
                        : isObsidian
                        ? "bg-zinc-100 text-zinc-950 border-white"
                        : "bg-[#1d5bd6] text-white border-blue-300"
                      : isMarshall || isObsidian
                      ? "bg-zinc-900 text-zinc-200 border-white/10"
                      : "bg-stone-100 text-zinc-800 border-stone-300"
                  }`}
                >
                  {key}
                </button>
              );
            })}
          </div>

          <div
            className={`rounded-lg border divide-y text-[11px] ${
              isMarshall || isObsidian
                ? "bg-black/50 border-white/10 divide-white/10"
                : "bg-stone-100 border-stone-300 divide-stone-200"
            }`}
          >
            <div className="flex items-center justify-between px-2.5 py-1.5">
              <span className="font-semibold">{t.tabs["LIVE MIC"]}</span>
              <button
                type="button"
                onClick={props.onToggleEqLiveMic}
                aria-label="Apply EQ to Live Mic"
                className={`w-9 h-4 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                  props.eqLiveMic ? accentFill : "bg-zinc-400"
                }`}
              >
                <span
                  className={`block h-3 w-3 rounded-full bg-white transition-transform ${
                    props.eqLiveMic ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between px-2.5 py-1.5">
              <span className="font-semibold">{t.tabs["FILE ECHO"]}</span>
              <button
                type="button"
                onClick={props.onToggleEqFileEcho}
                aria-label="Apply EQ to File Echo"
                className={`w-9 h-4 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                  props.eqFileEcho ? accentFill : "bg-zinc-400"
                }`}
              >
                <span
                  className={`block h-3 w-3 rounded-full bg-white transition-transform ${
                    props.eqFileEcho ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === "SETTINGS" && (
        <div className="space-y-2 text-[11px]">
          <div
            className={`rounded-lg border p-2 flex items-center justify-between gap-2 ${mutedBox}`}
          >
            <div className="min-w-0 flex-1">
              <p className="font-bold">{t.delayType}</p>
              <p className="text-[10px] opacity-75 truncate">{t.dualDesc}</p>
            </div>
            <div
              className={`flex rounded-md p-0.5 border shrink-0 ${
                isMarshall || isObsidian
                  ? "bg-zinc-900 border-white/10"
                  : "bg-stone-200 border-stone-300"
              }`}
            >
              {(["SINGLE", "DUAL"] as DelayRouting[]).map((r) => {
                const active = props.routing === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => props.onRoutingChange(r)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                      active
                        ? isMarshall
                          ? "bg-amber-400 text-zinc-950"
                          : isObsidian
                          ? "bg-zinc-100 text-zinc-950"
                          : "bg-[#1d5bd6] text-white"
                        : isMarshall || isObsidian
                        ? "text-zinc-300"
                        : "text-zinc-700"
                    }`}
                  >
                    {r === "SINGLE" ? t.singleOpt : t.dualOpt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={`rounded-lg border p-2 space-y-1.5 ${mutedBox}`}>
            <div className="flex justify-between font-semibold">
              <span>{t.micBoost}</span>
              <span className={`font-mono ${accentText}`}>
                {props.micBoostDb >= 0
                  ? `+${props.micBoostDb} dB`
                  : `${props.micBoostDb} dB`}
              </span>
            </div>
            <input
              type="range"
              min={-6}
              max={18}
              step={1}
              value={props.micBoostDb}
              onChange={(e) => props.onMicBoostChange(Number(e.target.value))}
              className={`w-full cursor-pointer ${accentRange}`}
            />

            <div className="flex justify-between font-semibold pt-1">
              <span>{t.outBoost}</span>
              <span className={`font-mono ${accentText}`}>
                {props.outputBoostDb >= 0
                  ? `+${props.outputBoostDb} dB`
                  : `${props.outputBoostDb} dB`}
              </span>
            </div>
            <input
              type="range"
              min={-6}
              max={12}
              step={1}
              value={props.outputBoostDb}
              onChange={(e) => props.onOutputBoostChange(Number(e.target.value))}
              className={`w-full cursor-pointer ${accentRange}`}
            />
          </div>

          <div
            className={`rounded-lg border divide-y ${
              isMarshall || isObsidian
                ? "bg-black/50 border-white/10 divide-white/10"
                : "bg-stone-100 border-stone-300 divide-stone-200"
            }`}
          >
            <button
              type="button"
              onClick={props.onThemeToggle}
              className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-left cursor-pointer"
            >
              <span className="font-semibold">{t.changeTheme}</span>
              <span
                className={`text-[10px] font-mono font-bold uppercase shrink-0 ${accentText}`}
              >
                {props.theme}
              </span>
            </button>

            <button
              type="button"
              onClick={props.onResetDefaults}
              className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-left cursor-pointer"
            >
              <span className="font-semibold">{t.reset}</span>
              <span className={`text-[10px] shrink-0 ${accentText}`}>
                {t.resetDesc}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-1">
            {LANGUAGES.map((item) => {
              const active = lang === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => props.onLangChange(item.id)}
                  className={`py-1.5 px-1 rounded-lg border text-center cursor-pointer transition-all ${
                    active
                      ? isMarshall
                        ? "bg-amber-400 text-zinc-950 border-amber-200 font-bold"
                        : isObsidian
                        ? "bg-zinc-100 text-zinc-950 border-white font-bold"
                        : "bg-[#1d5bd6] text-white border-blue-300 font-bold"
                      : isMarshall || isObsidian
                      ? "bg-black/50 text-zinc-300 border-white/10"
                      : "bg-stone-100 text-zinc-800 border-stone-300"
                  }`}
                >
                  <div
                    className={
                      item.id === "URDU"
                        ? "font-urdu-noori text-[12px] leading-[1.7]"
                        : "text-[11px] leading-tight"
                    }
                  >
                    {item.nativeHint}
                  </div>
                  <div className="text-[9px] opacity-75">{item.label}</div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[10px] opacity-75">
            <span>Sada-e-Noor</span>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className={`underline font-mono ${accentText}`}
            >
              {t.githubBtn}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}