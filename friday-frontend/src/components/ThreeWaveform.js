"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function ThreeWaveform({ status }) {
  const containerRef = useRef(null);
  const statusRef = useRef(status);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Scene setup
    const scene = new THREE.Scene();

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0, 12);

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const waveGroup = new THREE.Group();
    scene.add(waveGroup);

    // Color mapping
    const colors = {
      ready: 0x06b6d4,      // Cyan
      listening: 0x10b981,  // Green
      processing: 0xc084fc, // Purple
      speaking: 0x38bdf8,   // Blue
      error: 0xef4444       // Red
    };

    // 1. 3D Equalizer Bars (48 bars arranged horizontally)
    const barCount = 48;
    const bars = [];
    const barGeo = new THREE.BoxGeometry(0.14, 1, 0.14);
    const barMat = new THREE.MeshBasicMaterial({
      color: colors.ready,
      transparent: true,
      opacity: 0.85,
    });

    const totalWidth = 9.5;
    const startX = -totalWidth / 2;
    const stepX = totalWidth / (barCount - 1);

    for (let i = 0; i < barCount; i++) {
      const mesh = new THREE.Mesh(barGeo, barMat.clone());
      mesh.position.x = startX + i * stepX;
      mesh.position.y = 0;
      waveGroup.add(mesh);
      bars.push({
        mesh: mesh,
        baseX: mesh.position.x,
        phaseOffset: i * 0.25,
        freqMultiplier: Math.random() * 2 + 1,
      });
    }

    // 2. Background Glowing Ribbon Wave
    const ribbonGeo = new THREE.PlaneGeometry(10, 2.5, 48, 6);
    const ribbonMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      wireframe: true,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
    });
    const ribbon = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbon.position.z = -1.5;
    waveGroup.add(ribbon);

    // Resize Observer
    const resizeObserver = new ResizeObserver(() => {
      if (!container || container.clientWidth === 0) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    });
    resizeObserver.observe(container);

    // Animation Loop
    let animationId;
    const startTime = performance.now();
    let currentHexColor = colors.ready;

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const elapsedTime = (performance.now() - startTime) * 0.001;

      const currentStatus = statusRef.current || "ready";
      const targetColorHex = colors[currentStatus] || colors.ready;

      let maxAmp = 0.3;
      let speed = 2.0;

      if (currentStatus === "listening") {
        maxAmp = 1.4;
        speed = 5.0;
      } else if (currentStatus === "processing") {
        maxAmp = 0.7;
        speed = 7.0;
      } else if (currentStatus === "speaking") {
        maxAmp = 1.8;
        speed = 6.0;
      } else if (currentStatus === "error") {
        maxAmp = 0.2;
        speed = 10.0;
      }

      // Smooth color interpolation
      if (currentHexColor !== targetColorHex) {
        barMat.color.lerp(new THREE.Color(targetColorHex), 0.08);
        ribbonMat.color.lerp(new THREE.Color(targetColorHex), 0.05);
      }

      // Animate Equalizer Bars
      for (let i = 0; i < barCount; i++) {
        const bar = bars[i];
        // Bell curve envelope so ends taper down nicely
        const t = i / (barCount - 1);
        const envelope = Math.sin(t * Math.PI);

        const wave = Math.sin(elapsedTime * speed + bar.phaseOffset) * 0.6 +
                     Math.cos(elapsedTime * (speed * 1.5) - bar.phaseOffset * bar.freqMultiplier) * 0.4;

        const h = Math.max(0.08, Math.abs(wave) * maxAmp * envelope * 2.5);
        bar.mesh.scale.y = h;
        bar.mesh.material.color.copy(barMat.color);
        bar.mesh.material.opacity = 0.4 + (h / 3) * 0.6;
      }

      // Animate Ribbon Vertices
      const posArr = ribbonGeo.attributes.position.array;
      for (let i = 0; i < posArr.length; i += 3) {
        const vx = posArr[i];
        posArr[i + 1] = Math.sin(elapsedTime * (speed * 0.8) + vx * 0.8) * (maxAmp * 0.6);
      }
      ribbonGeo.attributes.position.needsUpdate = true;

      // Slight tilt for 3D depth
      waveGroup.rotation.x = Math.sin(elapsedTime * 0.5) * 0.15;
      waveGroup.rotation.y = Math.cos(elapsedTime * 0.3) * 0.08;

      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      if (container && renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      barGeo.dispose();
      barMat.dispose();
      ribbonGeo.dispose();
      ribbonMat.dispose();
    };
  }, []);

  return (
    <div className="w-full h-full min-h-[70px] flex items-center justify-center relative select-none overflow-hidden">
      <div ref={containerRef} className="absolute inset-0 w-full h-full max-h-[90px] overflow-hidden" />
    </div>
  );
}
