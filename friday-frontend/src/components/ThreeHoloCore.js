"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import soundFX from "@/utils/SoundEffects";

export default function ThreeHoloCore({ status }) {
  const containerRef = useRef(null);
  const statusRef = useRef(status);

  useEffect(() => {
    statusRef.current = status;
    soundFX.playStateChange(status);
  }, [status]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Scene setup
    const scene = new THREE.Scene();

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      50,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 18;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Group to hold all holographic elements for easy tilting/parallax
    const holoGroup = new THREE.Group();
    scene.add(holoGroup);

    // Color definitions
    const colors = {
      ready: 0x06b6d4,      // Cyan
      listening: 0x10b981,  // Emerald Green
      processing: 0xc084fc, // Purple / Fuchsia
      speaking: 0x38bdf8,   // Blue
      error: 0xef4444       // Red
    };

    // 1. Central Core: Inner Solid Glowing Sphere & Wireframe Polyhedron
    const innerCoreGeo = new THREE.SphereGeometry(1.8, 32, 32);
    const innerCoreMat = new THREE.MeshBasicMaterial({
      color: colors.ready,
      transparent: true,
      opacity: 0.35,
    });
    const innerCore = new THREE.Mesh(innerCoreGeo, innerCoreMat);
    holoGroup.add(innerCore);

    const outerCoreGeo = new THREE.IcosahedronGeometry(2.4, 1);
    const outerCoreMat = new THREE.MeshBasicMaterial({
      color: colors.ready,
      wireframe: true,
      transparent: true,
      opacity: 0.85,
    });
    const outerCore = new THREE.Mesh(outerCoreGeo, outerCoreMat);
    holoGroup.add(outerCore);

    // 2. Ring 1: Inner High-Tech Torus (Rotates X and Y)
    const ring1Geo = new THREE.TorusGeometry(3.4, 0.05, 16, 100);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: colors.ready,
      transparent: true,
      opacity: 0.75,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI / 4;
    holoGroup.add(ring1);

    // 3. Ring 2: Middle Segmented Arc Ring (Rotates Y and Z)
    const ring2Geo = new THREE.TorusGeometry(4.3, 0.08, 16, 60, Math.PI * 1.6);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: colors.ready,
      transparent: true,
      opacity: 0.65,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.y = Math.PI / 3;
    holoGroup.add(ring2);

    // 4. Ring 3: Outer Tech Ring (Rotates X and Z in reverse)
    const ring3Geo = new THREE.TorusGeometry(5.2, 0.04, 16, 120);
    const ring3Mat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.45,
    });
    const ring3 = new THREE.Mesh(ring3Geo, ring3Mat);
    ring3.rotation.z = Math.PI / 6;
    holoGroup.add(ring3);

    // 5. Ring 4: Outermost Dashed / Tick Ring
    const ring4Geo = new THREE.TorusGeometry(6.2, 0.03, 16, 80, Math.PI * 1.8);
    const ring4Mat = new THREE.MeshBasicMaterial({
      color: colors.ready,
      wireframe: true,
      transparent: true,
      opacity: 0.3,
    });
    const ring4 = new THREE.Mesh(ring4Geo, ring4Mat);
    holoGroup.add(ring4);

    // 6. Orbiting Particle Cloud
    const particleCount = 250;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = Math.cbrt(Math.random()) * 4.5 + 2.0; // Distribute around core
      pPos[i] = r * Math.sin(phi) * Math.cos(theta);
      pPos[i + 1] = r * Math.sin(phi) * Math.sin(theta);
      pPos[i + 2] = r * Math.cos(phi);
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x67e8f9,
      size: 0.12,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
    });
    const particleCloud = new THREE.Points(pGeo, pMat);
    holoGroup.add(particleCloud);

    // Mouse Parallax Interaction
    let targetRotX = 0;
    let targetRotY = 0;
    const handleMouseMove = (e) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      targetRotY = x * 0.4;
      targetRotX = -y * 0.4;
    };
    const handleMouseLeave = () => {
      targetRotX = 0;
      targetRotY = 0;
    };
    container.addEventListener("mousemove", handleMouseMove);
    container.addEventListener("mouseleave", handleMouseLeave);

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
    let clock = new THREE.Clock();
    let currentHexColor = colors.ready;

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Determine state params
      const currentStatus = statusRef.current || "ready";
      const targetColorHex = colors[currentStatus] || colors.ready;
      let speedMultiplier = 1.0;
      let pulseAmp = 0.15;

      if (currentStatus === "listening") {
        speedMultiplier = 2.8;
        pulseAmp = 0.35;
      } else if (currentStatus === "processing") {
        speedMultiplier = 3.5;
        pulseAmp = 0.45;
      } else if (currentStatus === "speaking") {
        speedMultiplier = 1.8;
        pulseAmp = 0.5 + Math.sin(elapsedTime * 12) * 0.2; // Acoustic ripple
      } else if (currentStatus === "error") {
        speedMultiplier = 0.5;
        pulseAmp = 0.6;
      }

      // Smooth color interpolation (lerp)
      if (currentHexColor !== targetColorHex) {
        innerCoreMat.color.lerp(new THREE.Color(targetColorHex), 0.05);
        outerCoreMat.color.lerp(new THREE.Color(targetColorHex), 0.05);
        ring1Mat.color.lerp(new THREE.Color(targetColorHex), 0.05);
        ring2Mat.color.lerp(new THREE.Color(targetColorHex), 0.05);
        ring4Mat.color.lerp(new THREE.Color(targetColorHex), 0.05);
      }

      // Smooth Parallax Damping
      holoGroup.rotation.x += (targetRotX - holoGroup.rotation.x) * 0.08;
      holoGroup.rotation.y += (targetRotY - holoGroup.rotation.y) * 0.08;

      // Core Breathing & Rotation
      const pulse = 1.0 + Math.sin(elapsedTime * 3 * speedMultiplier) * pulseAmp;
      innerCore.scale.set(pulse, pulse, pulse);
      outerCore.scale.set(1.0 + (pulse - 1.0) * 0.5, 1.0 + (pulse - 1.0) * 0.5, 1.0 + (pulse - 1.0) * 0.5);
      outerCore.rotation.y = elapsedTime * 0.4 * speedMultiplier;
      outerCore.rotation.z = elapsedTime * 0.2 * speedMultiplier;

      // Ring Rotations
      ring1.rotation.x += 0.015 * speedMultiplier;
      ring1.rotation.y += 0.01 * speedMultiplier;

      ring2.rotation.y -= 0.02 * speedMultiplier;
      ring2.rotation.z += 0.012 * speedMultiplier;

      ring3.rotation.x -= 0.01 * speedMultiplier;
      ring3.rotation.z -= 0.018 * speedMultiplier;

      ring4.rotation.z += 0.008 * speedMultiplier;

      // Particle Cloud Spin
      particleCloud.rotation.y = elapsedTime * 0.15 * speedMultiplier;
      particleCloud.rotation.x = Math.sin(elapsedTime * 0.5) * 0.2;

      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      container.removeEventListener("mousemove", handleMouseMove);
      container.removeEventListener("mouseleave", handleMouseLeave);
      if (container && renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      innerCoreGeo.dispose();
      innerCoreMat.dispose();
      outerCoreGeo.dispose();
      outerCoreMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      ring3Geo.dispose();
      ring3Mat.dispose();
      ring4Geo.dispose();
      ring4Mat.dispose();
      pGeo.dispose();
      pMat.dispose();
    };
  }, []);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative min-h-[340px] select-none">
      {/* 3D WebGL Canvas Container */}
      <div ref={containerRef} className="w-full h-[360px] max-w-[420px] cursor-grab active:cursor-grabbing" />

      {/* Holographic HUD Labels Overlaid in center */}
      <div className="absolute flex flex-col items-center justify-center text-center font-mono pointer-events-none">
        <span className="text-[22px] font-black tracking-[0.25em] text-transparent bg-clip-text bg-gradient-to-b from-white via-cyan-200 to-cyan-500 drop-shadow-[0_0_12px_rgba(34,211,238,0.8)]">
          FRIDAY
        </span>
        <span className="text-[10px] text-cyan-400 font-bold tracking-widest mt-0.5">
          v9.5.2 AI REACTOR
        </span>

        {/* Holographic scanning laser line */}
        <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent my-2 shadow-[0_0_10px_rgba(34,211,238,1)] animate-pulse" />

        <span className="text-[8px] text-cyan-500 tracking-[0.3em] uppercase max-w-[120px] font-bold mt-0.5 leading-tight">
          NEURAL LINK ACTIVE
        </span>
      </div>
    </div>
  );
}
