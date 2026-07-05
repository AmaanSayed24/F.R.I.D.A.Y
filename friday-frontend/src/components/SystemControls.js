"use client";

import { useState } from "react";

export default function SystemControls({ 
  volume, 
  onVolumeChange, 
  registeredApps, 
  onLaunchApp, 
  onSendTextCommand 
}) {
  const [textVal, setTextVal] = useState("");
  const [customApp, setCustomApp] = useState("");

  const handleSubmitText = (e) => {
    e.preventDefault();
    if (!textVal.trim()) return;
    onSendTextCommand(textVal.trim());
    setTextVal("");
  };

  const handleLaunchCustom = (e) => {
    e.preventDefault();
    if (!customApp.trim()) return;
    onLaunchApp(customApp.trim());
    setCustomApp("");
  };

  return (
    <div className="space-y-6">
      {/* Volume Controller Slider */}
      <div className="border border-cyan-500/25 bg-black/60 p-4 rounded-lg shadow-md backdrop-blur-md">
        <h3 className="font-mono text-xs text-cyan-400 font-bold uppercase mb-3 tracking-widest flex items-center justify-between">
          <span>🔊 Volume Core Mixer</span>
          <span className="text-cyan-300 font-mono text-sm">{volume}%</span>
        </h3>
        <div className="flex items-center gap-4">
          <input
            type="range"
            min="0"
            max="100"
            value={volume}
            onChange={(e) => onVolumeChange(parseInt(e.target.value))}
            className="w-full h-1.5 bg-cyan-950 rounded-lg appearance-none cursor-pointer accent-cyan-500 outline-none transition-all hover:shadow-[0_0_8px_rgba(6,182,212,0.6)]"
          />
        </div>
      </div>

      {/* Launcher Grid */}
      <div className="border border-cyan-500/25 bg-black/60 p-4 rounded-lg shadow-md backdrop-blur-md">
        <h3 className="font-mono text-xs text-cyan-400 font-bold uppercase mb-3 tracking-widest">
          🚀 App Launcher Registry
        </h3>
        
        {/* Registry Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {Object.keys(registeredApps).length === 0 ? (
            <div className="col-span-full font-mono text-xs text-cyan-800 animate-pulse py-2">
              No registry keys found...
            </div>
          ) : (
            Object.keys(registeredApps).map((appKey) => (
              <button
                key={appKey}
                onClick={() => onLaunchApp(appKey)}
                className="font-mono text-[10px] text-cyan-400 border border-cyan-500/30 hover:border-cyan-400 hover:text-white px-3 py-2 rounded transition-all bg-cyan-950/15 hover:bg-cyan-900/30 active:scale-95 text-left capitalize truncate shadow shadow-cyan-950"
              >
                ⚡ {appKey}
              </button>
            ))
          )}
        </div>

        {/* Custom Application Input */}
        <form onSubmit={handleLaunchCustom} className="mt-4 flex gap-2">
          <input
            type="text"
            placeholder="Launch by process name (e.g. calc, notepad)..."
            value={customApp}
            onChange={(e) => setCustomApp(e.target.value)}
            className="flex-1 bg-black/60 border border-cyan-500/20 rounded px-3 py-1.5 text-xs text-white placeholder-cyan-800/80 outline-none focus:border-cyan-500 focus:shadow-[0_0_6px_rgba(6,182,212,0.2)] font-mono"
          />
          <button
            type="submit"
            className="font-mono text-[10px] text-black bg-cyan-400 hover:bg-cyan-300 font-bold px-3 py-1.5 rounded transition-all active:scale-95 whitespace-nowrap"
          >
            BOOT
          </button>
        </form>
      </div>

      {/* Manual Text Command Box */}
      <div className="border border-cyan-500/25 bg-black/60 p-4 rounded-lg shadow-md backdrop-blur-md">
        <h3 className="font-mono text-xs text-cyan-400 font-bold uppercase mb-3 tracking-widest">
          ⌨️ Direct Interface Override
        </h3>
        <form onSubmit={handleSubmitText} className="flex gap-2">
          <input
            type="text"
            placeholder="Type command (e.g., 'volume full kar do' or 'open paint')..."
            value={textVal}
            onChange={(e) => setTextVal(e.target.value)}
            className="flex-1 bg-black/60 border border-cyan-500/20 rounded px-3 py-2 text-xs text-white placeholder-cyan-800/80 outline-none focus:border-cyan-500 focus:shadow-[0_0_6px_rgba(6,182,212,0.2)] font-mono"
          />
          <button
            type="submit"
            className="font-mono text-xs text-black bg-cyan-400 hover:bg-cyan-300 font-bold px-4 py-2 rounded transition-all active:scale-95"
          >
            SEND
          </button>
        </form>
      </div>
    </div>
  );
}
