export type DelayMode = "STANDARD" | "ANALOG" | "TAPE" | "MOD";
export type DelayRouting = "SINGLE" | "DUAL";
export type BottomTab =
  | "LIVE MIC"
  | "FILE ECHO"
  | "PRESETS"
  | "EQUALIZER"
  | "SETTINGS";
export type EqPresetKey = "NAAT VOICE" | "FLAT" | "BASS BOOST" | "CLEAR VOCAL";
export type UiTheme = "MARSHALL" | "CLASSIC" | "OBSIDIAN";
export type LangMode = "URDU" | "HINDI" | "HINGLISH" | "ENGLISH";

export interface PedalPreset {
  id: string;
  name: string;
  mode: DelayMode;
  routing: DelayRouting;
  delayTimeMs: number;
  feedback: number;
  eLevel: number;
  pingPong: boolean;
  micBoostDb: number;
  outputBoostDb: number;
  eqBands: number[];
  eqLiveMic: boolean;
  eqFileEcho: boolean;
}

export interface AudioInputOption {
  deviceId: string;
  label: string;
}