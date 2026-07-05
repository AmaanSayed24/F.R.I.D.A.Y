"use client";

import { useEffect, useRef } from "react";

export default function HoloGlobe() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let animationId;
    let angleY = 0;
    const tiltX = 0.35; // Slight isometric forward tilt

    const resizeCanvas = () => {
      canvas.width = canvas.parentElement.clientWidth || 180;
      canvas.height = canvas.parentElement.clientHeight || 180;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Generate 3D grid points for the sphere
    const R = 60; // Sphere radius
    const latBands = 10;
    const lonBands = 10;
    
    // Generate some static random coordinates on the sphere representing "active nodes"
    const activeNodes = [];
    for (let i = 0; i < 15; i++) {
      const lat = (Math.random() - 0.5) * Math.PI;
      const lon = Math.random() * Math.PI * 2;
      activeNodes.push({ lat, lon, phase: Math.random() * Math.PI * 2 });
    }

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const focalLength = 150;

      angleY += 0.006; // Rotation speed

      // Helper to project 3D point (x,y,z) onto 2D viewport
      const project = (x, y, z) => {
        // 1. Rotate Y (horizontal spin)
        let rotX = x * Math.cos(angleY) - z * Math.sin(angleY);
        let rotZ = x * Math.sin(angleY) + z * Math.cos(angleY);

        // 2. Rotate X (axial tilt)
        let rotY = y * Math.cos(tiltX) - rotZ * Math.sin(tiltX);
        let finalZ = y * Math.sin(tiltX) + rotZ * Math.cos(tiltX);

        // 3. Perspective projection
        const scale = focalLength / (focalLength + finalZ);
        const px = cx + rotX * scale;
        const py = cy + rotY * scale;

        return { x: px, y: py, z: finalZ };
      };

      ctx.strokeStyle = "rgba(6, 182, 212, 0.15)";
      ctx.lineWidth = 0.8;

      // Draw latitude circles (parallels)
      for (let latIdx = 1; latIdx < latBands; latIdx++) {
        const theta = (latIdx * Math.PI) / latBands;
        const sinTheta = Math.sin(theta);
        const cosTheta = Math.cos(theta);
        
        ctx.beginPath();
        for (let lonIdx = 0; lonIdx <= lonBands; lonIdx++) {
          const phi = (lonIdx * Math.PI * 2) / lonBands;
          const x = R * sinTheta * Math.cos(phi);
          const y = R * cosTheta;
          const z = R * sinTheta * Math.sin(phi);

          const proj = project(x, y, z);

          // Subtle back-face culling simulation: dim back-lines
          if (proj.z > 10) {
            ctx.strokeStyle = "rgba(6, 182, 212, 0.06)";
          } else {
            ctx.strokeStyle = "rgba(6, 182, 212, 0.22)";
          }

          if (lonIdx === 0) {
            ctx.moveTo(proj.x, proj.y);
          } else {
            ctx.lineTo(proj.x, proj.y);
          }
        }
        ctx.stroke();
      }

      // Draw longitude segments (meridians)
      for (let lonIdx = 0; lonIdx < lonBands; lonIdx++) {
        const phi = (lonIdx * Math.PI * 2) / lonBands;
        const cosPhi = Math.cos(phi);
        const sinPhi = Math.sin(phi);

        ctx.beginPath();
        for (let latIdx = 0; latIdx <= latBands; latIdx++) {
          const theta = (latIdx * Math.PI) / latBands;
          const x = R * Math.sin(theta) * cosPhi;
          const y = R * Math.cos(theta);
          const z = R * Math.sin(theta) * sinPhi;

          const proj = project(x, y, z);

          if (proj.z > 10) {
            ctx.strokeStyle = "rgba(6, 182, 212, 0.06)";
          } else {
            ctx.strokeStyle = "rgba(6, 182, 212, 0.22)";
          }

          if (latIdx === 0) {
            ctx.moveTo(proj.x, proj.y);
          } else {
            ctx.lineTo(proj.x, proj.y);
          }
        }
        ctx.stroke();
      }

      // Draw outer glowing halo rings
      ctx.strokeStyle = "rgba(6, 182, 212, 0.3)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.08, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([4, 15]);
      ctx.strokeStyle = "rgba(6, 182, 212, 0.6)";
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.15, angleY * 2, angleY * 2 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw active pulsing geographic nodes
      const time = Date.now() * 0.003;
      activeNodes.forEach((node) => {
        const x = R * Math.sin(node.lat + Math.PI/2) * Math.cos(node.lon);
        const y = R * Math.cos(node.lat + Math.PI/2);
        const z = R * Math.sin(node.lat + Math.PI/2) * Math.sin(node.lon);

        const proj = project(x, y, z);

        // Hide dots on the back of the globe (Z projection culling)
        if (proj.z < 0) {
          const pulse = Math.abs(Math.sin(time + node.phase));
          
          // Draw node glow core
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, 2 + pulse * 2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(34, 211, 238, ${0.4 + pulse * 0.5})`;
          ctx.fill();

          // Outer glowing ring
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, 4 + pulse * 4, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(6, 182, 212, ${0.1 + (1 - pulse) * 0.4})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      });

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, []);

  return (
    <div className="w-full h-full flex items-center justify-center min-h-[140px]">
      <canvas ref={canvasRef} className="w-[160px] h-[160px]" />
    </div>
  );
}
