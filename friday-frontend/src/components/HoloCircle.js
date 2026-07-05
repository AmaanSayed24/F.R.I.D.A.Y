"use client";

import { useEffect, useRef } from "react";

export default function HoloCircle({ status }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let animationId;
    let rotationAngle = 0;
    let pulseFactor = 0;

    const resizeCanvas = () => {
      canvas.width = canvas.parentElement.clientWidth || 360;
      canvas.height = canvas.parentElement.clientHeight || 360;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const baseR = Math.min(canvas.width, canvas.height) * 0.38;

      rotationAngle += 0.005;
      pulseFactor += 0.05;

      // Accents based on status
      let coreColor = "rgba(6, 182, 212, 0.8)"; // cyan
      let glowColor = "rgba(6, 182, 212, 0.15)";
      let speedFactor = 1.0;
      let waveAmp = 0;

      if (status === "listening") {
        coreColor = "rgba(52, 211, 153, 0.9)"; // green
        glowColor = "rgba(16, 185, 129, 0.25)";
        speedFactor = 2.0;
        waveAmp = 12;
      } else if (status === "processing") {
        coreColor = "rgba(192, 132, 252, 0.9)"; // purple
        glowColor = "rgba(168, 85, 247, 0.25)";
        speedFactor = 2.5;
        waveAmp = 5;
      } else if (status === "speaking") {
        coreColor = "rgba(96, 165, 250, 0.9)"; // blue
        glowColor = "rgba(59, 130, 246, 0.28)";
        speedFactor = 1.5;
        waveAmp = 18;
      }

      // Draw general outer glowing orb radial glow
      const radialGlow = ctx.createRadialGradient(cx, cy, baseR * 0.5, cx, cy, baseR * 1.5);
      radialGlow.addColorStop(0, "rgba(0,0,0,0)");
      radialGlow.addColorStop(0.6, glowColor);
      radialGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = radialGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 1.6, 0, Math.PI * 2);
      ctx.fill();

      // --- Ring 1: Outermost Fine Ticks Circle ---
      ctx.save();
      ctx.strokeStyle = "rgba(6, 182, 212, 0.18)";
      ctx.lineWidth = 1;
      ctx.translate(cx, cy);
      ctx.rotate(rotationAngle * 0.2 * speedFactor);
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 1.35, 0, Math.PI * 2);
      ctx.stroke();

      // Tick marks
      for (let i = 0; i < 120; i++) {
        const angle = (i * Math.PI * 2) / 120;
        const length = i % 5 === 0 ? 8 : 4;
        const outerR = baseR * 1.35;
        const innerR = outerR - length;

        ctx.strokeStyle = i % 5 === 0 ? "rgba(6, 182, 212, 0.45)" : "rgba(6, 182, 212, 0.15)";
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * innerR, Math.sin(angle) * innerR);
        ctx.lineTo(Math.cos(angle) * outerR, Math.sin(angle) * outerR);
        ctx.stroke();
      }
      ctx.restore();

      // --- Ring 2: Segmented Bracket Ring ---
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-rotationAngle * 0.5 * speedFactor);
      ctx.strokeStyle = coreColor;
      ctx.lineWidth = 2.5;
      
      // Draw 3 distinct glowing curved segments
      for (let s = 0; s < 3; s++) {
        const start = s * (Math.PI * 2 / 3) + Math.sin(pulseFactor * 0.5) * 0.1;
        const end = start + (Math.PI / 2);
        ctx.beginPath();
        ctx.arc(0, 0, baseR * 1.22, start, end);
        ctx.stroke();
      }
      
      // Dashed inner support
      ctx.setLineDash([2, 8]);
      ctx.strokeStyle = "rgba(6, 182, 212, 0.25)";
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 1.18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // --- Ring 3: Main Central Active HUD Gear ---
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotationAngle * 0.8 * speedFactor);
      ctx.strokeStyle = "rgba(6, 182, 212, 0.5)";
      ctx.lineWidth = 1;
      
      // Segmented gear teeth
      for (let i = 0; i < 72; i++) {
        const angle = (i * Math.PI * 2) / 72;
        const offset = Math.sin(pulseFactor + i) * waveAmp * 0.2;
        const rOuter = baseR * 1.05 + offset;
        const rInner = baseR * 0.98;
        
        if (i % 3 === 0) {
          ctx.strokeStyle = coreColor;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(Math.cos(angle) * rInner, Math.sin(angle) * rInner);
          ctx.lineTo(Math.cos(angle) * rOuter, Math.sin(angle) * rOuter);
          ctx.stroke();
        }
      }
      ctx.restore();

      // --- Ring 4: Inner Active Vocal Nodes ---
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-rotationAngle * 1.2);
      
      // Nodes pulsing based on status
      const numNodes = 40;
      for (let i = 0; i < numNodes; i++) {
        const angle = (i * Math.PI * 2) / numNodes;
        const pulse = Math.sin(pulseFactor + i * 0.5) * waveAmp;
        const r = baseR * 0.85 + pulse * 0.6;
        
        ctx.beginPath();
        ctx.arc(Math.cos(angle) * r, Math.sin(angle) * r, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = coreColor;
        ctx.globalAlpha = 0.4 + (Math.sin(pulseFactor + i) * 0.3);
        ctx.fill();
      }
      ctx.restore();

      // Inner tech circle border
      ctx.strokeStyle = "rgba(6, 182, 212, 0.2)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 0.72, 0, Math.PI * 2);
      ctx.stroke();

      // Central Hologram core fill
      ctx.beginPath();
      ctx.fillStyle = "rgba(10, 10, 10, 0.8)";
      ctx.arc(cx, cy, baseR * 0.7, 0, Math.PI * 2);
      ctx.fill();

      // Centered Tech Rings inside Core
      ctx.strokeStyle = "rgba(6, 182, 212, 0.15)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 0.55, 0, Math.PI * 2);
      ctx.stroke();

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [status]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative min-h-[300px]">
      <canvas ref={canvasRef} className="max-w-[340px] max-h-[340px]" />
      
      {/* Central HUD Labels Overlaid exactly in the center of the Canvas */}
      <div className="absolute flex flex-col items-center justify-center text-center font-mono pointer-events-none select-none">
        <span className="text-[20px] font-black tracking-[0.25em] text-transparent bg-clip-text bg-gradient-to-b from-white to-cyan-300">
          FRIDAY
        </span>
        <span className="text-[10px] text-cyan-500/80 tracking-widest mt-1">
          v9.5.2
        </span>
        
        {/* Holographic scanning line */}
        <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent my-2 shadow-[0_0_8px_rgba(34,211,238,0.8)] animate-pulse" />
        
        <span className="text-[8px] text-cyan-600 tracking-[0.3em] uppercase max-w-[100px] font-semibold mt-1 leading-normal">
          YOUR AI ASSISTANT
        </span>
      </div>
    </div>
  );
}
