"use client";

import { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";
import dynamic from "next/dynamic";

import Terminal from "@/components/Terminal";
import SystemControls from "@/components/SystemControls";
import soundFX from "@/utils/SoundEffects";

// Dynamically import Three.js WebGL components with ssr: false to prevent Next.js server hangs and blank screen hydration crashes
const ThreeBackground = dynamic(() => import("@/components/ThreeBackground"), { ssr: false });
const ThreeHoloCore = dynamic(() => import("@/components/ThreeHoloCore"), { ssr: false });
const ThreeHoloGlobe = dynamic(() => import("@/components/ThreeHoloGlobe"), { ssr: false });
const ThreeWaveform = dynamic(() => import("@/components/ThreeWaveform"), { ssr: false });
const ThreeDataMatrix = dynamic(() => import("@/components/ThreeDataMatrix"), { ssr: false });

export default function Home() {
  const [socket, setSocket] = useState(null);
  
  // Navigation State
  const [activeTab, setActiveTab] = useState("DASHBOARD"); // DASHBOARD, SYSTEM, DATABASE, NETWORK, LOGS
  
  // System State
  const [status, setStatus] = useState("ready"); // ready, listening, processing, speaking, error
  const [statusMsg, setStatusMsg] = useState("F.R.I.D.A.Y. is online, Sir.");
  const [volume, setVolume] = useState(30);
  const [registeredApps, setRegisteredApps] = useState({});
  const [logs, setLogs] = useState([]);
  const [subtitle, setSubtitle] = useState("Standing by for vocal command...");
  const [transcription, setTranscription] = useState("");
  const [serverUrl, setServerUrl] = useState("http://localhost:8000");

  // Real-Time Telemetry State
  const [telemetry, setTelemetry] = useState({
    cpu: 23,
    ram: 61,
    swap: 18,
    disk: 45
  });

  // Time & Date State for Header Clock
  const [timeStr, setTimeStr] = useState("00:00:00");
  const [dateStr, setDateStr] = useState("JAN 01, 2026");

  // Audio recording references
  const audioContextRef = useRef(null);
  const processorRef = useRef(null);
  const streamRef = useRef(null);
  const leftChannelRef = useRef([]);
  const recordingLengthRef = useRef(0);
  const [isRecording, setIsRecording] = useState(false);

  // Manual panel form values
  const [customCommand, setCustomCommand] = useState("");
  const [customApp, setCustomApp] = useState("");

  // Helper to append lines to the terminal console
  const appendLog = (message) => {
    setLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`]);
  };

  const handleTabChange = (tab) => {
    soundFX.playClick();
    setActiveTab(tab);
  };

  useEffect(() => {
    // 1. Clock timer loop
    const clockTimer = setInterval(() => {
      const d = new Date();
      setTimeStr(d.toLocaleTimeString("en-US", { hour12: false }));
      setDateStr(
        d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }).toUpperCase()
      );
    }, 1000);

    // 2. Determine backend URL dynamically based on frontend location
    const hostname = window.location.hostname;
    const backendUrl = `http://${hostname}:8000`;
    setServerUrl(backendUrl);
    
    appendLog(`Connecting pipeline to backend: ${backendUrl}...`);

    // 3. Initialize socket connection
    const newSocket = io(backendUrl, {
      transports: ["websocket"],
      reconnectionAttempts: 5,
      timeout: 10000,
    });

    setSocket(newSocket);

    // Fetch initial config
    fetch(`${backendUrl}/status`)
      .then((res) => res.json())
      .then((data) => {
        if (data.volume !== undefined) setVolume(data.volume);
        if (data.registered_apps) setRegisteredApps(data.registered_apps);
        appendLog("Loaded system configuration and app registry.");
      })
      .catch((err) => {
        appendLog(`Telemetry Sync Warning: ${err.message}`);
      });

    // Socket listeners
    newSocket.on("connect", () => {
      appendLog("Secure socket pipeline established.");
      setStatus("ready");
      soundFX.playLaunch();
    });

    newSocket.on("disconnect", () => {
      appendLog("Warning: Server connection closed.");
      setStatus("error");
      setStatusMsg("Connection Offline");
      soundFX.playStateChange("error");
    });

    newSocket.on("status_update", (data) => {
      if (data.status) {
        setStatus(data.status);
        soundFX.playStateChange(data.status);
      }
      if (data.message) {
        setStatusMsg(data.message);
        setSubtitle(data.message);
      }
      appendLog(`Core Status: ${data.message}`);
    });

    newSocket.on("log_message", (data) => {
      if (data.log) {
        setLogs((prev) => [...prev, data.log]);
      }
    });

    newSocket.on("user_transcription", (data) => {
      if (data.text) {
        setTranscription(data.text);
        setSubtitle(`Speech Input: "${data.text}"`);
        appendLog(`Voice Query Parsed: "${data.text}"`);
      }
    });

    newSocket.on("agent_reply", (data) => {
      if (data.text) {
        setSubtitle(data.text);
        appendLog(`F.R.I.D.A.Y. Reply: "${data.text}"`);
        if (data.audio) {
          playAudioBase64(data.audio);
        } else {
          setStatus("ready");
          setStatusMsg("F.R.I.D.A.Y. is ready.");
          soundFX.playStateChange("ready");
        }
      }
    });

    newSocket.on("volume_update", (data) => {
      if (data.level !== undefined) {
        setVolume(data.level);
        appendLog(`System volume synched: ${data.level}%`);
      }
    });

    newSocket.on("system_telemetry", (data) => {
      setTelemetry({
        cpu: Math.round(data.cpu),
        ram: Math.round(data.ram),
        swap: Math.round(data.swap),
        disk: Math.round(data.disk)
      });
    });

    return () => {
      clearInterval(clockTimer);
      newSocket.disconnect();
    };
  }, []);

  // Play vocal feedback
  const playAudioBase64 = (base64Data) => {
    try {
      const audioUrl = `data:audio/mp3;base64,${base64Data}`;
      const audio = new Audio(audioUrl);
      setStatus("speaking");
      soundFX.playStateChange("speaking");
      
      audio.onended = () => {
        setStatus("ready");
        setStatusMsg("F.R.I.D.A.Y. is ready.");
        soundFX.playStateChange("ready");
      };
      audio.onerror = () => {
        setStatus("ready");
        setStatusMsg("F.R.I.D.A.Y. is ready.");
      };
      
      audio.play().catch((err) => {
        console.error("Autoplay bypass: ", err);
        setStatus("ready");
      });
    } catch (e) {
      appendLog(`Audio play error: ${e}`);
      setStatus("ready");
    }
  };

  // Mic capturing to 16kHz WAV
  const startRecording = async () => {
    if (isRecording || status === "listening" || status === "processing") return;
    
    soundFX.playClick();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      appendLog("CRITICAL: Microphone API is blocked on this origin! Mobile browsers require HTTPS or localhost.");
      setStatus("error");
      setStatusMsg("Mic Blocked (Need HTTPS)");
      soundFX.playStateChange("error");
      return;
    }

    leftChannelRef.current = [];
    recordingLengthRef.current = 0;
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      audioContextRef.current = audioContext;

      const source = audioContext.createMediaStreamSource(stream);
      const processor = audioContext.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        leftChannelRef.current.push(new Float32Array(inputData));
        recordingLengthRef.current += inputData.length;
      };

      source.connect(processor);
      processor.connect(audioContext.destination);

      setIsRecording(true);
      setStatus("listening");
      setStatusMsg("Listening to query...");
      setSubtitle("Recording voice command pattern...");
      soundFX.playStateChange("listening");
    } catch (err) {
      appendLog(`Mic Auth Error: ${err.message}`);
      setStatus("error");
      soundFX.playStateChange("error");
    }
  };

  const stopRecording = () => {
    if (!isRecording) return;
    setIsRecording(false);
    setStatus("processing");
    setStatusMsg("Transcribing query...");
    soundFX.playStateChange("processing");

    const sampleRate = audioContextRef.current ? audioContextRef.current.sampleRate : 16000;
    if (processorRef.current) processorRef.current.disconnect();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
    if (audioContextRef.current) audioContextRef.current.close();

    const leftBuffer = flattenArray(leftChannelRef.current, recordingLengthRef.current);
    const wavBlob = createWavBlob(leftBuffer, sampleRate);
    
    if (socket && socket.connected) {
      socket.emit("audio_command", { audio: wavBlob });
    } else {
      setStatus("error");
      soundFX.playStateChange("error");
    }
  };

  const flattenArray = (channelBuffer, recordingLength) => {
    const result = new Float32Array(recordingLength);
    let offset = 0;
    for (let i = 0; i < channelBuffer.length; i++) {
      const buffer = channelBuffer[i];
      result.set(buffer, offset);
      offset += buffer.length;
    }
    return result;
  };

  const writeUTFBytes = (view, offset, string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };

  const createWavBlob = (samples, sampleRate) => {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);

    writeUTFBytes(view, 0, "RIFF");
    view.setUint32(4, 36 + samples.length * 2, true);
    writeUTFBytes(view, 8, "WAVE");
    writeUTFBytes(view, 12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeUTFBytes(view, 36, "data");
    view.setUint32(40, samples.length * 2, true);

    let offset = 44;
    for (let i = 0; i < samples.length; i++, offset += 2) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    return new Blob([view], { type: "audio/wav" });
  };

  // Controller Handlers
  const handleVolumeChange = (level) => {
    setVolume(level);
    if (socket && socket.connected) {
      socket.emit("set_volume", { level });
    }
  };

  const handleLaunchApp = (appKey) => {
    soundFX.playLaunch();
    appendLog(`Requesting launcher for: "${appKey}"`);
    if (socket && socket.connected) {
      socket.emit("launch_app", { app_key: appKey });
    }
  };

  const handleSendTextCommand = (text) => {
    if (!text.trim()) return;
    soundFX.playClick();
    appendLog(`Text Override dispatched: "${text}"`);
    if (socket && socket.connected) {
      socket.emit("text_command", { text });
    }
  };

  // Radial calculation for the Circular overview percentage dial
  const averageUsage = Math.round((telemetry.cpu + telemetry.ram) / 2);

  return (
    <main className="min-h-screen bg-black text-cyan-400 font-mono p-4 md:p-6 flex flex-col items-center justify-between overflow-x-hidden relative selection:bg-cyan-500/30 selection:text-white">
      
      {/* 3D WebGL Ambient Cyber Background */}
      <ThreeBackground />

      {/* HUD HEADER PANEL */}
      <header className="w-full max-w-7xl flex items-center justify-between border-b border-cyan-500/30 pb-4 mb-6 z-10 glass-panel px-6 py-3 rounded-xl hud-corner shadow-lg">
        {/* Left header log info */}
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl border border-cyan-400/50 flex items-center justify-center bg-cyan-950/40 shadow-[0_0_15px_rgba(34,211,238,0.4)]">
            <span className="text-lg font-black text-white animate-pulse">⚡</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black tracking-[0.25em] text-white drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]">
                FRIDAY
              </h1>
              <span className="text-[9px] bg-cyan-950 border border-cyan-500/40 px-1.5 py-0.5 rounded text-cyan-300 font-bold">
                OS v9.5
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className={`w-2 h-2 rounded-full shadow-[0_0_8px_currentColor] ${status === "error" ? "bg-red-500 text-red-500 animate-pulse" : "bg-emerald-400 text-emerald-400 animate-pulse"}`} />
              <span className="text-[9px] text-cyan-300 font-bold uppercase tracking-widest">
                {status === "error" ? "SYSTEM OFFLINE" : "NEURAL KERNEL ONLINE"}
              </span>
            </div>
          </div>
        </div>

        {/* Center navigation tabs */}
        <nav className="hidden md:flex items-center gap-3 text-xs font-bold tracking-widest text-cyan-500">
          {["DASHBOARD", "SYSTEM", "DATABASE", "NETWORK", "LOGS"].map((tab) => (
            <button
              key={tab}
              onClick={() => handleTabChange(tab)}
              className={`px-4 py-2 rounded-lg transition-all cursor-pointer relative ${
                activeTab === tab
                  ? "text-white bg-cyan-500/20 border border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.4)]"
                  : "hover:text-cyan-300 hover:bg-cyan-950/30 border border-transparent"
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>

        {/* Right header clock */}
        <div className="text-right border-l border-cyan-500/20 pl-6">
          <span className="text-base font-black text-white tracking-widest block drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]">
            {timeStr}
          </span>
          <span className="text-[10px] text-cyan-400 block mt-0.5 tracking-widest uppercase font-bold">
            {dateStr}
          </span>
        </div>
      </header>

      {/* MAIN HUD CONTENT PANEL */}
      <div className="w-full max-w-7xl flex-1 flex flex-col z-10">
        {activeTab === "DASHBOARD" && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
            
            {/* ================= LEFT COLUMN ================= */}
            <section className="md:col-span-3 flex flex-col gap-6 justify-between">
              
              {/* Box 1: System Overview Radial Dial */}
              <div className="glass-panel hud-corner p-5 rounded-xl flex flex-col justify-between h-[210px]">
                <span className="text-[10px] text-cyan-300 tracking-[0.2em] font-extrabold uppercase border-b border-cyan-500/20 pb-1.5 flex justify-between items-center">
                  <span>SYSTEM OVERVIEW</span>
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                </span>
                <div className="flex items-center justify-between mt-3">
                  <div className="relative w-22 h-22 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="44" cy="44" r="38" className="stroke-cyan-950 fill-none" strokeWidth="4" />
                      <circle
                        cx="44"
                        cy="44"
                        r="38"
                        className="stroke-cyan-400 fill-none transition-all duration-700"
                        strokeWidth="4.5"
                        strokeDasharray="238.7"
                        strokeDashoffset={238.7 - (238.7 * (100 - averageUsage)) / 100}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center font-mono">
                      <span className="text-base font-black text-white drop-shadow-[0_0_6px_rgba(34,211,238,0.8)]">{100 - averageUsage}%</span>
                      <span className="text-[7px] text-cyan-400 font-bold uppercase tracking-widest">OPTIMAL</span>
                    </div>
                  </div>
                  
                  {/* Telemetry text info */}
                  <div className="flex-1 ml-4 space-y-2.5 text-xs font-mono">
                    <div className="flex justify-between border-b border-cyan-950/40 pb-1">
                      <span className="text-cyan-400 font-semibold">CPU</span>
                      <span className="text-white font-black">{telemetry.cpu}%</span>
                    </div>
                    <div className="flex justify-between border-b border-cyan-950/40 pb-1">
                      <span className="text-cyan-400 font-semibold">RAM</span>
                      <span className="text-white font-black">{telemetry.ram}%</span>
                    </div>
                    <div className="flex justify-between border-b border-cyan-950/40 pb-1">
                      <span className="text-cyan-400 font-semibold">SWAP</span>
                      <span className="text-white font-black">{telemetry.swap}%</span>
                    </div>
                  </div>
                </div>
                <div className="text-[10px] text-emerald-400 font-extrabold border-t border-cyan-500/20 pt-2.5 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)] animate-pulse" />
                  <span>ALL SYSTEMS OPERATIONAL</span>
                </div>
              </div>

              {/* Box 2: Core Modules */}
              <div className="glass-panel hud-corner p-5 rounded-xl flex flex-col h-[270px] justify-between">
                <span className="text-[10px] text-cyan-300 tracking-[0.2em] font-extrabold uppercase border-b border-cyan-500/20 pb-1.5 block">
                  NEURAL MODULES
                </span>
                <div className="space-y-2.5 text-[10px] flex-1 overflow-y-auto mt-2 pr-1">
                  {[
                    "VOICE RECOGNITION",
                    "3D WEBGL ENGINE",
                    "NEURAL SYNTHESIS",
                    "DATA MATRIX VAULT",
                    "OPTICAL SENSORS",
                    "POWER MANAGEMENT",
                    "THREAT DETECTION",
                  ].map((module) => (
                    <div key={module} className="flex items-center justify-between py-1 border-b border-cyan-950/30">
                      <span className="text-cyan-300 font-semibold tracking-wider">&bull; {module}</span>
                      <span className="text-emerald-400 font-bold flex items-center gap-1.5 bg-emerald-950/30 px-1.5 py-0.5 rounded border border-emerald-500/30">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        ONLINE
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Box 3: Network Status & 3D Globe */}
              <div className="glass-panel hud-corner p-5 rounded-xl flex flex-col justify-between h-[220px]">
                <span className="text-[10px] text-cyan-300 tracking-[0.2em] font-extrabold uppercase border-b border-cyan-500/20 pb-1.5 block">
                  GLOBAL NETWORK UPLINK
                </span>
                <div className="flex items-center justify-between mt-2">
                  <div className="w-28 h-28 relative overflow-hidden flex items-center justify-center">
                    <ThreeHoloGlobe />
                  </div>
                  <div className="flex-1 ml-4 space-y-1.5 text-[10px] font-mono">
                    <div className="flex justify-between border-b border-cyan-950/30 pb-0.5">
                      <span className="text-cyan-400">CONNECT</span>
                      <span className="text-emerald-400 font-bold">SECURED</span>
                    </div>
                    <div className="flex justify-between border-b border-cyan-950/30 pb-0.5">
                      <span className="text-cyan-400">UPLINK</span>
                      <span className="text-white font-bold">1.8 TB/s</span>
                    </div>
                    <div className="flex justify-between border-b border-cyan-950/30 pb-0.5">
                      <span className="text-cyan-400">DOWNLINK</span>
                      <span className="text-white font-bold">2.4 TB/s</span>
                    </div>
                    <div className="flex justify-between border-b border-cyan-950/30 pb-0.5">
                      <span className="text-cyan-400">LATENCY</span>
                      <span className="text-white font-bold">8ms</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-cyan-400">FIREWALL</span>
                      <span className="text-emerald-400 font-bold">QUANTUM</span>
                    </div>
                  </div>
                </div>
              </div>

            </section>

            {/* ================= CENTER COLUMN ================= */}
            <section className="md:col-span-6 flex flex-col justify-between gap-6 px-2">
              
              {/* Central 3D WebGL Hologram Core */}
              <div className="flex-1 flex items-center justify-center relative min-h-[360px] glass-panel hud-corner rounded-2xl p-4 shadow-2xl">
                <ThreeHoloCore status={status} />
              </div>

              {/* Bottom voice command and wave bar */}
              <div className="glass-panel hud-corner p-5 rounded-xl flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-cyan-500/20 pb-1.5">
                  <span className="text-[10px] text-cyan-300 tracking-[0.2em] font-extrabold uppercase flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                    VOICE INTERACTIVE BRIDGE
                  </span>
                  <span className="text-[10px] text-cyan-400 font-mono">
                    STATUS: <span className="text-white font-bold uppercase">{status}</span>
                  </span>
                </div>
                
                {/* Voice waveform + mic button */}
                <div className="flex items-center justify-between gap-4 border border-cyan-500/30 p-3 rounded-xl bg-black/60 relative overflow-hidden shadow-inner">
                  <div className="flex-1 flex flex-col justify-center min-h-[60px] pl-3 z-10">
                    <span className="text-[9px] text-cyan-400 font-bold uppercase tracking-widest block">
                      NEURAL AUDIO TRANSCRIPTION
                    </span>
                    <p className="text-sm text-white mt-1 font-bold tracking-wide italic break-words leading-relaxed drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]">
                      &ldquo;{subtitle}&rdquo;
                    </p>
                  </div>

                  {/* 3D WebGL Waveform Visualizer */}
                  <div className="absolute inset-0 pointer-events-none opacity-65 flex items-center justify-center">
                    <ThreeWaveform status={status} />
                  </div>

                  {/* Microphone glowing button */}
                  <button
                    onMouseDown={startRecording}
                    onMouseUp={stopRecording}
                    onMouseLeave={stopRecording}
                    onTouchStart={(e) => { e.preventDefault(); startRecording(); }}
                    onTouchEnd={(e) => { e.preventDefault(); stopRecording(); }}
                    className={`w-14 h-14 rounded-full border-2 flex items-center justify-center transition-all z-10 select-none relative cursor-pointer ${
                      isRecording
                        ? "bg-emerald-500/30 border-emerald-400 shadow-[0_0_25px_rgba(52,211,153,0.8)] scale-95 animate-pulse"
                        : "bg-cyan-950/60 border-cyan-400/60 hover:border-white hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(34,211,238,0.3)]"
                    }`}
                  >
                    <span className="text-2xl">{isRecording ? "🛑" : "🎙️"}</span>
                  </button>
                </div>
              </div>

              {/* Quick Launch Actions buttons */}
              <div className="grid grid-cols-6 gap-2.5">
                {[
                  { name: "HOLOGRAM", icon: "🌌", key: "paint" },
                  { name: "DATABASE", icon: "💾", key: "chrome" },
                  { name: "DIAGNOSTICS", icon: "🛠️", key: "notepad" },
                  { name: "SECURITY", icon: "🛡️", key: "cmd.exe" },
                  { name: "MEDIA", icon: "🎥", key: "browser" },
                  { name: "ENERGY", icon: "⚡", key: "calculator" },
                ].map((action) => (
                  <button
                    key={action.name}
                    onClick={() => handleLaunchApp(action.key)}
                    className="flex flex-col items-center justify-center p-3 border border-cyan-500/30 hover:border-cyan-300 hover:text-white rounded-xl bg-cyan-950/25 hover:bg-cyan-500/20 active:scale-95 transition-all text-center shadow-[0_0_10px_rgba(6,182,212,0.1)] hover:shadow-[0_0_15px_rgba(34,211,238,0.4)] cursor-pointer group"
                  >
                    <span className="text-base mb-1.5 group-hover:scale-110 transition-transform">{action.icon}</span>
                    <span className="text-[8px] text-cyan-300 font-extrabold uppercase tracking-wider block">{action.name}</span>
                  </button>
                ))}
              </div>

            </section>

            {/* ================= RIGHT COLUMN ================= */}
            <section className="md:col-span-3 flex flex-col gap-6 justify-between">
              
              {/* Box 1: Upcoming Schedule timeline */}
              <div className="glass-panel hud-corner p-5 rounded-xl flex flex-col h-[230px] justify-between">
                <span className="text-[10px] text-cyan-300 tracking-[0.2em] font-extrabold uppercase border-b border-cyan-500/20 pb-1.5 block">
                  MISSION SCHEDULE
                </span>
                <div className="space-y-3 text-xs overflow-y-auto pr-1 flex-1 mt-2 leading-normal">
                  {[
                    { time: "22:30", task: "SYSTEM MAINTENANCE", desc: "Routine Neural Checkup" },
                    { time: "23:15", task: "HOLOGRAM CALIBRATION", desc: "3D Matrix WebGL Sync" },
                    { time: "00:00", task: "DATABASE BACKUP", desc: "Quantum Vault Archive" },
                    { time: "01:30", task: "SECURITY SCAN", desc: "Deep Threat Analysis" },
                    { time: "02:45", task: "NETWORK OPTIMIZATION", desc: "Uplink Bandwidth Boost" },
                  ].map((item) => (
                    <div key={item.time} className="flex gap-3 border-b border-cyan-950/30 pb-2 last:border-0 last:pb-0">
                      <span className="text-white font-black bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-500/30 h-fit text-[10px]">
                        {item.time}
                      </span>
                      <div className="flex-1">
                        <span className="text-cyan-300 font-bold block tracking-wider text-[11px]">{item.task}</span>
                        <span className="text-cyan-500/80 block mt-0.5 text-[10px]">{item.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Box 2: System Diagnostics progress bars */}
              <div className="glass-panel hud-corner p-5 rounded-xl flex flex-col h-[230px] justify-between">
                <span className="text-[10px] text-cyan-300 tracking-[0.2em] font-extrabold uppercase border-b border-cyan-500/20 pb-1.5 block">
                  NEURAL DIAGNOSTICS
                </span>
                <div className="space-y-2.5 text-[10px] flex-1 flex flex-col justify-around mt-2">
                  {[
                    { name: "CPU PERFORMANCE", val: 100 - telemetry.cpu },
                    { name: "MEMORY HEALTH", val: 100 - telemetry.ram },
                    { name: "STORAGE VAULT", val: 100 - telemetry.disk },
                    { name: "QUANTUM INTEGRITY", val: 96 },
                    { name: "AI PROCESSING", val: status === "processing" ? 98 : 84 },
                  ].map((item) => (
                    <div key={item.name} className="space-y-1">
                      <div className="flex justify-between font-mono font-bold">
                        <span className="text-cyan-400">{item.name}</span>
                        <span className="text-white">{item.val}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-cyan-950/60 rounded-full border border-cyan-500/20 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-500 to-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.8)] transition-all duration-500 rounded-full"
                          style={{ width: `${item.val}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Box 3: Weather widget */}
              <div className="glass-panel hud-corner p-5 rounded-xl flex flex-col justify-between h-[210px]">
                <span className="text-[10px] text-cyan-300 tracking-[0.2em] font-extrabold uppercase border-b border-cyan-500/20 pb-1.5 block">
                  ENVIRONMENTAL SENSORS
                </span>
                
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl drop-shadow-[0_0_10px_rgba(34,211,238,0.6)]">🌧️</span>
                    <div>
                      <span className="text-2xl font-black text-white leading-none">24°C</span>
                      <span className="text-[9px] text-cyan-400 tracking-wider block mt-1 font-bold">LIGHT RAIN</span>
                    </div>
                  </div>
                  
                  {/* Weather details */}
                  <div className="text-[10px] space-y-1 text-right font-mono">
                    <div>HUMIDITY: <span className="text-white font-bold">78%</span></div>
                    <div>WIND: <span className="text-white font-bold">12 km/h</span></div>
                    <div>VISIBILITY: <span className="text-white font-bold">8.0 km</span></div>
                    <div>PRESSURE: <span className="text-white font-bold">1012 hPa</span></div>
                  </div>
                </div>

                {/* 5 day weather forecast */}
                <div className="grid grid-cols-5 gap-1.5 border-t border-cyan-500/20 pt-2.5 mt-2 text-[9px] text-center font-mono uppercase">
                  {[
                    { day: "MON", temp: "28°", icon: "🌧️" },
                    { day: "TUE", temp: "27°", icon: "🌧️" },
                    { day: "WED", temp: "29°", icon: "☁️" },
                    { day: "THU", temp: "30°", icon: "☀️" },
                    { day: "FRI", temp: "31°", icon: "☀️" },
                  ].map((f) => (
                    <div key={f.day} className="space-y-0.5 bg-cyan-950/30 p-1 rounded border border-cyan-500/10">
                      <span className="text-cyan-400 block font-bold">{f.day}</span>
                      <span className="block my-0.5 text-xs">{f.icon}</span>
                      <span className="text-white block font-black">{f.temp}</span>
                    </div>
                  ))}
                </div>
              </div>

            </section>

          </div>
        )}

        {/* SYSTEM MANUAL CONTROLS TAB */}
        {activeTab === "SYSTEM" && (
          <div className="animate-fade-in">
            <SystemControls
              volume={volume}
              onVolumeChange={handleVolumeChange}
              registeredApps={registeredApps}
              onLaunchApp={handleLaunchApp}
              onSendTextCommand={handleSendTextCommand}
            />
          </div>
        )}

        {/* DATABASE TAB PANEL (Interactive 3D Data Matrix) */}
        {activeTab === "DATABASE" && (
          <div className="flex-1 flex flex-col glass-panel hud-corner rounded-2xl overflow-hidden shadow-2xl animate-fade-in">
            <ThreeDataMatrix />
          </div>
        )}

        {/* NETWORK TAB PANEL (Expanded 3D Globe & Telemetry) */}
        {activeTab === "NETWORK" && (
          <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 animate-fade-in">
            <div className="md:col-span-8 glass-panel hud-corner rounded-2xl p-6 flex flex-col items-center justify-center min-h-[500px] relative">
              <div className="absolute top-4 left-6 text-xs font-mono font-bold text-white tracking-[0.2em] flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>GLOBAL SATELLITE UPLINK & SURVEILLANCE MATRIX</span>
              </div>
              <div className="w-full h-[450px]">
                <ThreeHoloGlobe />
              </div>
            </div>
            <div className="md:col-span-4 flex flex-col gap-6 justify-between">
              <div className="glass-panel hud-corner p-5 rounded-xl space-y-4">
                <h3 className="text-xs font-bold text-white tracking-widest uppercase border-b border-cyan-500/20 pb-2">
                  📡 ACTIVE NODES (18)
                </h3>
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between p-2 bg-cyan-950/30 rounded border border-cyan-500/20">
                    <span className="text-cyan-400">AMERICAS HUB</span>
                    <span className="text-emerald-400 font-bold">ONLINE (2.1ms)</span>
                  </div>
                  <div className="flex justify-between p-2 bg-cyan-950/30 rounded border border-cyan-500/20">
                    <span className="text-cyan-400">EUROPE CENTRAL</span>
                    <span className="text-emerald-400 font-bold">ONLINE (14.5ms)</span>
                  </div>
                  <div className="flex justify-between p-2 bg-cyan-950/30 rounded border border-cyan-500/20">
                    <span className="text-cyan-400">ASIA PACIFIC</span>
                    <span className="text-emerald-400 font-bold">ONLINE (28.0ms)</span>
                  </div>
                  <div className="flex justify-between p-2 bg-cyan-950/30 rounded border border-cyan-500/20">
                    <span className="text-cyan-400">ORBITAL RELAY 01</span>
                    <span className="text-cyan-300 font-bold">SYNCING...</span>
                  </div>
                </div>
              </div>
              <div className="glass-panel hud-corner p-5 rounded-xl space-y-3 flex-1 flex flex-col justify-between">
                <h3 className="text-xs font-bold text-white tracking-widest uppercase border-b border-cyan-500/20 pb-2">
                  🛡️ QUANTUM FIREWALL
                </h3>
                <p className="text-xs text-cyan-300/80 leading-relaxed font-mono">
                  All inbound/outbound packets are encrypted using 512-bit quantum-resistant entanglement keys. Zero unauthorized intrusion attempts detected.
                </p>
                <div className="p-3 bg-emerald-950/20 border border-emerald-500/30 rounded text-center text-emerald-400 font-mono font-bold text-xs">
                  ⚡ THREAT LEVEL: ZERO
                </div>
              </div>
            </div>
          </div>
        )}

        {/* LOGS TAB PANEL (Futuristic Full Terminal Console logs) */}
        {activeTab === "LOGS" && (
          <div className="flex-1 flex flex-col animate-fade-in">
            <Terminal logs={logs} onClear={() => setLogs([])} />
          </div>
        )}
      </div>

      {/* HUD FOOTER PANEL */}
      <footer className="w-full max-w-7xl flex flex-col sm:flex-row items-center justify-between border-t border-cyan-500/20 pt-4 mt-8 text-[10px] text-cyan-400 font-bold tracking-[0.2em] uppercase z-10 glass-panel px-6 py-2.5 rounded-xl">
        <span className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span>F.R.I.D.A.Y. NEURAL INTERFACE v9.5.2</span>
        </span>
        <span className="text-white">UPLINK NODE: <span className="text-cyan-300 font-mono">{serverUrl}</span></span>
        <span className="text-emerald-400">CORE INTEGRITY: 100%</span>
      </footer>

    </main>
  );
}
