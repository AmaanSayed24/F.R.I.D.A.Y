"use client";

import { useState } from "react";
import soundFX from "@/utils/SoundEffects";
import ThreeROGStrixRTX from "./ThreeROGStrixRTX";

export default function SystemControls({ 
  volume, 
  onVolumeChange, 
  registeredApps = {}, 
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
    <div className="w-full min-h-[640px] flex flex-col justify-between gap-6 p-4 md:p-6 relative select-none text-white font-mono z-10">
      
      {/* Top Tactical Header Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-4 bg-black/70 p-4 rounded-xl border border-emerald-500/40 backdrop-blur-md shadow-[0_0_20px_rgba(16,185,129,0.15)]">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-emerald-400 animate-ping shadow-[0_0_10px_#10b981]" />
          <span className="text-xs md:text-sm font-black tracking-[0.25em] text-transparent bg-clip-text bg-gradient-to-r from-white via-pink-300 via-purple-300 to-cyan-400">
            ASUS TUF GEFORCE GTX 1650 // 3D HARDWARE TELEMETRY & MATRIX
          </span>
        </div>
        <div className="flex items-center gap-3 text-[10px] font-bold">
          <span className="px-2.5 py-1 rounded bg-pink-950/80 border border-pink-500/50 text-pink-300 shadow-sm flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-pulse" />
            <span>GPU TRIPLE AXIAL FANS: AURA SYNC ACTIVE</span>
          </span>
          <span className="px-2.5 py-1 rounded bg-cyan-950/80 border border-cyan-500/50 text-cyan-300 shadow-sm hidden sm:inline-block">
            ⚡ VRAM: 24GB GDDR6X
          </span>
        </div>
      </div>

      {/* Main Grid: Left Column (3D GTX 1650 Card) + Right Column (Aligned Features) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 items-stretch">
        
        {/* LEFT / CENTER COLUMN (7 cols): Towering 3D GTX 1650 Model */}
        <div className="lg:col-span-7 flex flex-col justify-between bg-black/60 rounded-2xl border border-emerald-500/30 p-6 relative overflow-hidden backdrop-blur-md shadow-[inset_0_0_30px_rgba(16,185,129,0.08)]">
          
          {/* Subtle Cyber Grid Background */}
          <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]" />

          {/* Top HUD Tag inside GPU Deck */}
          <div className="flex justify-between items-center text-[10px] text-pink-400/80 border-b border-pink-500/20 pb-2 z-10 font-mono">
            <span>HARDWARE_DIAGNOSTIC_UPLINK // AD102 FLAGSHIP CORE</span>
            <span className="animate-pulse text-cyan-300 font-bold">PCIe 4.0 x16 // AURA SYNC RGB: ONLINE</span>
          </div>

          {/* THE 3D HOLOGRAPHIC RTX 4090 WIREFRAME & GLASS CENTERPIECE */}
          <div className="relative my-3 flex-1 flex flex-col items-center justify-center min-h-[420px] w-full rounded-xl overflow-hidden border border-pink-500/30 bg-black/50 shadow-[0_0_25px_rgba(244,63,94,0.15)]">
            <ThreeROGStrixRTX volume={volume} />
          </div>

          {/* 5. THE EXACT BOTTOM POWER LEVEL HUD BOX (Adapted for RTX 4090!) */}
          <div className="w-full mt-3 border border-pink-500/60 bg-black/85 px-5 py-3 rounded-xl flex items-center justify-between font-mono shadow-[0_0_25px_rgba(244,63,94,0.25)] relative z-10 backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-pink-500 animate-ping shadow-[0_0_8px_#f43f5e]" />
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
              <span className="w-1 h-1 rounded-full bg-cyan-400" />
              <span className="text-pink-300 font-extrabold tracking-[0.25em] text-xs sm:text-sm ml-2">
                GTX 1650 POWER LEVEL (450W TDP)
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-white font-black tracking-widest text-base sm:text-xl drop-shadow-[0_0_12px_#f43f5e]">
                100.0%
              </span>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN (5 cols): ALIGNED TACTICAL SYSTEM FEATURES */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-6">
          
          {/* FEATURE 1: AUDIO NEURAL MIXER (Volume Controller) */}
          <div className="glass-panel hud-corner p-5 rounded-2xl border border-cyan-500/40 bg-black/60 backdrop-blur-md shadow-[0_0_20px_rgba(0,255,255,0.1)] relative overflow-hidden group hover:border-cyan-400 transition-all">
            <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-xl pointer-events-none" />
            
            <h3 className="font-mono text-xs text-white font-bold uppercase mb-4 tracking-[0.2em] flex items-center justify-between border-b border-cyan-500/20 pb-2.5">
              <span className="flex items-center gap-2">
                <span className="text-base text-cyan-400">🔊</span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-cyan-400">
                  AUDIO NEURAL MIXER
                </span>
              </span>
              <span className="text-cyan-300 font-mono text-xs font-black bg-cyan-950/80 px-2.5 py-1 rounded border border-cyan-500/50 shadow-[0_0_10px_rgba(34,211,238,0.4)]">
                {volume}%
              </span>
            </h3>

            {/* Acoustic Wave Telemetry Bars */}
            <div className="flex items-end justify-between h-8 gap-1 mb-4 px-1">
              {[30, 60, 45, 80, 95, 70, 40, 85, 100, 75, 50, 90, 65, 35, 80, 60].map((h, i) => {
                const isActive = (i / 16) * 100 <= volume;
                return (
                  <div
                    key={i}
                    className={`flex-1 rounded-t transition-all duration-300 ${
                      isActive ? "bg-gradient-to-t from-cyan-600 to-cyan-300 shadow-[0_0_6px_#00ffff]" : "bg-cyan-950/40 opacity-30"
                    }`}
                    style={{ height: `${isActive ? h : 20}%` }}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-4 py-1">
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={handleVolumeInput}
                onMouseUp={() => soundFX.playClick()}
                onTouchEnd={() => soundFX.playClick()}
                className="w-full h-2.5 bg-cyan-950/80 rounded-lg appearance-none cursor-pointer accent-cyan-400 outline-none transition-all hover:shadow-[0_0_15px_rgba(34,211,238,0.8)]"
              />
            </div>
            <div className="flex justify-between text-[9px] text-cyan-400/70 font-mono mt-2 uppercase tracking-widest">
              <span>MUTE (0dBA)</span>
              <span>OPTIMAL GAIN</span>
              <span>MAX (120dBA)</span>
            </div>
          </div>

          {/* FEATURE 2: APPLICATION LAUNCH MATRIX (App Launcher & Registry) */}
          <div className="glass-panel hud-corner p-5 rounded-2xl border border-cyan-500/40 bg-black/60 backdrop-blur-md shadow-[0_0_20px_rgba(0,255,255,0.1)] flex-1 flex flex-col justify-between relative overflow-hidden group hover:border-cyan-400 transition-all">
            <div>
              <h3 className="font-mono text-xs text-white font-bold uppercase mb-3 tracking-[0.2em] border-b border-cyan-500/20 pb-2.5 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="text-base text-cyan-400">🚀</span>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-cyan-400">
                    APPLICATION LAUNCH MATRIX
                  </span>
                </span>
                <span className="text-[9px] text-cyan-400 font-mono">
                  {Object.keys(registeredApps).length} REGISTERED
                </span>
              </h3>
              
              <p className="text-[10px] text-cyan-300/80 mb-3 font-mono leading-relaxed">
                Click tactical buttons to dispatch boot sequence or inject Win32 process identifier below.
              </p>

              {/* Registry Buttons Grid */}
              <div className="grid grid-cols-2 gap-2.5 max-h-[160px] overflow-y-auto pr-1">
                {Object.keys(registeredApps).length === 0 ? (
                  <div className="col-span-full font-mono text-xs text-cyan-500 animate-pulse py-6 text-center border border-dashed border-cyan-500/30 rounded-xl bg-cyan-950/20">
                    &gt; No registry keys detected in kernel...
                  </div>
                ) : (
                  Object.keys(registeredApps).map((appKey) => (
                    <button
                      key={appKey}
                      onClick={() => handleAppClick(appKey)}
                      className="font-mono text-xs text-cyan-300 border border-cyan-500/40 hover:border-white hover:text-white px-3 py-2.5 rounded-xl transition-all bg-cyan-950/30 hover:bg-cyan-500/30 active:scale-95 text-left capitalize truncate shadow-[0_0_10px_rgba(6,182,212,0.15)] hover:shadow-[0_0_18px_rgba(34,211,238,0.5)] flex items-center justify-between gap-2 font-bold group/btn cursor-pointer"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 group-hover/btn:animate-ping" />
                        <span className="truncate">{appKey}</span>
                      </div>
                      <span className="text-[10px] opacity-60 group-hover/btn:opacity-100">↗</span>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Custom Process Input Tube */}
            <form onSubmit={handleLaunchCustom} className="mt-4 flex gap-2 pt-3 border-t border-cyan-500/20">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-400 text-xs font-bold">&gt;</span>
                <input
                  type="text"
                  placeholder="Boot process (calc, notepad, chrome)..."
                  value={customApp}
                  onChange={(e) => setCustomApp(e.target.value)}
                  className="w-full bg-black/80 border border-cyan-500/40 rounded-xl pl-8 pr-3 py-2.5 text-xs text-white placeholder-cyan-700 outline-none focus:border-cyan-300 focus:shadow-[0_0_15px_rgba(34,211,238,0.3)] font-mono transition-all"
                />
              </div>
              <button
                type="submit"
                className="font-mono text-xs text-black bg-gradient-to-r from-cyan-400 to-cyan-300 hover:from-white hover:to-cyan-200 font-black px-5 py-2.5 rounded-xl transition-all active:scale-95 shadow-[0_0_15px_rgba(34,211,238,0.6)] whitespace-nowrap cursor-pointer flex items-center gap-1.5"
              >
                <span>BOOT</span>
                <span>⚡</span>
              </button>
            </form>
          </div>

          {/* FEATURE 3: DIRECT TERMINAL OVERRIDE (Command Dispatch) */}
          <div className="glass-panel hud-corner p-5 rounded-2xl border border-cyan-500/40 bg-black/60 backdrop-blur-md shadow-[0_0_20px_rgba(0,255,255,0.1)] relative overflow-hidden group hover:border-cyan-400 transition-all">
            <h3 className="font-mono text-xs text-white font-bold uppercase mb-2.5 tracking-[0.2em] border-b border-cyan-500/20 pb-2 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="text-base text-cyan-400">⌨️</span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-cyan-400">
                  DIRECT TERMINAL OVERRIDE
                </span>
              </span>
              <span className="text-[9px] text-emerald-400 font-mono animate-pulse">
                ● LIVE UPLINK
              </span>
            </h3>
            <p className="text-[10px] text-cyan-300/80 mb-3 font-mono leading-relaxed">
              Inject vocal commands or system triggers directly into the AI neural network (e.g. <span className="text-white italic">&quot;open notepad&quot;</span> or <span className="text-white italic">&quot;volume full kar do&quot;</span>).
            </p>
            <form onSubmit={handleSubmitText} className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-400 text-xs font-bold">⚡</span>
                <input
                  type="text"
                  placeholder="Inject neural command instruction..."
                  value={textVal}
                  onChange={(e) => setTextVal(e.target.value)}
                  className="w-full bg-black/80 border border-cyan-500/40 rounded-xl pl-8 pr-3 py-2.5 text-xs text-white placeholder-cyan-700 outline-none focus:border-cyan-300 focus:shadow-[0_0_15px_rgba(34,211,238,0.3)] font-mono transition-all"
                />
              </div>
              <button
                type="submit"
                className="font-mono text-xs text-black bg-gradient-to-r from-cyan-400 to-cyan-300 hover:from-white hover:to-cyan-200 font-black px-6 py-2.5 rounded-xl transition-all active:scale-95 shadow-[0_0_15px_rgba(34,211,238,0.6)] cursor-pointer"
              >
                DISPATCH
              </button>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
}
