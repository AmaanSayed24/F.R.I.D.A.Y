"use client";

import { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";

import Terminal from "@/components/Terminal";
import Waveform from "@/components/Waveform";
import HoloCircle from "@/components/HoloCircle";
import HoloGlobe from "@/components/HoloGlobe";

export default function Home() {
  const [socket, setSocket] = useState(null);
  
  // Navigation State
  const [activeTab, setActiveTab] = useState("DASHBOARD"); // DASHBOARD, SYSTEM, INTERFACE, LOGS
  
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
    });

    newSocket.on("disconnect", () => {
      appendLog("Warning: Server connection closed.");
      setStatus("error");
      setStatusMsg("Connection Offline");
    });

    newSocket.on("status_update", (data) => {
      if (data.status) setStatus(data.status);
      if (data.message) setStatusMsg(data.message);
      if (data.message) setSubtitle(data.message);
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
      
      audio.onended = () => {
        setStatus("ready");
        setStatusMsg("F.R.I.D.A.Y. is ready.");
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
    
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      appendLog("CRITICAL: Microphone API is blocked on this origin! Mobile browsers require HTTPS or localhost. To bypass on Android Chrome, visit chrome://flags/#unsafely-treat-insecure-origin-as-secure and add this IP:port address to the Allowed list.");
      setStatus("error");
      setStatusMsg("Mic Blocked (Need HTTPS)");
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
    } catch (err) {
      appendLog(`Mic Auth Error: ${err.message}`);
      setStatus("error");
    }
  };

  const stopRecording = () => {
    if (!isRecording) return;
    setIsRecording(false);
    setStatus("processing");
    setStatusMsg("Transcribing query...");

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
    appendLog(`Requesting launcher for: "${appKey}"`);
    if (socket && socket.connected) {
      socket.emit("launch_app", { app_key: appKey });
    }
  };

  const handleSendTextCommand = (e) => {
    e.preventDefault();
    if (!customCommand.trim()) return;
    appendLog(`Text Override dispatched: "${customCommand}"`);
    if (socket && socket.connected) {
      socket.emit("text_command", { text: customCommand });
    }
    setCustomCommand("");
  };

  const handleLaunchCustom = (e) => {
    e.preventDefault();
    if (!customApp.trim()) return;
    handleLaunchApp(customApp.trim());
    setCustomApp("");
  };

  // Radial calculation for the Circular overview percentage dial
  const averageUsage = Math.round((telemetry.cpu + telemetry.ram) / 2);
  const strokeDashoffset = 251.2 - (251.2 * (100 - averageUsage)) / 100;

  return (
    <main className="min-h-screen bg-black text-cyan-400 font-mono p-4 flex flex-col items-center justify-between overflow-x-hidden selection:bg-cyan-500/30 selection:text-white">
      
      {/* HUD HEADER PANEL */}
      <header className="w-full max-w-7xl flex items-center justify-between border-b border-cyan-500/20 pb-2 mb-6">
        {/* Left header log info */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full border border-cyan-500/30 flex items-center justify-center bg-cyan-950/10">
            <span className="text-sm font-black animate-pulse">A</span>
          </div>
          <div>
            <h1 className="text-lg font-black tracking-[0.2em] text-white">FRIDAY</h1>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`w-1.5 h-1.5 rounded-full ${status === "error" ? "bg-red-500 animate-pulse" : "bg-emerald-500 animate-pulse"}`} />
              <span className="text-[8px] text-cyan-600 font-bold uppercase tracking-widest">
                {status === "error" ? "OFFLINE" : "ONLINE"}
              </span>
            </div>
          </div>
        </div>

        {/* Center navigation tabs */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-widest text-cyan-600">
          {["DASHBOARD", "SYSTEM", "DATABASE", "NETWORK", "LOGS"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`hover:text-cyan-300 transition-all pb-1.5 relative ${
                activeTab === tab ? "text-cyan-400 font-bold" : ""
              }`}
            >
              {tab}
              {activeTab === tab && (
                <span className="absolute bottom-0 left-0 w-full h-[2px] bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
              )}
            </button>
          ))}
        </nav>

        {/* Right header clock */}
        <div className="text-right">
          <span className="text-sm font-bold text-white tracking-widest block">{timeStr}</span>
          <span className="text-[9px] text-cyan-600 block mt-0.5 tracking-wider uppercase">{dateStr}</span>
        </div>
      </header>

      {/* MAIN HUD CONTENT PANEL */}
      <div className="w-full max-w-7xl flex-1 flex flex-col">
        {activeTab === "DASHBOARD" && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
            
            {/* ================= LEFT COLUMN ================= */}
            <section className="md:col-span-3 flex flex-col gap-6 justify-between">
              
              {/* Box 1: System Overview Radial Dial */}
              <div className="border border-cyan-500/20 bg-cyan-950/5 p-4 rounded flex flex-col justify-between h-[190px]">
                <span className="text-[9px] text-cyan-600 tracking-widest font-bold uppercase">SYSTEM OVERVIEW</span>
                <div className="flex items-center justify-between mt-2">
                  <div className="relative w-20 h-20 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="40" cy="40" r="36" className="stroke-cyan-950 fill-none" strokeWidth="3" />
                      <circle
                        cx="40"
                        cy="40"
                        r="36"
                        className="stroke-cyan-400 fill-none transition-all duration-500"
                        strokeWidth="3.5"
                        strokeDasharray="226.2"
                        strokeDashoffset={226.2 - (226.2 * (100 - averageUsage)) / 100}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center font-mono">
                      <span className="text-sm font-black text-white">{100 - averageUsage}%</span>
                      <span className="text-[6px] text-cyan-500 uppercase tracking-widest">OPTIMAL</span>
                    </div>
                  </div>
                  
                  {/* Telemetry text info */}
                  <div className="flex-1 ml-4 space-y-2 text-[10px]">
                    <div className="flex justify-between border-b border-cyan-950/20 pb-0.5">
                      <span className="text-cyan-600">CPU LOAD</span>
                      <span className="text-white font-bold">{telemetry.cpu}%</span>
                    </div>
                    <div className="flex justify-between border-b border-cyan-950/20 pb-0.5">
                      <span className="text-cyan-600">RAM LOAD</span>
                      <span className="text-white font-bold">{telemetry.ram}%</span>
                    </div>
                    <div className="flex justify-between border-b border-cyan-950/20 pb-0.5">
                      <span className="text-cyan-600">SWAP DISK</span>
                      <span className="text-white font-bold">{telemetry.swap}%</span>
                    </div>
                  </div>
                </div>
                <div className="text-[9px] text-emerald-400 font-bold border-t border-cyan-500/10 pt-2 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  ALL SYSTEMS OPERATIONAL
                </div>
              </div>

              {/* Box 2: Core Modules */}
              <div className="border border-cyan-500/20 bg-cyan-950/5 p-4 rounded flex flex-col h-[260px] justify-between">
                <span className="text-[9px] text-cyan-600 tracking-widest font-bold uppercase mb-2 block">CORE MODULES</span>
                <div className="space-y-2 text-[9px] flex-1 overflow-y-auto">
                  {[
                    "VOICE RECOGNITION",
                    "HOLOGRAPHIC INTERFACE",
                    "MOTION ENGINE",
                    "DATA SYNTHESIS",
                    "OPTICAL SENSORS",
                    "POWER MANAGEMENT",
                    "THREAT DETECTION",
                  ].map((module) => (
                    <div key={module} className="flex items-center justify-between py-1 border-b border-cyan-950/15">
                      <span className="text-cyan-500 tracking-wider">&bull; {module}</span>
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
                        ONLINE
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Box 3: Network Status &Globe */}
              <div className="border border-cyan-500/20 bg-cyan-950/5 p-4 rounded flex flex-col justify-between h-[210px]">
                <span className="text-[9px] text-cyan-600 tracking-widest font-bold uppercase">NETWORK GLOBE</span>
                <div className="flex items-center justify-between">
                  <div className="w-24 h-24 relative overflow-hidden">
                    <HoloGlobe />
                  </div>
                  <div className="flex-1 ml-4 space-y-1.5 text-[8px] font-mono">
                    <div className="flex justify-between border-b border-cyan-950/20">
                      <span className="text-cyan-600">CONNECT</span>
                      <span className="text-emerald-400 font-bold">SECURED</span>
                    </div>
                    <div className="flex justify-between border-b border-cyan-950/20">
                      <span className="text-cyan-600">UPLINK</span>
                      <span className="text-white">1.2 TB/s</span>
                    </div>
                    <div className="flex justify-between border-b border-cyan-950/20">
                      <span className="text-cyan-600">DOWNLINK</span>
                      <span className="text-white">1.4 TB/s</span>
                    </div>
                    <div className="flex justify-between border-b border-cyan-950/20">
                      <span className="text-cyan-600">LATENCY</span>
                      <span className="text-white">12ms</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-cyan-600">FIREWALL</span>
                      <span className="text-emerald-400">ACTIVE</span>
                    </div>
                  </div>
                </div>
              </div>

            </section>

            {/* ================= CENTER COLUMN ================= */}
            <section className="md:col-span-6 flex flex-col justify-between gap-6 border-x border-cyan-500/10 px-4">
              
              {/* Inner Circle Concentric Rings */}
              <div className="flex-1 flex items-center justify-center relative min-h-[320px]">
                <HoloCircle status={status} />
              </div>

              {/* Bottom voice command and wave bar */}
              <div className="border border-cyan-500/20 bg-cyan-950/5 p-4 rounded flex flex-col gap-2">
                <span className="text-[9px] text-cyan-600 tracking-widest font-bold uppercase">VOICE INTERACTIVE BRIDGE</span>
                
                {/* Voice waveform + mic button */}
                <div className="flex items-center justify-between gap-4 border border-cyan-500/10 p-2 rounded bg-black/60 relative">
                  <div className="flex-1 flex flex-col justify-center min-h-[50px] pl-2">
                    <span className="text-[8px] text-cyan-600 font-bold uppercase tracking-widest block">Core Transcription Speech Output</span>
                    <p className="text-xs text-white mt-1 italic break-words leading-relaxed font-sans pr-2">
                      &ldquo;{subtitle}&rdquo;
                    </p>
                  </div>

                  {/* Horizontal wave line */}
                  <div className="absolute inset-0 pointer-events-none opacity-45">
                    <Waveform status={status} />
                  </div>

                  {/* Microphone glowing button */}
                  <button
                    onMouseDown={startRecording}
                    onMouseUp={stopRecording}
                    onMouseLeave={stopRecording}
                    onTouchStart={(e) => { e.preventDefault(); startRecording(); }}
                    onTouchEnd={(e) => { e.preventDefault(); stopRecording(); }}
                    className={`w-12 h-12 rounded-full border flex items-center justify-center transition-all z-10 select-none relative ${
                      isRecording
                        ? "bg-emerald-500/20 border-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.5)] scale-95"
                        : "bg-cyan-950/30 border-cyan-500/30 hover:border-cyan-300 hover:scale-105 active:scale-95"
                    }`}
                  >
                    <span className="text-lg">{isRecording ? "🛑" : "🎙️"}</span>
                  </button>
                </div>
              </div>

              {/* Quick Launch Actions buttons */}
              <div className="grid grid-cols-6 gap-2">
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
                    className="flex flex-col items-center justify-center p-2 border border-cyan-500/10 hover:border-cyan-400 hover:text-white rounded bg-cyan-950/5 hover:bg-cyan-900/25 active:scale-95 transition-all text-center"
                  >
                    <span className="text-sm mb-1">{action.icon}</span>
                    <span className="text-[7px] text-cyan-500/80 font-bold uppercase tracking-wider block">{action.name}</span>
                  </button>
                ))}
              </div>

            </section>

            {/* ================= RIGHT COLUMN ================= */}
            <section className="md:col-span-3 flex flex-col gap-6 justify-between">
              
              {/* Box 1: Upcoming Schedule timeline */}
              <div className="border border-cyan-500/20 bg-cyan-950/5 p-4 rounded flex flex-col h-[220px] justify-between">
                <span className="text-[9px] text-cyan-600 tracking-widest font-bold uppercase mb-2 block">UPCOMING SCHEDULE</span>
                <div className="space-y-2.5 text-[8px] overflow-y-auto pr-1 flex-1 leading-normal">
                  {[
                    { time: "22:30", task: "SYSTEM MAINTENANCE", desc: "Routine Checkup" },
                    { time: "23:15", task: "HOLOGRAM CALIBRATION", desc: "3D Matrix Sync" },
                    { time: "00:00", task: "DATABASE BACKUP", desc: "Automatic Backup" },
                    { time: "01:30", task: "SECURITY SCAN", desc: "Deep Threat Analysis" },
                    { time: "02:45", task: "NETWORK OPTIMIZATION", desc: "Bandwidth Allocation" },
                  ].map((item) => (
                    <div key={item.time} className="flex gap-2.5 border-b border-cyan-950/15 pb-1.5 last:border-0 last:pb-0">
                      <span className="text-white font-bold">{item.time}</span>
                      <div className="flex-1">
                        <span className="text-cyan-400 font-semibold block tracking-wider">{item.task}</span>
                        <span className="text-cyan-700 block mt-0.5">{item.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Box 2: System Diagnostics progress bars */}
              <div className="border border-cyan-500/20 bg-cyan-950/5 p-4 rounded flex flex-col h-[220px] justify-between">
                <span className="text-[9px] text-cyan-600 tracking-widest font-bold uppercase mb-2 block">SYSTEM DIAGNOSTICS</span>
                <div className="space-y-2 text-[8px] flex-1 flex flex-col justify-around">
                  {[
                    { name: "CPU PERFORMANCE", val: 100 - telemetry.cpu },
                    { name: "MEMORY PERFORMANCE", val: 100 - telemetry.ram },
                    { name: "STORAGE HEALTH", val: 100 - telemetry.disk },
                    { name: "SYSTEM INTEGRITY", val: 91 },
                    { name: "AI PROCESSING", val: status === "processing" ? 95 : 77 },
                  ].map((item) => (
                    <div key={item.name} className="space-y-1">
                      <div className="flex justify-between font-mono">
                        <span className="text-cyan-600">{item.name}</span>
                        <span className="text-white font-bold">{item.val}%</span>
                      </div>
                      <div className="w-full h-1 bg-cyan-950/40 rounded border border-cyan-500/10 overflow-hidden">
                        <div
                          className="h-full bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.6)] transition-all duration-500"
                          style={{ width: `${item.val}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Box 3: Weather widget */}
              <div className="border border-cyan-500/20 bg-cyan-950/5 p-4 rounded flex flex-col justify-between h-[200px]">
                <span className="text-[9px] text-cyan-600 tracking-widest font-bold uppercase">ENVIRONMENTAL STATUS</span>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🌧️</span>
                    <div>
                      <span className="text-lg font-bold text-white leading-none">24°C</span>
                      <span className="text-[8px] text-cyan-600 tracking-wider block mt-0.5">LIGHT RAIN</span>
                    </div>
                  </div>
                  
                  {/* Weather details */}
                  <div className="text-[8px] space-y-0.5 text-right font-mono">
                    <div>HUMIDITY: <span className="text-white">78%</span></div>
                    <div>WIND SPEED: <span className="text-white">12 km/h</span></div>
                    <div>VISIBILITY: <span className="text-white">8.0 km</span></div>
                    <div>PRESSURE: <span className="text-white">1012 hPa</span></div>
                  </div>
                </div>

                {/* 5 day weather forecast */}
                <div className="grid grid-cols-5 gap-1 border-t border-cyan-500/10 pt-2 text-[7px] text-center font-mono uppercase">
                  {[
                    { day: "MON", temp: "28°", icon: "🌧️" },
                    { day: "TUE", temp: "27°", icon: "🌧️" },
                    { day: "WED", temp: "29°", icon: "☁️" },
                    { day: "THU", temp: "30°", icon: "☀️" },
                    { day: "FRI", temp: "31°", icon: "☀️" },
                  ].map((f) => (
                    <div key={f.day} className="space-y-0.5">
                      <span className="text-cyan-600 block font-bold">{f.day}</span>
                      <span className="block my-0.5">{f.icon}</span>
                      <span className="text-white block">{f.temp}</span>
                    </div>
                  ))}
                </div>
              </div>

            </section>

          </div>
        )}

        {/* SYSTEM MANUAL CONTROLS TAB */}
        {activeTab === "SYSTEM" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch animate-fade-in">
            {/* Left: Volume & Apps Launcher override */}
            <div className="border border-cyan-500/20 bg-cyan-950/5 p-6 rounded flex flex-col gap-6">
              <div>
                <h3 className="text-xs font-bold text-white tracking-widest uppercase mb-4 border-b border-cyan-500/15 pb-2">
                  🔊 Master Volume Mixer Override
                </h3>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={volume}
                    onChange={(e) => handleVolumeChange(parseInt(e.target.value))}
                    className="w-full h-1 bg-cyan-950 rounded cursor-pointer accent-cyan-400 outline-none"
                  />
                  <span className="text-sm font-bold text-white font-mono min-w-[35px] text-right">{volume}%</span>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-white tracking-widest uppercase mb-4 border-b border-cyan-500/15 pb-2">
                  🚀 Launch Application Shortcuts
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.keys(registeredApps).map((appKey) => (
                    <button
                      key={appKey}
                      onClick={() => handleLaunchApp(appKey)}
                      className="font-mono text-[9px] text-cyan-400 border border-cyan-500/30 hover:border-cyan-400 hover:text-white px-3 py-2 rounded transition-all bg-cyan-950/15 hover:bg-cyan-900/20 active:scale-95 text-left capitalize truncate"
                    >
                      ⚡ {appKey}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleLaunchCustom} className="mt-4 flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter process identifier (e.g., cmd.exe, calc)..."
                    value={customApp}
                    onChange={(e) => setCustomApp(e.target.value)}
                    className="flex-1 bg-black border border-cyan-500/25 rounded px-3 py-1.5 text-xs text-white placeholder-cyan-900 outline-none focus:border-cyan-400"
                  />
                  <button
                    type="submit"
                    className="font-mono text-[10px] text-black bg-cyan-400 hover:bg-cyan-300 font-bold px-4 py-1.5 rounded active:scale-95 transition-all"
                  >
                    LAUNCH
                  </button>
                </form>
              </div>
            </div>

            {/* Right: Manual Shell terminal console overrides */}
            <div className="border border-cyan-500/20 bg-cyan-950/5 p-6 rounded flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold text-white tracking-widest uppercase mb-4 border-b border-cyan-500/15 pb-2">
                  ⌨️ Interface Terminal Override
                </h3>
                <p className="text-[10px] text-cyan-600 mb-4 leading-normal">
                  Send direct administrative or query triggers to F.R.I.D.A.Y. over standard text overrides.
                  For example, type: *"volume full kar do"*, *"kholo notepad"*, or custom terminal actions.
                </p>
                
                <form onSubmit={handleSendTextCommand} className="flex gap-2 mt-2">
                  <input
                    type="text"
                    placeholder="Type command instruction here..."
                    value={customCommand}
                    onChange={(e) => setCustomCommand(e.target.value)}
                    className="flex-1 bg-black border border-cyan-500/25 rounded px-4 py-2 text-xs text-white placeholder-cyan-900 outline-none focus:border-cyan-400"
                  />
                  <button
                    type="submit"
                    className="font-mono text-xs text-black bg-cyan-400 hover:bg-cyan-300 font-bold px-6 py-2 rounded active:scale-95 transition-all"
                  >
                    EXECUTE
                  </button>
                </form>
              </div>
              
              <div className="border-t border-cyan-500/15 pt-4 mt-6 text-[10px] text-cyan-600 leading-relaxed">
                <div>SYSTEM UPTIME: <span className="text-white">Active</span></div>
                <div>SECURE PROTOCOL: <span className="text-white">AES-256 Bit</span></div>
                <div>WI-FI CONNECTION: <span className="text-white">{serverUrl}</span></div>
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

        {/* DEFAULT DATABASE / NETWORK TAB FALLBACK PLACES */}
        {(activeTab === "DATABASE" || activeTab === "NETWORK") && (
          <div className="flex-1 flex flex-col items-center justify-center border border-cyan-500/20 bg-cyan-950/5 p-12 rounded animate-fade-in text-center">
            <span className="text-2xl mb-2">📡</span>
            <h3 className="text-sm font-bold text-white tracking-widest uppercase mb-1">{activeTab} MODULE DIRECTORY</h3>
            <p className="text-[10px] text-cyan-600 tracking-wider">
              Access codes active. Security systems cleared. Standby for remote payload stream configurations...
            </p>
            <button
              onClick={() => setActiveTab("DASHBOARD")}
              className="mt-6 border border-cyan-500/35 hover:border-cyan-400 px-4 py-1.5 rounded text-[10px] tracking-widest font-bold uppercase transition-all bg-cyan-950/10 active:scale-95"
            >
              Back to HUD
            </button>
          </div>
        )}
      </div>

      {/* HUD FOOTER PANEL */}
      <footer className="w-full max-w-7xl flex items-center justify-between border-t border-cyan-500/10 pt-2 mt-6 text-[8px] text-cyan-700 font-semibold tracking-widest uppercase">
        <span>F.R.I.D.A.Y. HUD Core Interface</span>
        <span>Secure WiFi Node: {serverUrl}</span>
        <span>System Status: Optimal</span>
      </footer>

    </main>
  );
}
