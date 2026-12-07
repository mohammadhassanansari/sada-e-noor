import { BottomTab, LangMode } from "./types/pedal";

export interface AppStrings {
  tabs: Record<BottomTab, string>;
  freeBadge: string;
  tapHoldHint: string;
  recordLabel: string;
  liveEchoSub: string;
  pingPongLabel: string;
  tapTempoLabel: string;
  holdLabel: string;
  echoLoopSub: string;
  engaged: string;
  bypassOn: string;
  guideBtn: string;
  githubBtn: string;
  inputLevel: string;
  startMic: string;
  stopMic: string;
  recStart: string;
  recStop: string;
  micTip: string;
  chooseFile: string;
  noFile: string;
  playEcho: string;
  pause: string;
  save: string;
  eqTitle: string;
  whereToApply: string;
  eqHelp: string;
  dualDelay: string;
  delayType: string;
  dualDesc: string;
  singleOpt: string;
  dualOpt: string;
  volume: string;
  micBoost: string;
  outBoost: string;
  boostHelp: string;
  appSection: string;
  changeTheme: string;
  reset: string;
  resetDesc: string;
  language: string;
}

export const UI_STRINGS: Record<LangMode, AppStrings> = {
  URDU: {
    tabs: {
      "LIVE MIC": "لائیو مائیک",
      "FILE ECHO": "فائل ایکو",
      PRESETS: "پری سیٹس",
      EQUALIZER: "ایکویلائزر",
      SETTINGS: "سیٹنگز",
    },
    freeBadge: "مفت",
    tapHoldHint: "TAP: رفتار · HOLD: لوپ",
    recordLabel: "ریکارڈ",
    liveEchoSub: "(لائیو / ایکو)",
    pingPongLabel: "پنگ پونگ",
    tapTempoLabel: "ٹیپ ٹیمپو",
    holdLabel: "ہولڈ",
    echoLoopSub: "(ایکو لوپ)",
    engaged: "ایفیکٹ آن",
    bypassOn: "بائی پاس آن",
    guideBtn: "گائیڈ",
    githubBtn: "گٹ ہب",
    inputLevel: "مائیک لیول",
    startMic: "مائیک آن",
    stopMic: "مائیک آف",
    recStart: "ریکارڈ",
    recStop: "روکیں",
    micTip:
      "لائیو تلاوت یا نعت کے لیے وائرڈ ایئر فونز یا AUX اسپیکر استعمال کریں؛ اسپیکر کو مائیک سے دور رکھیں۔",
    chooseFile: "آڈیو فائل چنیں",
    noFile: "کوئی فائل منتخب نہیں",
    playEcho: "ایکو چلائیں",
    pause: "توقف",
    save: "محفوظ کریں",
    eqTitle: "5 بینڈ ایکویلائزر",
    whereToApply: "کہاں لاگو کریں",
    eqHelp:
      "سلائیڈرز کو اوپر یا نیچے کھینچیں (80 Hz سے 10 kHz، +-12 dB)۔ لائیو مائیک اور فائل ایکو پر لاگو ہو سکتا ہے۔",
    dualDelay: "ڈوئل ڈیلے",
    delayType: "ڈیلے کی قسم",
    dualDesc:
      "ڈوئل بیک وقت دو ڈیلے چلاتا ہے: اوپر LONG (بڑا ایکو) اور نیچے SHORT (ٹائٹ ایکو)۔",
    singleOpt: "سنگل",
    dualOpt: "ڈوئل",
    volume: "والیم",
    micBoost: "مائیک بوسٹ",
    outBoost: "آؤٹ پٹ بوسٹ",
    boostHelp:
      "آواز کم ہو تو انہیں بڑھائیں۔ لمیٹر آن ہے، اس لیے زیادہ لیول پر بھی کریکل یا ہاؤل نہیں ہوگا۔",
    appSection: "ایپ",
    changeTheme: "تھیم تبدیل کریں",
    reset: "ری سیٹ",
    resetDesc: "ڈیفالٹ سیٹنگز بحال کریں۔",
    language: "زبان",
  },
  HINDI: {
    tabs: {
      "LIVE MIC": "लाइव माइक",
      "FILE ECHO": "फ़ाइल इको",
      PRESETS: "प्रीसेट्स",
      EQUALIZER: "इक्वलाइज़र",
      SETTINGS: "सेटिंग्स",
    },
    freeBadge: "फ़्री",
    tapHoldHint: "TAP: टेम्पो · HOLD: लूप",
    recordLabel: "रिकॉर्ड",
    liveEchoSub: "(लाइव / इको)",
    pingPongLabel: "पिंग-पोंग",
    tapTempoLabel: "टैप टेम्पो",
    holdLabel: "होल्ड",
    echoLoopSub: "(इको लूप)",
    engaged: "इफ़ेक्ट चालू",
    bypassOn: "बाईपास ऑन",
    guideBtn: "गाइड",
    githubBtn: "गिटहब",
    inputLevel: "माइक लेवल",
    startMic: "माइक चालू",
    stopMic: "माइक बंद",
    recStart: "रिकॉर्ड",
    recStop: "रोकें",
    micTip:
      "लाइव पाठ या नात के लिए वायर्ड ईयरफ़ोन या AUX स्पीकर का उपयोग करें; स्पीकर को माइक से दूर रखें।",
    chooseFile: "ऑडियो फ़ाइल चुनें",
    noFile: "कोई फ़ाइल चुनी नहीं गई",
    playEcho: "इको चलाएं",
    pause: "रोकें",
    save: "सेव करें",
    eqTitle: "5 बैंड इक्वलाइज़र",
    whereToApply: "कहाँ लागू करें",
    eqHelp:
      "स्लाइडर्स को ऊपर या नीचे खींचें (80 Hz से 10 kHz, +-12 dB)। लाइव माइक और फ़ाइल इको पर लागू कर सकते हैं।",
    dualDelay: "डुअल डिले",
    delayType: "डिले का प्रकार",
    dualDesc:
      "डुअल एक साथ दो डिले चलाता है: ऊपर LONG (बड़ा इको) और नीचे SHORT (टाइट इको)।",
    singleOpt: "सिंगल",
    dualOpt: "डुअल",
    volume: "वॉल्यूम",
    micBoost: "माइक बूस्ट",
    outBoost: "आउटपुट बूस्ट",
    boostHelp:
      "आवाज़ कम हो तो इन्हें बढ़ाएँ। लिमिटर ऑन है, इसलिए अधिक लेवल पर भी क्रैकल या हाउल नहीं आएगा।",
    appSection: "ऐप",
    changeTheme: "थीम बदलें",
    reset: "रीसेट",
    resetDesc: "डिफ़ॉल्ट सेटिंग्स वापस करें।",
    language: "भाषा",
  },
  HINGLISH: {
    tabs: {
      "LIVE MIC": "LIVE MIC",
      "FILE ECHO": "FILE ECHO",
      PRESETS: "PRESETS",
      EQUALIZER: "EQUALIZER",
      SETTINGS: "SETTINGS",
    },
    freeBadge: "FREE",
    tapHoldHint: "TAP: TEMPO · HOLD: LOOP",
    recordLabel: "RECORD",
    liveEchoSub: "(LIVE / ECHO)",
    pingPongLabel: "PING-PONG",
    tapTempoLabel: "TAP TEMPO",
    holdLabel: "HOLD",
    echoLoopSub: "(ECHO LOOP)",
    engaged: "EFFECT ENGAGED",
    bypassOn: "BYPASS ON",
    guideBtn: "GUIDE",
    githubBtn: "GitHub",
    inputLevel: "INPUT LEVEL",
    startMic: "Start Mic",
    stopMic: "Stop Mic",
    recStart: "Record",
    recStop: "Stop Rec",
    micTip:
      "Live recitation ke liye wired earphones ya AUX speaker use karein; speaker ko mic se door rakhein.",
    chooseFile: "Choose Audio File",
    noFile: "No file selected",
    playEcho: "Play Echo",
    pause: "Pause",
    save: "Save",
    eqTitle: "5 BAND EQUALIZER",
    whereToApply: "WHERE TO APPLY",
    eqHelp:
      "Sliders ko up/down drag karein (80 Hz se 10 kHz, +-12 dB). Live Mic aur File Echo par apply kar sakte hain.",
    dualDelay: "Dual Delay",
    delayType: "Delay type",
    dualDesc:
      "Dual runs two delays at once: LONG (big echo) on top, SHORT (tight echo) below.",
    singleOpt: "Single",
    dualOpt: "Dual",
    volume: "Volume",
    micBoost: "Mic boost",
    outBoost: "Output boost",
    boostHelp:
      "Sound quiet ho toh boost badhayein. Limiter on hai so max par bhi crackle ya howl nahi aayega.",
    appSection: "App",
    changeTheme: "Change theme",
    reset: "Reset",
    resetDesc: "Put all settings back to default.",
    language: "Language",
  },
  ENGLISH: {
    tabs: {
      "LIVE MIC": "LIVE MIC",
      "FILE ECHO": "FILE ECHO",
      PRESETS: "PRESETS",
      EQUALIZER: "EQUALIZER",
      SETTINGS: "SETTINGS",
    },
    freeBadge: "FREE",
    tapHoldHint: "TAP: TEMPO · HOLD: LOOP",
    recordLabel: "RECORD",
    liveEchoSub: "(LIVE / ECHO)",
    pingPongLabel: "PING-PONG",
    tapTempoLabel: "TAP TEMPO",
    holdLabel: "HOLD",
    echoLoopSub: "(ECHO LOOP)",
    engaged: "EFFECT ENGAGED",
    bypassOn: "BYPASS ON",
    guideBtn: "GUIDE",
    githubBtn: "GitHub",
    inputLevel: "INPUT LEVEL",
    startMic: "Start Mic",
    stopMic: "Stop Mic",
    recStart: "Record",
    recStop: "Stop Rec",
    micTip:
      "Use wired earphones or AUX speaker for low-latency live recitation without acoustic feedback.",
    chooseFile: "Choose Audio File",
    noFile: "No file selected",
    playEcho: "Play Echo",
    pause: "Pause",
    save: "Save",
    eqTitle: "5 BAND EQUALIZER",
    whereToApply: "WHERE TO APPLY",
    eqHelp:
      "Drag the sliders up or down (80 Hz to 10 kHz, +-12 dB). It can apply to Live Mic and File Echo.",
    dualDelay: "Dual Delay",
    delayType: "Delay type",
    dualDesc:
      "Dual runs two delays at once: LONG (big echo) on top, SHORT (tight echo) below.",
    singleOpt: "Single",
    dualOpt: "Dual",
    volume: "Volume",
    micBoost: "Mic boost",
    outBoost: "Output boost",
    boostHelp:
      "Raise these if the sound is quiet. A limiter is on, so even at max there should be no crackle or howl.",
    appSection: "App",
    changeTheme: "Change theme",
    reset: "Reset",
    resetDesc: "Put all settings back to default.",
    language: "Language",
  },
};