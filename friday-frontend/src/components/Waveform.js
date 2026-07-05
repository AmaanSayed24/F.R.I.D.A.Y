"use client";

import { useEffect, useRef } from "react";

export default function Waveform({ status }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let animationId;
    let phase = 0;

    const resizeCanvas = () => {
      canvas.width = canvas.parentElement.clientWidth || 300;
      canvas.height = canvas.parentElement.clientHeight || 80;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;

      phase += 0.08;

      // Accents based on status
      let color = "rgb(34, 211, 238)"; // cyan
      let numLines = 3;
      let maxAmp = height * 0.28;
      let speedFactor = 1.0;

      if (status === "listening") {
        color = "rgb(52, 211, 153)"; // green
        maxAmp = height * 0.4;
        speedFactor = 1.6;
        numLines = 4;
      } else if (status === "processing") {
        color = "rgb(192, 132, 252)"; // purple
        maxAmp = height * 0.2;
        speedFactor = 2.2;
        numLines = 3;
      } else if (status === "speaking") {
        color = "rgb(96, 165, 250)"; // blue
        // Modulate amplitude slightly to mock voice spikes
        maxAmp = height * 0.45 * (0.7 + Math.sin(phase * 1.5) * 0.3);
        speedFactor = 1.2;
        numLines = 4;
      }

      // Draw horizontal waveform
      for (let l = 0; l < numLines; l++) {
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = l === 0 ? 2 : 1;
        ctx.globalAlpha = 1.0 - l * (0.8 / numLines);

        const currentPhase = phase * speedFactor + l * (Math.PI / 2);
        
        for (let x = 0; x < width; x++) {
          // Normalize x coordinate to [0, 1] range
          const t = x / width;
          
          // Bell curve envelope: sin(t * Math.PI) ensures the wave tapers to 0 at ends
          const envelope = Math.sin(t * Math.PI);
          
          // Generate wave shapes with noise harmonics
          const wave = Math.sin(t * Math.PI * 6 + currentPhase) * 0.7 + 
                       Math.sin(t * Math.PI * 14 - currentPhase * 0.5) * 0.3;
          
          const y = centerY + wave * maxAmp * envelope;

          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [status]);

  return (
    <div className="w-full h-full min-h-[60px] flex items-center justify-center relative">
      <canvas ref={canvasRef} className="w-full h-full max-h-[80px]" />
    </div>
  );
}
