"use client";

import { useState } from "react";
import soundFX from "@/utils/SoundEffects";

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
    soundFX.playClick();
    onSendTextCommand(textVal.trim());
    setTextVal("");
  };

  const handleLaunchCustom = (e) => {
    e.preventDefault();
    if (!customApp.trim()) return;
    soundFX.playLaunch();
    onLaunchApp(customApp.trim());
    setCustomApp("");
  };

  const handleAppClick = (appKey) => {
    soundFX.playLaunch();
    onLaunchApp(appKey);
  };

  const handleVolumeInput = (e) => {
    onVolumeChange(parseInt(e.target.value));
  };

  return (
    <div className="space-y-6 z-10 relative">
      {/* Volume Controller Slider */}
      <div className="glass-panel hud-corner p-5 rounded-xl">
        <h3 className="font-mono text-xs text-white font-bold uppercase mb-4 tracking-[0.2em] flex items-center justify-between border-b border-cyan-500/20 pb-2">
          <span className="flex items-center gap-2">
            <span className="text-base">🔊</span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-cyan-400">
              AUDIO NEURAL MIXER
            </span>
          </span>
          <span className="text-cyan-300 font-mono text-sm font-black bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/40 shadow-[0_0_8px_rgba(34,211,238,0.4)]">
            {volume}%
          </span>
        </h3>
        <div className="flex items-center gap-4 py-2">
          <input
            type="range"
            min="0"
            max="100"
            value={volume}
            onChange={handleVolumeInput}
            onMouseUp={() => soundFX.playClick()}
            onTouchEnd={() => soundFX.playClick()}
            className="w-full h-2 bg-cyan-950/80 rounded-lg appearance-none cursor-pointer accent-cyan-400 outline-none transition-all hover:shadow-[0_0_12px_rgba(34,211,238,0.8)]"
          />
        </div>
      </div>

      {/* Launcher Grid */}
      <div className="glass-panel hud-corner p-5 rounded-xl">
        <h3 className="font-mono text-xs text-white font-bold uppercase mb-4 tracking-[0.2em] border-b border-cyan-500/20 pb-2 flex items-center gap-2">
          <span className="text-base">🚀</span>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-cyan-400">
            APPLICATION LAUNCH MATRIX
          </span>
        </h3>
        
        {/* Registry Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {Object.keys(registeredApps).length === 0 ? (
            <div className="col-span-full font-mono text-xs text-cyan-600 animate-pulse py-4 text-center border border-dashed border-cyan-500/20 rounded">
              &gt; No registry keys detected in system kernel...
            </div>
          ) : (
            Object.keys(registeredApps).map((appKey) => (
              <button
                key={appKey}
                onClick={() => handleAppClick(appKey)}
                className="font-mono text-xs text-cyan-300 border border-cyan-500/40 hover:border-white hover:text-white px-3.5 py-2.5 rounded-lg transition-all bg-cyan-950/20 hover:bg-cyan-500/20 active:scale-95 text-left capitalize truncate shadow-[0_0_10px_rgba(6,182,212,0.15)] hover:shadow-[0_0_18px_rgba(34,211,238,0.5)] flex items-center gap-2 font-semibold"
              >
                <span className="text-cyan-400 animate-pulse">⚡</span>
                <span className="truncate">{appKey}</span>
              </button>
            ))
          )}
        </div>

        {/* Custom Application Input */}
        <form onSubmit={handleLaunchCustom} className="mt-5 flex gap-2.5">
          <input
            type="text"
            placeholder="Launch by process identifier (e.g. calc, notepad, chrome)..."
            value={customApp}
            onChange={(e) => setCustomApp(e.target.value)}
            className="flex-1 bg-black/60 border border-cyan-500/30 rounded-lg px-4 py-2.5 text-xs text-white placeholder-cyan-700 outline-none focus:border-cyan-400 focus:shadow-[0_0_12px_rgba(34,211,238,0.3)] font-mono transition-all"
          />
          <button
            type="submit"
            className="font-mono text-xs text-black bg-gradient-to-r from-cyan-400 to-cyan-300 hover:from-white hover:to-cyan-200 font-extrabold px-5 py-2.5 rounded-lg transition-all active:scale-95 shadow-[0_0_15px_rgba(34,211,238,0.6)] whitespace-nowrap cursor-pointer"
          >
            BOOT
          </button>
        </form>
      </div>

      {/* Manual Text Command Box */}
      <div className="glass-panel hud-corner p-5 rounded-xl">
        <h3 className="font-mono text-xs text-white font-bold uppercase mb-4 tracking-[0.2em] border-b border-cyan-500/20 pb-2 flex items-center gap-2">
          <span className="text-base">⌨️</span>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-cyan-400">
            DIRECT TERMINAL OVERRIDE
          </span>
        </h3>
        <p className="text-[11px] text-cyan-400/80 mb-4 font-mono leading-relaxed">
          Inject manual vocal commands or system triggers directly into the AI neural network. For example: <span className="text-white italic">&quot;open notepad&quot;</span>, <span className="text-white italic">&quot;volume full kar do&quot;</span>, or system diagnostics.
        </p>
        <form onSubmit={handleSubmitText} className="flex gap-2.5">
          <input
            type="text"
            placeholder="Type command override instruction..."
            value={textVal}
            onChange={(e) => setTextVal(e.target.value)}
            className="flex-1 bg-black/60 border border-cyan-500/30 rounded-lg px-4 py-2.5 text-xs text-white placeholder-cyan-700 outline-none focus:border-cyan-400 focus:shadow-[0_0_12px_rgba(34,211,238,0.3)] font-mono transition-all"
          />
          <button
            type="submit"
            className="font-mono text-xs text-black bg-gradient-to-r from-cyan-400 to-cyan-300 hover:from-white hover:to-cyan-200 font-extrabold px-6 py-2.5 rounded-lg transition-all active:scale-95 shadow-[0_0_15px_rgba(34,211,238,0.6)] cursor-pointer"
          >
            DISPATCH
          </button>
        </form>
      </div>
    </div>
  );
}
