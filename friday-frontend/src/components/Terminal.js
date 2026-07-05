"use client";

import { useEffect, useRef } from "react";

export default function Terminal({ logs, onClear }) {
  const terminalEndRef = useRef(null);

  const scrollToBottom = () => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [logs]);

  // Determine line style based on content/keywords
  const getLineStyle = (log) => {
    const lowerLog = log.toLowerCase();
    if (lowerLog.includes("error") || lowerLog.includes("failed")) {
      return "text-red-400 font-semibold";
    }
    if (lowerLog.includes("user query") || lowerLog.includes("voice query parsed")) {
      return "text-green-400";
    }
    if (lowerLog.includes("agent") || lowerLog.includes("reply received") || lowerLog.includes("f.r.i.d.a.y.")) {
      return "text-fuchsia-400 font-medium";
    }
    if (lowerLog.includes("executing") || lowerLog.includes("successfully") || lowerLog.includes("volume set")) {
      return "text-cyan-300";
    }
    return "text-gray-300";
  };

  return (
    <div className="flex flex-col h-[400px] border border-cyan-500/30 bg-black/80 rounded-lg overflow-hidden shadow-lg shadow-cyan-950/40 backdrop-blur-md">
      {/* Terminal Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-cyan-500/20 bg-cyan-950/20">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
          <span className="ml-2 font-mono text-xs text-cyan-400 tracking-widest font-semibold uppercase">
            F.R.I.D.A.Y. Core Terminal Log
          </span>
        </div>
        <button
          onClick={onClear}
          className="font-mono text-[10px] text-cyan-500 hover:text-cyan-400 border border-cyan-500/30 px-2 py-0.5 rounded transition-all bg-cyan-950/10 hover:bg-cyan-900/30 active:scale-95"
        >
          CLEAR
        </button>
      </div>

      {/* Terminal Console */}
      <div className="flex-1 p-4 overflow-y-auto font-mono text-xs leading-relaxed space-y-1.5 scrollbar-thin scrollbar-thumb-cyan-500/30 scrollbar-track-transparent">
        {logs.length === 0 ? (
          <div className="text-cyan-700 animate-pulse">
            &gt; Standby mode active. Awaiting voice/text authorization...
          </div>
        ) : (
          logs.map((log, index) => (
            <div key={index} className="flex items-start gap-1">
              <span className="text-cyan-600 select-none">&gt;</span>
              <span className={`${getLineStyle(log)} break-all`}>{log}</span>
            </div>
          ))
        )}
        <div ref={terminalEndRef} />
      </div>
    </div>
  );
}
