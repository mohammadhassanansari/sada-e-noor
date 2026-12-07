import { EqPresetKey, LangMode, PedalPreset } from "../types/pedal";

export const GITHUB_URL = "https://github.com/MohammadHassanRazvi";
export const EQ_FREQUENCIES = [80, 250, 1000, 4000, 10000];

export const LANGUAGES: { id: LangMode; label: string; nativeHint: string }[] = [
  { id: "URDU", label: "Urdu", nativeHint: "اردو" },
  { id: "HINDI", label: "Hindi", nativeHint: "हिन्दी" },
  { id: "HINGLISH", label: "Hinglish", nativeHint: "Roman" },
  { id: "ENGLISH", label: "English", nativeHint: "EN" },
];

export const EQ_PRESETS: Record<EqPresetKey, number[]> = {
  "NAAT VOICE": [2.5, 3.0, 1.5, 3.5, -1.5],
  FLAT: [0, 0, 0, 0, 0],
  "BASS BOOST": [6.5, 4.0, 0.5, -1.0, -1.5],
  "CLEAR VOCAL": [-2.5, -1.0, 2.5, 4.5, 2.0],
};

export const BUILTIN_PRESETS: PedalPreset[] = [
  {
    id: "preset-naat-classic",
    name: "Noor-e-Haram (480ms)",
    mode: "TAPE",
    routing: "DUAL",
    delayTimeMs: 480,
    feedback: 0.36,
    eLevel: 0.72,
    pingPong: true,
    micBoostDb: 4,
    outputBoostDb: 2,
    eqBands: EQ_PRESETS["NAAT VOICE"],
    eqLiveMic: true,
    eqFileEcho: true,
  },
  {
    id: "preset-analog-warm",
    name: "Warm Analog (340ms)",
    mode: "ANALOG",
    routing: "SINGLE",
    delayTimeMs: 340,
    feedback: 0.42,
    eLevel: 0.65,
    pingPong: false,
    micBoostDb: 2,
    outputBoostDb: 0,
    eqBands: EQ_PRESETS["CLEAR VOCAL"],
    eqLiveMic: true,
    eqFileEcho: true,
  },
  {
    id: "preset-studio-wide",
    name: "Studio Wide (620ms)",
    mode: "MOD",
    routing: "DUAL",
    delayTimeMs: 620,
    feedback: 0.48,
    eLevel: 0.78,
    pingPong: true,
    micBoostDb: 3,
    outputBoostDb: 3,
    eqBands: EQ_PRESETS["FLAT"],
    eqLiveMic: true,
    eqFileEcho: true,
  },
];