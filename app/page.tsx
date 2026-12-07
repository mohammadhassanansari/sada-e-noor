"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bookmark,
  Disc,
  GitBranch,
  Info,
  Mic,
  Music2,
  Settings,
  SlidersHorizontal,
} from "lucide-react";
import { OnboardingModal } from "./components/OnboardingModal";
import { PedalSubPanels } from "./components/PedalSubPanels";
import { RotaryKnob } from "./components/RotaryKnob";
import {
  BUILTIN_PRESETS,
  EQ_FREQUENCIES,
  EQ_PRESETS,
  GITHUB_URL,
} from "./constants/pedal";
import { UI_STRINGS } from "./i18n";
import {
  AudioInputOption,
  BottomTab,
  DelayMode,
  DelayRouting,
  EqPresetKey,
  LangMode,
  PedalPreset,
  UiTheme,
} from "./types/pedal";

function TabIcon({ tab }: { tab: BottomTab }) {
  switch (tab) {
    case "LIVE MIC":
      return <Mic className="h-3 w-3 mx-auto mb-0.5" />;
    case "FILE ECHO":
      return <Music2 className="h-3 w-3 mx-auto mb-0.5" />;
    case "PRESETS":
      return <Bookmark className="h-3 w-3 mx-auto mb-0.5" />;
    case "EQUALIZER":
      return <SlidersHorizontal className="h-3 w-3 mx-auto mb-0.5" />;
    case "SETTINGS":
      return <Settings className="h-3 w-3 mx-auto mb-0.5" />;
  }
}

export default function SadaENoorPage() {
  const [theme, setTheme] = useState<UiTheme>("MARSHALL");
  const [lang, setLang] = useState<LangMode>("HINGLISH");
  const [pedalActive, setPedalActive] = useState(true);
  const [mode, setMode] = useState<DelayMode>("TAPE");
  const [routing, setRouting] = useState<DelayRouting>("DUAL");
  const [delayTimeMs, setDelayTimeMs] = useState(480);
  const [feedback, setFeedback] = useState(0.36);
  const [eLevel, setELevel] = useState(0.72);
  const [pingPong, setPingPong] = useState(true);
  const [holdLoop, setHoldLoop] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  const [tapBpm, setTapBpm] = useState<number>(125);
  const tapTimesRef = useRef<number[]>([]);

  const [micActive, setMicActive] = useState(false);
  const [micStatus, setMicStatus] = useState("MIC READY");
  const [inputLevel, setInputLevel] = useState(0);
  const [latencyMs, setLatencyMs] = useState<number>(0);
  const [feedbackBlocked, setFeedbackBlocked] = useState(false);
  const [inputDevices, setInputDevices] = useState<AudioInputOption[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("");

  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordChunksRef = useRef<BlobPart[]>([]);
  const recordDestRef = useRef<MediaStreamAudioDestinationNode | null>(null);

  const [fileName, setFileName] = useState<string | null>(null);
  const [filePlaying, setFilePlaying] = useState(false);
  const [fileRepeat, setFileRepeat] = useState(true);

  const [activeTab, setActiveTab] = useState<BottomTab>("LIVE MIC");
  const [eqBands, setEqBands] = useState<number[]>(EQ_PRESETS["NAAT VOICE"]);
  const [activeEqPreset, setActiveEqPreset] = useState<EqPresetKey>("NAAT VOICE");
  const [eqLiveMic, setEqLiveMic] = useState(true);
  const [eqFileEcho, setEqFileEcho] = useState(true);

  const [micBoostDb, setMicBoostDb] = useState(4);
  const [outputBoostDb, setOutputBoostDb] = useState(2);
  const [limiterOn, setLimiterOn] = useState(true);
  const [customPresets, setCustomPresets] = useState<PedalPreset[]>([]);
  const [newPresetName, setNewPresetName] = useState("");

  const audioCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const micGainRef = useRef<GainNode | null>(null);

  const fileAudioElRef = useRef<HTMLAudioElement | null>(null);
  const fileSourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const fileGainRef = useRef<GainNode | null>(null);

  const eqFiltersRef = useRef<BiquadFilterNode[]>([]);
  const delayLongRef = useRef<DelayNode | null>(null);
  const delayShortRef = useRef<DelayNode | null>(null);
  const feedbackLongGainRef = useRef<GainNode | null>(null);
  const feedbackShortGainRef = useRef<GainNode | null>(null);
  const toneFilterRef = useRef<BiquadFilterNode | null>(null);
  const modOscRef = useRef<OscillatorNode | null>(null);
  const modDepthRef = useRef<GainNode | null>(null);

  const wetGainRef = useRef<GainNode | null>(null);
  const dryGainRef = useRef<GainNode | null>(null);
  const pannerLongRef = useRef<StereoPannerNode | null>(null);
  const pannerShortRef = useRef<StereoPannerNode | null>(null);
  const outputGainRef = useRef<GainNode | null>(null);
  const compressorRef = useRef<DynamicsCompressorNode | null>(null);

  const inputAnalyserRef = useRef<AnalyserNode | null>(null);
  const outputAnalyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const feedbackSpikeCountRef = useRef<number>(0);

  useEffect(() => {
    try {
      const seen = localStorage.getItem("sada_e_noor_onboarded_v1");
      if (!seen) {
        setGuideOpen(true);
      }
      const saved = localStorage.getItem("sada_e_noor_presets_v2");
      if (saved) {
        const parsed = JSON.parse(saved) as PedalPreset[];
        if (Array.isArray(parsed)) setCustomPresets(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleCloseGuide = () => {
    setGuideOpen(false);
    try {
      localStorage.setItem("sada_e_noor_onboarded_v1", "1");
    } catch {
      // Ignore storage errors
    }
  };

  const refreshInputDevices = async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const mics = devices
        .filter((d) => d.kind === "audioinput")
        .map((d, idx) => ({
          deviceId: d.deviceId,
          label: d.label || `Microphone ${idx + 1}`,
        }));
      setInputDevices(mics);
      if (!selectedDeviceId && mics.length > 0) {
        setSelectedDeviceId(mics[0].deviceId);
      }
    } catch {
      // Ignore enumeration errors
    }
  };

  const dbToGain = (db: number) => Math.pow(10, db / 20);

  const ensureAudioGraph = () => {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;

    if (!audioCtxRef.current) {
      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      const micGain = ctx.createGain();
      micGain.gain.value = dbToGain(micBoostDb);

      const fileGain = ctx.createGain();
      fileGain.gain.value = 1;

      const sumBus = ctx.createGain();
      sumBus.gain.value = 1;

      const filters = EQ_FREQUENCIES.map((freq, idx) => {
        const filter = ctx.createBiquadFilter();
        if (idx === 0) filter.type = "lowshelf";
        else if (idx === EQ_FREQUENCIES.length - 1) filter.type = "highshelf";
        else filter.type = "peaking";
        filter.frequency.value = freq;
        filter.Q.value = 1.2;
        filter.gain.value = eqBands[idx] ?? 0;
        return filter;
      });

      for (let i = 0; i < filters.length - 1; i++) {
        filters[i].connect(filters[i + 1]);
      }
      const eqOut = filters[filters.length - 1];

      const inputAnalyser = ctx.createAnalyser();
      inputAnalyser.fftSize = 256;

      const dryGain = ctx.createGain();
      dryGain.gain.value = 1;

      const delayLong = ctx.createDelay(4.0);
      delayLong.delayTime.value = delayTimeMs / 1000;

      const delayShort = ctx.createDelay(2.0);
      delayShort.delayTime.value = Math.max(0.04, (delayTimeMs * 0.5) / 1000);

      const toneFilter = ctx.createBiquadFilter();
      toneFilter.type = "lowpass";
      toneFilter.frequency.value = 3200;

      const modOsc = ctx.createOscillator();
      modOsc.type = "sine";
      modOsc.frequency.value = 2.4;

      const modDepth = ctx.createGain();
      modDepth.gain.value = 0;

      modOsc.connect(modDepth);
      modDepth.connect(delayLong.delayTime);
      modOsc.start();

      const feedbackLongGain = ctx.createGain();
      feedbackLongGain.gain.value = Math.min(feedback, 0.78);

      const feedbackShortGain = ctx.createGain();
      feedbackShortGain.gain.value = Math.min(feedback * 0.65, 0.65);

      const pannerLong = ctx.createStereoPanner();
      pannerLong.pan.value = pingPong ? -0.55 : 0;

      const pannerShort = ctx.createStereoPanner();
      pannerShort.pan.value = pingPong ? 0.55 : 0;

      const wetBus = ctx.createGain();
      wetBus.gain.value = 1;

      const wetGain = ctx.createGain();
      wetGain.gain.value = pedalActive ? eLevel : 0;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = limiterOn ? -12 : 0;
      compressor.knee.value = limiterOn ? 16 : 0;
      compressor.ratio.value = limiterOn ? 10 : 1;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.15;

      const outputGain = ctx.createGain();
      outputGain.gain.value = dbToGain(outputBoostDb);

      const outputAnalyser = ctx.createAnalyser();
      outputAnalyser.fftSize = 256;

      const recordDest = ctx.createMediaStreamDestination();

      micGain.connect(sumBus);
      fileGain.connect(sumBus);
      sumBus.connect(inputAnalyser);
      inputAnalyser.connect(filters[0]);

      eqOut.connect(dryGain);
      eqOut.connect(delayLong);
      delayLong.connect(toneFilter);
      toneFilter.connect(feedbackLongGain);
      feedbackLongGain.connect(delayLong);
      delayLong.connect(pannerLong);
      pannerLong.connect(wetBus);

      eqOut.connect(delayShort);
      delayShort.connect(feedbackShortGain);
      feedbackShortGain.connect(delayShort);
      delayShort.connect(pannerShort);
      pannerShort.connect(wetBus);

      wetBus.connect(wetGain);
      dryGain.connect(compressor);
      wetGain.connect(compressor);
      compressor.connect(outputGain);
      outputGain.connect(outputAnalyser);
      outputAnalyser.connect(ctx.destination);
      outputGain.connect(recordDest);

      micGainRef.current = micGain;
      fileGainRef.current = fileGain;
      eqFiltersRef.current = filters;
      inputAnalyserRef.current = inputAnalyser;
      dryGainRef.current = dryGain;
      delayLongRef.current = delayLong;
      delayShortRef.current = delayShort;
      toneFilterRef.current = toneFilter;
      modOscRef.current = modOsc;
      modDepthRef.current = modDepth;
      feedbackLongGainRef.current = feedbackLongGain;
      feedbackShortGainRef.current = feedbackShortGain;
      pannerLongRef.current = pannerLong;
      pannerShortRef.current = pannerShort;
      wetGainRef.current = wetGain;
      compressorRef.current = compressor;
      outputGainRef.current = outputGain;
      outputAnalyserRef.current = outputAnalyser;
      recordDestRef.current = recordDest;
    }

    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }

    const totalLat = Math.round(
      ((audioCtxRef.current.baseLatency || 0) +
        ((audioCtxRef.current as AudioContext & { outputLatency?: number })
          .outputLatency || 0)) *
        1000
    );
    setLatencyMs(totalLat);

    return audioCtxRef.current;
  };

  useEffect(() => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;

    if (micGainRef.current) {
      micGainRef.current.gain.setTargetAtTime(dbToGain(micBoostDb), now, 0.02);
    }
    if (outputGainRef.current) {
      outputGainRef.current.gain.setTargetAtTime(
        dbToGain(outputBoostDb),
        now,
        0.02
      );
    }

    const shouldApplyEq =
      (micActive && eqLiveMic) ||
      (filePlaying && eqFileEcho) ||
      (!micActive && !filePlaying);

    eqFiltersRef.current.forEach((filter, idx) => {
      const targetGain = shouldApplyEq ? eqBands[idx] ?? 0 : 0;
      filter.gain.setTargetAtTime(targetGain, now, 0.02);
    });

    const effectiveFeedback = holdLoop ? 0.78 : Math.min(feedback, 0.78);
    if (delayLongRef.current) {
      delayLongRef.current.delayTime.setTargetAtTime(
        delayTimeMs / 1000,
        now,
        0.02
      );
    }
    if (delayShortRef.current) {
      const shortMs =
        routing === "DUAL"
          ? Math.max(40, delayTimeMs * 0.5)
          : Math.max(40, delayTimeMs * 0.75);
      delayShortRef.current.delayTime.setTargetAtTime(shortMs / 1000, now, 0.02);
    }
    if (feedbackLongGainRef.current) {
      feedbackLongGainRef.current.gain.setTargetAtTime(
        effectiveFeedback,
        now,
        0.02
      );
    }
    if (feedbackShortGainRef.current) {
      const shortFb =
        routing === "DUAL" ? Math.min(effectiveFeedback * 0.65, 0.65) : 0;
      feedbackShortGainRef.current.gain.setTargetAtTime(shortFb, now, 0.02);
    }
    if (wetGainRef.current) {
      wetGainRef.current.gain.setTargetAtTime(
        pedalActive ? eLevel : 0,
        now,
        0.02
      );
    }
    if (pannerLongRef.current && pannerShortRef.current) {
      pannerLongRef.current.pan.setTargetAtTime(pingPong ? -0.6 : 0, now, 0.03);
      pannerShortRef.current.pan.setTargetAtTime(pingPong ? 0.6 : 0, now, 0.03);
    }
    if (toneFilterRef.current && modDepthRef.current) {
      const cutoffByMode: Record<DelayMode, number> = {
        STANDARD: 6800,
        ANALOG: 2300,
        TAPE: 3100,
        MOD: 4400,
      };
      toneFilterRef.current.frequency.setTargetAtTime(
        cutoffByMode[mode],
        now,
        0.03
      );
      modDepthRef.current.gain.setTargetAtTime(
        mode === "MOD" ? 0.0028 : mode === "TAPE" ? 0.0008 : 0,
        now,
        0.03
      );
    }
    if (compressorRef.current) {
      compressorRef.current.threshold.setTargetAtTime(
        limiterOn ? -12 : 0,
        now,
        0.03
      );
      compressorRef.current.ratio.setTargetAtTime(limiterOn ? 10 : 1, now, 0.03);
    }
  }, [
    delayTimeMs,
    feedback,
    eLevel,
    pedalActive,
    mode,
    routing,
    pingPong,
    holdLoop,
    eqBands,
    eqLiveMic,
    eqFileEcho,
    micActive,
    filePlaying,
    micBoostDb,
    outputBoostDb,
    limiterOn,
  ]);

  const startMeters = () => {
    const inAnalyser = inputAnalyserRef.current;
    const outAnalyser = outputAnalyserRef.current;
    if (!inAnalyser || !outAnalyser) return;

    const inBuf = new Uint8Array(inAnalyser.frequencyBinCount);
    const outBuf = new Uint8Array(outAnalyser.frequencyBinCount);

    const tick = () => {
      inAnalyser.getByteTimeDomainData(inBuf);
      outAnalyser.getByteTimeDomainData(outBuf);

      let inPeak = 0;
      for (let i = 0; i < inBuf.length; i++) {
        const diff = Math.abs(inBuf[i] - 128) / 128;
        if (diff > inPeak) inPeak = diff;
      }

      let outPeak = 0;
      for (let i = 0; i < outBuf.length; i++) {
        const diff = Math.abs(outBuf[i] - 128) / 128;
        if (diff > outPeak) outPeak = diff;
      }

      setInputLevel(Math.min(100, Math.round(inPeak * 100)));

      if (outPeak > 0.92 && inPeak < 0.08) {
        feedbackSpikeCountRef.current += 1;
        if (feedbackSpikeCountRef.current > 18) {
          setFeedback((prev) => Math.max(0.1, Number((prev * 0.5).toFixed(2))));
          setHoldLoop(false);
          setFeedbackBlocked(true);
          feedbackSpikeCountRef.current = 0;
          setTimeout(() => setFeedbackBlocked(false), 2500);
        }
      } else {
        feedbackSpikeCountRef.current = Math.max(
          0,
          feedbackSpikeCountRef.current - 1
        );
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    if (micActive || filePlaying) {
      startMeters();
    } else if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      setInputLevel(0);
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [micActive, filePlaying]);

  const stopMic = () => {
    if (micSourceRef.current) {
      micSourceRef.current.disconnect();
      micSourceRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    setMicActive(false);
    setMicStatus("MIC OFF");
  };

  const startMicWithDevice = async (deviceId?: string) => {
    stopMic();
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicStatus("MIC API UNAVAILABLE");
      return;
    }

    try {
      setMicStatus("REQUESTING...");
      const ctx = ensureAudioGraph();
      const audioConstraint: MediaTrackConstraints = {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
      };
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: audioConstraint,
      });
      const source = ctx.createMediaStreamSource(stream);
      if (micGainRef.current) source.connect(micGainRef.current);
      micStreamRef.current = stream;
      micSourceRef.current = source;
      setMicActive(true);
      setMicStatus("LIVE MIC");
      await refreshInputDevices();
    } catch (err) {
      const code = err instanceof DOMException ? err.name : "ERR";
      setMicStatus(`BLOCKED (${code})`);
      setMicActive(false);
    }
  };

  const toggleMic = async () => {
    if (micActive) {
      stopMic();
      return;
    }
    await startMicWithDevice(selectedDeviceId || undefined);
  };

  const handleSelectDevice = async (id: string) => {
    setSelectedDeviceId(id);
    if (micActive) await startMicWithDevice(id);
  };

  const toggleRecord = () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const ctx = ensureAudioGraph();
    if (ctx.state === "suspended") ctx.resume();
    const dest = recordDestRef.current;
    if (!dest || typeof MediaRecorder === "undefined") return;

    recordChunksRef.current = [];
    const recorder = new MediaRecorder(dest.stream);
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) recordChunksRef.current.push(e.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(recordChunksRef.current, { type: "audio/webm" });
      setRecordedUrl(URL.createObjectURL(blob));
    };
    recorder.start();
    mediaRecorderRef.current = recorder;
    setIsRecording(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setFileName(file.name);

    const ctx = ensureAudioGraph();
    if (!fileAudioElRef.current) {
      const audioEl = new Audio();
      audioEl.crossOrigin = "anonymous";
      audioEl.loop = fileRepeat;
      audioEl.onended = () => {
        if (!audioEl.loop) setFilePlaying(false);
      };
      fileAudioElRef.current = audioEl;

      const mediaSource = ctx.createMediaElementSource(audioEl);
      if (fileGainRef.current) mediaSource.connect(fileGainRef.current);
      fileSourceRef.current = mediaSource;
    }

    fileAudioElRef.current.src = url;
    fileAudioElRef.current.loop = fileRepeat;
    fileAudioElRef.current
      .play()
      .then(() => setFilePlaying(true))
      .catch(() => setFilePlaying(false));
  };

  useEffect(() => {
    if (fileAudioElRef.current) fileAudioElRef.current.loop = fileRepeat;
  }, [fileRepeat]);

  const toggleFilePlayback = () => {
    const el = fileAudioElRef.current;
    if (!el || !fileName) return;
    ensureAudioGraph();
    if (filePlaying) {
      el.pause();
      setFilePlaying(false);
    } else {
      el.play()
        .then(() => setFilePlaying(true))
        .catch(() => setFilePlaying(false));
    }
  };

  const handleTapTempo = () => {
    const now = performance.now();
    const recent = tapTimesRef.current.filter((t) => now - t < 2500);
    recent.push(now);
    tapTimesRef.current = recent;

    if (recent.length >= 2) {
      let sumDiff = 0;
      for (let i = 1; i < recent.length; i++) {
        sumDiff += recent[i] - recent[i - 1];
      }
      const avgMs = Math.round(sumDiff / (recent.length - 1));
      const clampedMs = Math.min(1200, Math.max(80, avgMs));
      setDelayTimeMs(clampedMs);
      setTapBpm(Math.min(240, Math.max(40, Math.round(60000 / clampedMs))));
    }
  };

  const applyEqPreset = (key: EqPresetKey) => {
    setActiveEqPreset(key);
    setEqBands([...EQ_PRESETS[key]]);
  };

  const handleBandChange = (idx: number, val: number) => {
    setEqBands((prev) => {
      const next = [...prev];
      next[idx] = val;
      return next;
    });
  };

  const applyPedalPreset = (p: PedalPreset) => {
    setMode(p.mode);
    setRouting(p.routing);
    setDelayTimeMs(p.delayTimeMs);
    setFeedback(p.feedback);
    setELevel(p.eLevel);
    setPingPong(p.pingPong);
    setMicBoostDb(p.micBoostDb);
    setOutputBoostDb(p.outputBoostDb);
    setEqBands([...p.eqBands]);
    setEqLiveMic(p.eqLiveMic);
    setEqFileEcho(p.eqFileEcho);
    setTapBpm(Math.round(60000 / Math.max(80, p.delayTimeMs)));
  };

  const persistCustomPresets = (updated: PedalPreset[]) => {
    setCustomPresets(updated);
    try {
      localStorage.setItem("sada_e_noor_presets_v2", JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
  };

  const saveCustomPreset = () => {
    const trimmed =
      newPresetName.trim() || `Custom ${customPresets.length + 1}`;
    const created: PedalPreset = {
      id: `custom-${Date.now()}`,
      name: trimmed,
      mode,
      routing,
      delayTimeMs,
      feedback,
      eLevel,
      pingPong,
      micBoostDb,
      outputBoostDb,
      eqBands: [...eqBands],
      eqLiveMic,
      eqFileEcho,
    };
    persistCustomPresets([created, ...customPresets]);
    setNewPresetName("");
  };

  const deleteCustomPreset = (id: string) => {
    const updated = customPresets.filter((item) => item.id !== id);
    persistCustomPresets(updated);
  };

  const importPresetCode = (rawText: string): boolean => {
    try {
      const parsed = JSON.parse(rawText.trim()) as Partial<PedalPreset>;
      if (!parsed || typeof parsed !== "object") return false;

      const validModes: DelayMode[] = ["STANDARD", "ANALOG", "TAPE", "MOD"];
      const validRouting: DelayRouting[] = ["SINGLE", "DUAL"];

      const nextMode: DelayMode = validModes.includes(parsed.mode as DelayMode)
        ? (parsed.mode as DelayMode)
        : "TAPE";
      const nextRouting: DelayRouting = validRouting.includes(
        parsed.routing as DelayRouting
      )
        ? (parsed.routing as DelayRouting)
        : "DUAL";

      const nextDelay =
        typeof parsed.delayTimeMs === "number" && Number.isFinite(parsed.delayTimeMs)
          ? Math.min(1200, Math.max(60, Math.round(parsed.delayTimeMs)))
          : 480;
      const nextFeedback =
        typeof parsed.feedback === "number" && Number.isFinite(parsed.feedback)
          ? Math.min(0.78, Math.max(0, Number(parsed.feedback.toFixed(2))))
          : 0.36;
      const nextELevel =
        typeof parsed.eLevel === "number" && Number.isFinite(parsed.eLevel)
          ? Math.min(1, Math.max(0, Number(parsed.eLevel.toFixed(2))))
          : 0.72;
      const nextEq =
        Array.isArray(parsed.eqBands) && parsed.eqBands.length === 5
          ? parsed.eqBands.map((b) =>
              typeof b === "number" && Number.isFinite(b)
                ? Math.min(12, Math.max(-12, b))
                : 0
            )
          : [...EQ_PRESETS["NAAT VOICE"]];

      const imported: PedalPreset = {
        id: `custom-${Date.now()}`,
        name:
          typeof parsed.name === "string" && parsed.name.trim()
            ? parsed.name.trim().slice(0, 32)
            : `Imported ${customPresets.length + 1}`,
        mode: nextMode,
        routing: nextRouting,
        delayTimeMs: nextDelay,
        feedback: nextFeedback,
        eLevel: nextELevel,
        pingPong: typeof parsed.pingPong === "boolean" ? parsed.pingPong : true,
        micBoostDb:
          typeof parsed.micBoostDb === "number" && Number.isFinite(parsed.micBoostDb)
            ? Math.min(18, Math.max(-6, parsed.micBoostDb))
            : 4,
        outputBoostDb:
          typeof parsed.outputBoostDb === "number" &&
          Number.isFinite(parsed.outputBoostDb)
            ? Math.min(12, Math.max(-6, parsed.outputBoostDb))
            : 2,
        eqBands: nextEq,
        eqLiveMic: typeof parsed.eqLiveMic === "boolean" ? parsed.eqLiveMic : true,
        eqFileEcho:
          typeof parsed.eqFileEcho === "boolean" ? parsed.eqFileEcho : true,
      };

      persistCustomPresets([imported, ...customPresets]);
      applyPedalPreset(imported);
      return true;
    } catch {
      return false;
    }
  };

  const cycleTheme = () => {
    setTheme((prev) =>
      prev === "MARSHALL" ? "CLASSIC" : prev === "CLASSIC" ? "OBSIDIAN" : "MARSHALL"
    );
  };

  const resetAllSettings = () => {
    setPedalActive(true);
    setMode("TAPE");
    setRouting("DUAL");
    setDelayTimeMs(480);
    setFeedback(0.36);
    setELevel(0.72);
    setPingPong(true);
    setHoldLoop(false);
    setMicBoostDb(4);
    setOutputBoostDb(2);
    setLimiterOn(true);
    setEqLiveMic(true);
    setEqFileEcho(true);
    applyEqPreset("NAAT VOICE");
  };

  const modes: DelayMode[] = ["STANDARD", "ANALOG", "TAPE", "MOD"];
  const tabs: BottomTab[] = [
    "LIVE MIC",
    "FILE ECHO",
    "PRESETS",
    "EQUALIZER",
    "SETTINGS",
  ];
  const isMarshall = theme === "MARSHALL";
  const isObsidian = theme === "OBSIDIAN";
  const t = UI_STRINGS[lang];

  const rootFontClass =
    lang === "URDU"
      ? "font-urdu-noori"
      : lang === "HINDI"
      ? "font-[var(--font-hindi)]"
      : "font-[var(--font-sans)]";

  const eLevelScale = (eLevel * 10).toFixed(1);
  const feedbackScale = ((feedback / 0.78) * 10).toFixed(1);
  const timeScale = (((delayTimeMs - 60) / (1200 - 60)) * 10).toFixed(1);

  const secondaryActionBtn = isMarshall
    ? "bg-gradient-to-b from-[#e9c46a] to-[#b38224] text-[#14110c] border-[#fff0be]/60 shadow-[0_2px_0_#4a3207]"
    : isObsidian
    ? "bg-gradient-to-b from-[#f4f4f5] to-[#9ca3af] text-zinc-950 border-white/70 shadow-[0_2px_0_#18181b]"
    : "bg-gradient-to-b from-[#2b74f5] to-[#174ec2] text-white border-blue-200/50 shadow-[0_2px_0_#103482]";

  return (
    <main
      dir="ltr"
      className={`min-h-screen overflow-x-hidden flex items-center justify-center p-2 sm:p-3 ${rootFontClass} ${
        isMarshall
          ? "bg-[radial-gradient(circle_at_top,#2a1f14,#090807_72%)] text-amber-100"
          : isObsidian
          ? "bg-[radial-gradient(circle_at_top,#1f232a,#060709_74%)] text-zinc-100"
          : "bg-[#12151c] text-zinc-900"
      }`}
    >
      <OnboardingModal
        open={guideOpen}
        theme={theme}
        onClose={handleCloseGuide}
      />

      <div
        className={`w-full max-w-md min-w-0 rounded-[24px] sm:rounded-[28px] overflow-hidden transition-all duration-300 ${
          isMarshall
            ? "bg-gradient-to-b from-[#2f261d] via-[#18130f] to-[#0b0908] border-2 border-[#cfa046]/85 shadow-[0_28px_65px_rgba(0,0,0,0.96),0_9px_0_#3f2d0f,0_13px_0_#070605,inset_0_2px_1px_rgba(255,232,168,0.35)]"
            : isObsidian
            ? "bg-gradient-to-b from-[#262a32] via-[#13161b] to-[#08090b] border-2 border-zinc-400/60 shadow-[0_28px_65px_rgba(0,0,0,0.98),0_9px_0_#181a20,0_13px_0_#040405,inset_0_2px_1px_rgba(255,255,255,0.24)]"
            : "bg-gradient-to-b from-[#faf6ec] via-[#f1ead8] to-[#e4d9be] border-2 border-stone-300 shadow-[0_22px_50px_rgba(0,0,0,0.82),0_8px_0_#9b8f72,0_12px_0_#1e232d,inset_0_2px_1px_rgba(255,255,255,0.95)]"
        }`}
      >
        {/* Top Control Deck */}
        <div
          className={`p-3 sm:p-3.5 border-b ${
            isMarshall
              ? "bg-[radial-gradient(circle_at_20%_0%,#2a2117,#120f0c_65%,#090807)] text-amber-100 border-amber-500/35"
              : isObsidian
              ? "bg-[radial-gradient(circle_at_20%_0%,#22262e,#0f1116_65%,#07080a)] text-zinc-100 border-zinc-600/40"
              : "bg-gradient-to-b from-[#17191f] via-[#12141a] to-[#0d0f14] text-zinc-100 border-slate-800"
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="text-[9px] font-mono tracking-widest uppercase opacity-65 leading-tight shrink-0">
              <div>IN</div>
              <div className="mt-0.5">OUT</div>
            </div>

            <div className="flex flex-col items-center">
              <span className="text-[9px] font-mono font-bold tracking-[0.24em] uppercase opacity-80">
                CHECK
              </span>
              <span
                className={`mt-1 h-2.5 w-2.5 rounded-full transition-all duration-200 ${
                  pedalActive
                    ? "bg-emerald-400 shadow-[0_0_12px_#34d399,inset_0_1px_2px_#fff]"
                    : "bg-red-500 shadow-[0_0_12px_#ef4444,inset_0_1px_2px_#fff]"
                }`}
              />
            </div>

            <span
              className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded border shrink-0 ${
                isMarshall
                  ? "border-amber-400/35 text-amber-200/85"
                  : isObsidian
                  ? "border-zinc-400/35 text-zinc-200/90"
                  : "border-sky-400/35 text-sky-300"
              }`}
            >
              {t.freeBadge}
            </span>
          </div>

          {/* Knobs + Right Scale */}
          <div className="mt-2 grid grid-cols-12 items-start gap-1">
            <div className="col-span-9 grid grid-cols-3 gap-1 sm:gap-1.5 min-w-0">
              <RotaryKnob
                label="E.LEVEL"
                readout={
                  !isMarshall
                    ? `${eLevelScale} · ${Math.round(eLevel * 100)}%`
                    : `${Math.round(eLevel * 100)}%`
                }
                min={0}
                max={1}
                step={0.01}
                value={eLevel}
                theme={theme}
                onChange={setELevel}
              />
              <RotaryKnob
                label="FEEDBACK"
                readout={
                  !isMarshall
                    ? `${feedbackScale} · ${Math.round(feedback * 100)}%`
                    : `${Math.round(feedback * 100)}%`
                }
                min={0}
                max={0.78}
                step={0.01}
                value={feedback}
                theme={theme}
                onChange={setFeedback}
              />
              <RotaryKnob
                label="TIME"
                readout={
                  !isMarshall
                    ? `${timeScale} · ${delayTimeMs}ms`
                    : `${delayTimeMs}ms`
                }
                min={60}
                max={1200}
                step={10}
                value={delayTimeMs}
                theme={theme}
                onChange={(val) => {
                  setDelayTimeMs(val);
                  setTapBpm(
                    Math.min(240, Math.max(40, Math.round(60000 / val)))
                  );
                }}
              />
            </div>

            <div className="col-span-3 pt-3 text-[8px] font-mono tracking-wider uppercase leading-tight opacity-80 border-l border-white/10 pl-1.5 space-y-0.5 min-w-0">
              <div className="font-bold truncate">MODULATE</div>
              <div className="opacity-70 truncate">3200ms</div>
              <div className="opacity-70 truncate">800ms</div>
              <div className="opacity-70 truncate">200ms</div>
              <div className="opacity-70 truncate">50ms</div>
              <div className="font-bold truncate">ANALOG</div>
            </div>
          </div>

          <div className="mt-2 grid grid-cols-4 gap-1">
            {modes.map((m) => {
              const selected = mode === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`py-1 px-0.5 rounded-lg text-[8px] sm:text-[9px] font-mono font-bold tracking-tight uppercase transition-all cursor-pointer active:translate-y-0.5 truncate ${
                    selected
                      ? isMarshall
                        ? "bg-gradient-to-b from-[#f6d78a] via-[#d4a338] to-[#9b6c13] text-[#14110c] border border-[#ffe8ad]/70 shadow-[0_3px_0_#4a3207]"
                        : isObsidian
                        ? "bg-gradient-to-b from-[#ffffff] via-[#d4d4d8] to-[#8e8e96] text-zinc-950 border border-white/80 shadow-[0_3px_0_#27272a]"
                        : "bg-[#2b74f5] text-white border border-blue-300/50 shadow-[0_0_10px_rgba(43,116,245,0.45)]"
                      : isMarshall
                      ? "bg-gradient-to-b from-[#29231d] to-[#161310] text-amber-100/75 border border-amber-500/20 shadow-[0_3px_0_#080706]"
                      : isObsidian
                      ? "bg-gradient-to-b from-[#23262e] to-[#121419] text-zinc-300 border border-zinc-600/30 shadow-[0_3px_0_#060708]"
                      : "bg-slate-900 text-slate-400 border border-slate-800"
                  }`}
                >
                  {m}
                </button>
              );
            })}
          </div>

          <div className="mt-2 flex items-center justify-between gap-2 text-[9px] opacity-75">
            <span className="truncate">{t.tapHoldHint}</span>
            <span className="font-mono shrink-0">
              {routing} · {tapBpm} BPM · ~{latencyMs}ms
            </span>
          </div>

          {feedbackBlocked && (
            <div className="mt-1.5 rounded-lg bg-rose-950/90 border border-rose-500/70 px-2.5 py-1 text-[10px] font-mono text-rose-200">
              FEEDBACK BLOCKED — Auto-damped high oscillation
            </div>
          )}
        </div>

        {/* Middle Pedal Deck */}
        <div
          className={`p-3 sm:p-3.5 space-y-2 ${
            isMarshall
              ? "bg-gradient-to-b from-[#1b1611] via-[#130f0c] to-[#0e0c0a] text-amber-100"
              : isObsidian
              ? "bg-gradient-to-b from-[#191c22] via-[#111318] to-[#0a0b0e] text-zinc-100"
              : "bg-gradient-to-b from-[#faf6ec] to-[#e6dcc4] text-zinc-900"
          }`}
        >
          <div className="grid grid-cols-2 gap-1.5 text-[9px] font-bold uppercase">
            <div
              className={`flex items-center justify-between gap-1.5 rounded-lg px-2 py-1.5 border min-w-0 ${
                isMarshall || isObsidian
                  ? "bg-black/25 border-white/10"
                  : "bg-white/75 border-stone-300/90"
              }`}
            >
              <div className="min-w-0">
                <div
                  className={`truncate ${
                    isMarshall
                      ? "text-amber-200"
                      : isObsidian
                      ? "text-zinc-100"
                      : "text-zinc-900"
                  }`}
                >
                  {t.recordLabel}
                </div>
                <div className="text-[8px] opacity-65 truncate">
                  {t.liveEchoSub}
                </div>
              </div>
              <button
                type="button"
                onClick={toggleRecord}
                className={`h-7 px-2.5 rounded-md border flex items-center justify-center cursor-pointer active:translate-y-0.5 shrink-0 ${
                  isRecording
                    ? "bg-rose-600 text-white border-rose-300 shadow-[0_2px_0_#4c0519]"
                    : secondaryActionBtn
                }`}
              >
                <Disc className="h-3 w-3" />
              </button>
            </div>

            <div
              className={`flex items-center justify-between gap-1.5 rounded-lg px-2 py-1.5 border min-w-0 ${
                isMarshall || isObsidian
                  ? "bg-black/25 border-white/10"
                  : "bg-white/75 border-stone-300/90"
              }`}
            >
              <button
                type="button"
                onClick={() => setPingPong((p) => !p)}
                className={`h-7 px-2 rounded-md border font-mono font-bold cursor-pointer active:translate-y-0.5 shrink-0 ${
                  pingPong
                    ? secondaryActionBtn
                    : "bg-zinc-800 text-zinc-200 border-zinc-700 shadow-[0_2px_0_#09090b]"
                }`}
              >
                L↔R
              </button>
              <div className="text-right min-w-0">
                <div
                  className={`truncate ${
                    isMarshall
                      ? "text-amber-200"
                      : isObsidian
                      ? "text-zinc-100"
                      : "text-zinc-900"
                  }`}
                >
                  {t.pingPongLabel}
                </div>
                <div className="text-[8px] font-mono opacity-65">
                  ({pingPong ? "ON" : "OFF"})
                </div>
              </div>
            </div>

            <div
              className={`flex items-center justify-between gap-1.5 rounded-lg px-2 py-1.5 border min-w-0 ${
                isMarshall || isObsidian
                  ? "bg-black/25 border-white/10"
                  : "bg-white/75 border-stone-300/90"
              }`}
            >
              <div className="min-w-0">
                <div
                  className={`truncate ${
                    isMarshall
                      ? "text-amber-200"
                      : isObsidian
                      ? "text-zinc-100"
                      : "text-zinc-900"
                  }`}
                >
                  {t.tapTempoLabel}
                </div>
                <div className="text-[8px] font-mono opacity-65">
                  ({tapBpm} BPM)
                </div>
              </div>
              <button
                type="button"
                onClick={handleTapTempo}
                className={`h-7 px-2.5 rounded-md border font-mono cursor-pointer active:translate-y-0.5 shrink-0 ${secondaryActionBtn}`}
              >
                TAP
              </button>
            </div>

            <div
              className={`flex items-center justify-between gap-1.5 rounded-lg px-2 py-1.5 border min-w-0 ${
                isMarshall || isObsidian
                  ? "bg-black/25 border-white/10"
                  : "bg-white/75 border-stone-300/90"
              }`}
            >
              <button
                type="button"
                onClick={() => setHoldLoop((h) => !h)}
                className={`h-7 px-2 rounded-md border font-mono font-bold cursor-pointer active:translate-y-0.5 shrink-0 ${
                  holdLoop
                    ? isObsidian
                      ? "bg-gradient-to-b from-white to-zinc-300 text-zinc-950 border-white shadow-[0_2px_0_#27272a]"
                      : "bg-gradient-to-b from-amber-400 to-amber-600 text-zinc-950 border-amber-200 shadow-[0_2px_0_#78350f]"
                    : isMarshall
                    ? "bg-gradient-to-b from-[#2c251e] to-[#171310] text-amber-200 border-amber-500/25 shadow-[0_2px_0_#080706]"
                    : isObsidian
                    ? "bg-gradient-to-b from-[#2b2f38] to-[#16181d] text-zinc-100 border-zinc-500/35 shadow-[0_2px_0_#08090b]"
                    : "bg-gradient-to-b from-[#2b74f5] to-[#174ec2] text-white border-blue-200/50 shadow-[0_2px_0_#103482]"
                }`}
              >
                LOOP
              </button>
              <div className="text-right min-w-0">
                <div
                  className={`truncate ${
                    isMarshall
                      ? "text-amber-200"
                      : isObsidian
                      ? "text-zinc-100"
                      : "text-zinc-900"
                  }`}
                >
                  {t.holdLabel}
                </div>
                <div className="text-[8px] truncate opacity-65">
                  {t.echoLoopSub}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 px-0.5">
            <div className="min-w-0">
              <span
                className={`font-serif text-lg sm:text-xl font-bold tracking-tight ${
                  isMarshall
                    ? "bg-gradient-to-r from-[#fff2c6] via-[#e5be63] to-[#b88628] bg-clip-text text-transparent"
                    : isObsidian
                    ? "bg-gradient-to-r from-white via-zinc-300 to-zinc-500 bg-clip-text text-transparent"
                    : "text-[#1d5bd6]"
                }`}
              >
                Sada-e-Noor
              </span>
              <span
                className={`ml-1.5 text-[9px] font-mono font-bold uppercase ${
                  isMarshall
                    ? "text-amber-300/80"
                    : isObsidian
                    ? "text-zinc-300/85"
                    : "text-zinc-700"
                }`}
              >
                {isMarshall ? "MARSHALL" : isObsidian ? "OBSIDIAN" : "DD-8"}
              </span>
            </div>

            <span
              className={`text-[9px] font-mono truncate ${
                isMarshall
                  ? "text-amber-200/70"
                  : isObsidian
                  ? "text-zinc-300/75"
                  : "text-zinc-600"
              }`}
            >
              {micStatus}
            </span>
          </div>

          {/* Real DD-8 Recessed Stomp Plate + Watermark */}
          <div
            className={`relative rounded-xl p-1.5 border ${
              isMarshall
                ? "bg-gradient-to-b from-[#231c15] via-[#120f0c] to-[#080706] border-amber-500/40 shadow-[inset_0_5px_14px_rgba(0,0,0,0.96),0_1px_0_rgba(255,225,155,0.18)]"
                : isObsidian
                ? "bg-gradient-to-b from-[#20232a] via-[#101216] to-[#07080a] border-zinc-400/35 shadow-[inset_0_5px_14px_rgba(0,0,0,0.98),0_1px_0_rgba(255,255,255,0.14)]"
                : "bg-gradient-to-b from-[#d8d0be] via-[#c7bea8] to-[#b2a890] border-stone-400/90 shadow-[inset_0_4px_10px_rgba(0,0,0,0.35),0_1px_0_rgba(255,255,255,0.8)]"
            }`}
          >
            <span
              className={`pointer-events-none absolute top-1.5 left-1.5 h-1.5 w-1.5 rounded-full ${
                isMarshall
                  ? "bg-amber-400/35"
                  : isObsidian
                  ? "bg-zinc-300/40"
                  : "bg-stone-600/45"
              }`}
            />
            <span
              className={`pointer-events-none absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full ${
                isMarshall
                  ? "bg-amber-400/35"
                  : isObsidian
                  ? "bg-zinc-300/40"
                  : "bg-stone-600/45"
              }`}
            />

            <button
              type="button"
              onClick={() => {
                ensureAudioGraph();
                setPedalActive((prev) => !prev);
              }}
              className={`relative w-full py-2.5 px-3 rounded-lg border transition-all duration-100 flex flex-col items-center justify-center gap-0.5 cursor-pointer select-none ${
                pedalActive
                  ? isMarshall
                    ? "translate-y-1 bg-gradient-to-b from-[#2e261d] via-[#1b1611] to-[#100d0a] text-amber-100 border-amber-300/45 shadow-[inset_0_4px_10px_rgba(0,0,0,0.95),0_1px_0_rgba(255,232,168,0.22)]"
                    : isObsidian
                    ? "translate-y-1 bg-gradient-to-b from-[#2b2f38] via-[#181b20] to-[#0e1013] text-zinc-100 border-zinc-300/40 shadow-[inset_0_4px_10px_rgba(0,0,0,0.96),0_1px_0_rgba(255,255,255,0.16)]"
                    : "translate-y-1 bg-gradient-to-b from-[#f7f2e7] via-[#ebe3cf] to-[#dcd2b8] text-zinc-900 border-stone-400 shadow-[inset_0_3px_8px_rgba(0,0,0,0.24),0_1px_0_rgba(255,255,255,0.9)]"
                  : isMarshall
                  ? "bg-gradient-to-b from-[#3a342c] via-[#221d17] to-[#13100d] text-zinc-200 border-amber-200/20 shadow-[0_5px_0_#070605,0_8px_14px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(255,245,214,0.25)] active:translate-y-1"
                  : isObsidian
                  ? "bg-gradient-to-b from-[#363b45] via-[#20242b] to-[#111317] text-zinc-100 border-zinc-300/25 shadow-[0_5px_0_#060708,0_8px_14px_rgba(0,0,0,0.9),inset_0_1px_1px_rgba(255,255,255,0.22)] active:translate-y-1"
                  : "bg-gradient-to-b from-[#ffffff] via-[#f4eee0] to-[#e2d7bc] text-zinc-900 border-stone-400 shadow-[0_4px_0_#8f8368,0_6px_12px_rgba(0,0,0,0.28),inset_0_1px_0_#ffffff] active:translate-y-1"
              }`}
            >
              <span
                className={`pointer-events-none absolute right-2 bottom-1.5 text-[8px] font-mono tracking-normal select-none ${
                  isMarshall
                    ? "text-amber-200/50"
                    : isObsidian
                    ? "text-zinc-300/55"
                    : "text-zinc-600/75"
                }`}
              >
                by Mohammad Hassan
              </span>

              <span
                className={`font-mono text-xl sm:text-2xl font-black tracking-[0.25em] ${
                  isMarshall
                    ? "bg-gradient-to-b from-[#fff3c9] via-[#e2b659] to-[#8a5d12] bg-clip-text text-transparent [filter:drop-shadow(0_1px_0_rgba(255,244,205,0.35))_drop-shadow(0_3px_4px_rgba(0,0,0,0.95))]"
                    : isObsidian
                    ? "bg-gradient-to-b from-white via-zinc-300 to-zinc-500 bg-clip-text text-transparent [filter:drop-shadow(0_1px_0_rgba(255,255,255,0.25))_drop-shadow(0_3px_4px_rgba(0,0,0,0.95))]"
                    : "text-[#1d5bd6] [text-shadow:0_1px_0_rgba(255,255,255,0.85)]"
                }`}
              >
                SDN
              </span>

              <span
                className={`text-[7.5px] font-mono tracking-[0.2em] uppercase text-center ${
                  isMarshall
                    ? "opacity-75 text-amber-100"
                    : isObsidian
                    ? "opacity-75 text-zinc-200"
                    : "text-zinc-600"
                }`}
              >
                DIGITAL DELAY · SADA-E-NOOR
              </span>

              <span
                className={`mt-0.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 border text-[8.5px] font-bold tracking-wider uppercase ${
                  isMarshall || isObsidian
                    ? "bg-black/80 text-zinc-100 border-white/15 shadow-[inset_0_2px_4px_rgba(0,0,0,0.9)]"
                    : "bg-white/90 text-zinc-900 border-stone-400/80 shadow-[inset_0_1px_3px_rgba(0,0,0,0.12)]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    pedalActive
                      ? "bg-emerald-500 shadow-[0_0_8px_#10b981]"
                      : "bg-rose-500 shadow-[0_0_8px_#f43f5e]"
                  }`}
                />
                {pedalActive ? t.engaged : t.bypassOn}
              </span>
            </button>
          </div>

          <PedalSubPanels
            activeTab={activeTab}
            lang={lang}
            theme={theme}
            routing={routing}
            onRoutingChange={setRouting}
            micActive={micActive}
            inputLevel={inputLevel}
            inputDevices={inputDevices}
            selectedDeviceId={selectedDeviceId}
            onSelectDevice={handleSelectDevice}
            onToggleMic={toggleMic}
            isRecording={isRecording}
            recordedUrl={recordedUrl}
            onToggleRecord={toggleRecord}
            fileName={fileName}
            filePlaying={filePlaying}
            fileRepeat={fileRepeat}
            onFileChange={handleFileChange}
            onToggleFileRepeat={() => setFileRepeat((r) => !r)}
            onToggleFilePlayback={toggleFilePlayback}
            allPresets={[...BUILTIN_PRESETS, ...customPresets]}
            customPresetIds={customPresets.map((p) => p.id)}
            newPresetName={newPresetName}
            onNewPresetNameChange={setNewPresetName}
            onApplyPreset={applyPedalPreset}
            onSavePreset={saveCustomPreset}
            onDeletePreset={deleteCustomPreset}
            onImportPreset={importPresetCode}
            eqBands={eqBands}
            activeEqPreset={activeEqPreset}
            eqLiveMic={eqLiveMic}
            eqFileEcho={eqFileEcho}
            onBandChange={handleBandChange}
            onApplyEqPreset={applyEqPreset}
            onToggleEqLiveMic={() => setEqLiveMic((v) => !v)}
            onToggleEqFileEcho={() => setEqFileEcho((v) => !v)}
            micBoostDb={micBoostDb}
            outputBoostDb={outputBoostDb}
            limiterOn={limiterOn}
            onThemeToggle={cycleTheme}
            onLangChange={setLang}
            onMicBoostChange={setMicBoostDb}
            onOutputBoostChange={setOutputBoostDb}
            onLimiterToggle={() => setLimiterOn((l) => !l)}
            onResetDefaults={resetAllSettings}
          />
        </div>

        {/* Bottom Dock + Guide & GitHub Bar */}
        <div
          className={`border-t ${
            isMarshall
              ? "bg-[#090807] border-amber-500/25 text-amber-100"
              : isObsidian
              ? "bg-[#08090b] border-zinc-600/30 text-zinc-100"
              : "bg-[#11151d] border-slate-800 text-slate-100"
          }`}
        >
          <nav className="grid grid-cols-5 p-1 gap-1">
            {tabs.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`py-1.5 px-0.5 rounded-lg text-[8px] sm:text-[9px] font-bold tracking-tight uppercase transition-all cursor-pointer active:translate-y-0.5 min-w-0 ${
                    active
                      ? isMarshall
                        ? "bg-gradient-to-b from-[#f5d485] to-[#c7932c] text-[#14110c] border border-[#ffe7a3]/70 shadow-[0_2px_0_#4a3207]"
                        : isObsidian
                        ? "bg-gradient-to-b from-white to-zinc-300 text-zinc-950 border border-white/80 shadow-[0_2px_0_#27272a]"
                        : "bg-[#2b74f5] text-white border border-blue-300/50"
                      : isMarshall
                      ? "bg-[#171513] text-amber-100/70 border border-white/10 hover:text-amber-200"
                      : isObsidian
                      ? "bg-[#14161b] text-zinc-300 border border-zinc-700/60 hover:text-white"
                      : "bg-[#1b202c] text-slate-300 border border-slate-700/80 hover:text-white"
                  }`}
                >
                  <TabIcon tab={tab} />
                  <span
                    className={`block truncate ${
                      lang === "URDU"
                        ? "font-urdu-noori text-[11px] leading-[1.6] normal-case"
                        : ""
                    }`}
                  >
                    {t.tabs[tab]}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="grid grid-cols-2 gap-1.5 px-2 pb-2 pt-0.5 text-[10px]">
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className={`py-1 px-2 rounded-lg border flex items-center justify-center gap-1.5 cursor-pointer ${
                isMarshall
                  ? "bg-[#151311] hover:bg-[#1e1b18] text-amber-200/90 border-white/10"
                  : isObsidian
                  ? "bg-[#13151a] hover:bg-[#1c1f26] text-zinc-200 border-zinc-700/60"
                  : "bg-[#181d28] hover:bg-[#222938] text-slate-200 border-slate-700/80"
              }`}
            >
              <Info className="h-3.5 w-3.5 shrink-0" />
              <span
                className={
                  lang === "URDU"
                    ? "font-urdu-noori text-[11px] leading-[1.5]"
                    : ""
                }
              >
                {t.guideBtn}
              </span>
            </button>

            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className={`py-1 px-2 rounded-lg border flex items-center justify-center gap-1.5 ${
                isMarshall
                  ? "bg-[#151311] hover:bg-[#1e1b18] text-amber-200/90 border-white/10"
                  : isObsidian
                  ? "bg-[#13151a] hover:bg-[#1c1f26] text-zinc-200 border-zinc-700/60"
                  : "bg-[#181d28] hover:bg-[#222938] text-slate-200 border-slate-700/80"
              }`}
            >
              <GitBranch className="h-3.5 w-3.5 shrink-0" />
              <span
                className={
                  lang === "URDU"
                    ? "font-urdu-noori text-[11px] leading-[1.5]"
                    : ""
                }
              >
                {t.githubBtn}
              </span>
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}