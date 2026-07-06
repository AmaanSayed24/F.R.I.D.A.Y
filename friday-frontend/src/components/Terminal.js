"use client";

import { useEffect, useRef } from "react";
import soundFX from "@/utils/SoundEffects";

export default function Terminal({ logs, onClear }) {
  const terminalEndRef = useRef(null);

  const scrollToBottom = () => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [logs]);

  const handleClear = () => {
    soundFX.playClick();
    onClear();
  };

  // Determine line style based on content/keywords
  const getLineStyle = (log) => {
    const lowerLog = log.toLowerCase();
    if (lowerLog.includes("error") || lowerLog.includes("failed") || lowerLog.includes("critical")) {
      return "text-red-400 font-bold bg-red-950/20 px-1.5 py-0.5 rounded border-l-2 border-red-500 shadow-[0_0_8px_rgba(239,68,68,0.3)]";
    }
    if (lowerLog.includes("user query") || lowerLog.includes("voice query parsed") || lowerLog.includes("speech input")) {
      return "text-emerald-300 font-medium bg-emerald-950/20 px-1.5 py-0.5 rounded border-l-2 border-emerald-400";
    }
    if (lowerLog.includes("agent") || lowerLog.includes("reply") || lowerLog.includes("f.r.i.d.a.y.")) {
      return "text-fuchsia-300 font-semibold bg-fuchsia-950/20 px-1.5 py-0.5 rounded border-l-2 border-fuchsia-400 shadow-[0_0_8px_rgba(192,132,252,0.2)]";
    }
    if (lowerLog.includes("executing") || lowerLog.includes("successfully") || lowerLog.includes("volume set") || lowerLog.includes("online")) {
      return "text-cyan-300 font-medium";
    }
    return "text-slate-300/90";
  };

  return (
    <div className="flex flex-col h-[450px] glass-panel hud-corner rounded-xl overflow-hidden shadow-2xl z-10">
      {/* Terminal Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-cyan-500/30 bg-cyan-950/40 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500/80 shadow-[0_0_8px_rgba(239,68,68,0.8)] animate-pulse" />
            <span className="w-3 h-3 rounded-full bg-amber-400/80 shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
            <span className="w-3 h-3 rounded-full bg-emerald-400/80 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
          </div>
          <span className="ml-2 font-mono text-xs text-white tracking-[0.2em] font-bold uppercase drop-shadow-[0_0_6px_rgba(34,211,238,0.6)]">
            F.R.I.D.A.Y. KERNEL LOG STREAM
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-mono text-cyan-400/80 hidden sm:inline-block animate-pulse">
            ⚡ LIVE TELEMETRY FEED
          </span>
          <button
            onClick={handleClear}
            className="font-mono text-[10px] text-cyan-400 hover:text-white border border-cyan-500/40 hover:border-cyan-300 px-3 py-1 rounded transition-all bg-cyan-950/30 hover:bg-cyan-900/60 active:scale-95 shadow-[0_0_8px_rgba(6,182,212,0.2)] font-bold tracking-widest"
          >
            PURGE LOGS
          </button>
        </div>
      </div>

      {/* Terminal Console */}
      <div className="flex-1 p-5 overflow-y-auto font-mono text-xs leading-relaxed space-y-2 scanline-overlay bg-black/40">
        {logs.length === 0 ? (
          <div className="text-cyan-500/80 animate-pulse font-mono flex items-center gap-2 py-4">
            <span className="text-lg">🌌</span>
            <span>&gt; Neural kernel standby mode active. Awaiting voice/text authorization...</span>
          </div>
        ) : (
          logs.map((log, index) => (
            <div key={index} className="flex items-start gap-2 font-mono transition-all duration-200 hover:bg-cyan-950/20 p-1 rounded">
              <span className="text-cyan-500 font-bold select-none">&gt;&gt;</span>
              <span className={`${getLineStyle(log)} break-all flex-1`}>{log}</span>
            </div>
          ))
        )}
        <div ref={terminalEndRef} />
      </div>

      {/* Terminal Footer Bar */}
      <div className="px-4 py-1.5 border-t border-cyan-500/20 bg-cyan-950/30 flex justify-between items-center text-[9px] font-mono text-cyan-600 uppercase tracking-widest">
        <span>ENCRYPTION: QUANTUM AES-512</span>
        <span>BUFFER: {logs.length} ENTRIES</span>
        <span>STATUS: SYNCED</span>
      </div>
    </div>
  );
}
