"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function ThreeIronMan({ volume = 80, lastLaunchedApp = null }) {
  const containerRef = useRef(null);
  const volumeRef = useRef(volume);
  const appRef = useRef(lastLaunchedApp);

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  useEffect(() => {
    appRef.current = lastLaunchedApp;
  }, [lastLaunchedApp]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0, 11);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Master Group for the entire Iron Man Bust
    const ironManGroup = new THREE.Group();
    scene.add(ironManGroup);

    // Materials
    const cyanGlassMat = new THREE.MeshBasicMaterial({
      color: 0x0088cc,
      transparent: true,
      opacity: 0.25,
    });
    const cyanWireMat = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      wireframe: true,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
    });
    const brightCyanMat = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });
    const whiteGlowMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
    });

    // --- 2. BUILD THE 3D HELMET / HEAD ---
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.2, 0);
    ironManGroup.add(headGroup);

    // Cranium Base (Dodecahedron scaled)
    const craniumGeo = new THREE.DodecahedronGeometry(1.2, 1);
    const craniumMesh = new THREE.Mesh(craniumGeo, cyanGlassMat);
    craniumMesh.scale.set(1.0, 1.3, 1.1);
    headGroup.add(craniumMesh);

    const craniumWire = new THREE.Mesh(craniumGeo, cyanWireMat);
    craniumWire.scale.set(1.03, 1.33, 1.13);
    headGroup.add(craniumWire);

    // Angular Faceplate
    const faceGeo = new THREE.OctahedronGeometry(1.0, 0);
    const faceMesh = new THREE.Mesh(faceGeo, cyanGlassMat);
    faceMesh.position.set(0, -0.1, 0.4);
    faceMesh.scale.set(1.1, 1.2, 0.6);
    headGroup.add(faceMesh);

    const faceWire = new THREE.Mesh(faceGeo, cyanWireMat);
    faceWire.position.set(0, -0.1, 0.4);
    faceWire.scale.set(1.12, 1.22, 0.62);
    headGroup.add(faceWire);

    // Glowing Eye Slits (Left & Right)
    const eyeGeo = new THREE.BoxGeometry(0.45, 0.12, 0.15);
    const leftEye = new THREE.Mesh(eyeGeo, whiteGlowMat);
    leftEye.position.set(-0.38, 0.2, 0.98);
    leftEye.rotation.z = 0.1;
    headGroup.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeo, whiteGlowMat);
    rightEye.position.set(0.38, 0.2, 0.98);
    rightEye.rotation.z = -0.1;
    headGroup.add(rightEye);

    // Jaw / Chin Guard
    const jawGeo = new THREE.BoxGeometry(0.85, 0.45, 0.85);
    const jawMesh = new THREE.Mesh(jawGeo, cyanWireMat);
    jawMesh.position.set(0, -0.75, 0.35);
    headGroup.add(jawMesh);

    // --- 3. BUILD THE NECK & COLLAR ---
    const neckGroup = new THREE.Group();
    neckGroup.position.set(0, 0.4, 0);
    ironManGroup.add(neckGroup);

    const neckGeo = new THREE.CylinderGeometry(0.8, 1.1, 1.0, 8);
    const neckMesh = new THREE.Mesh(neckGeo, cyanWireMat);
    neckGroup.add(neckMesh);

    // --- 4. BUILD THE CHEST & TORSO ARMOR ---
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, -1.6, 0);
    ironManGroup.add(torsoGroup);

    // Upper Pectoral Chestplate (Wide faceted cylinder)
    const chestGeo = new THREE.CylinderGeometry(2.4, 1.9, 2.2, 8);
    const chestMesh = new THREE.Mesh(chestGeo, cyanGlassMat);
    chestMesh.scale.set(1.5, 1.0, 0.85);
    torsoGroup.add(chestMesh);

    const chestWire = new THREE.Mesh(chestGeo, cyanWireMat);
    chestWire.scale.set(1.53, 1.03, 0.88);
    torsoGroup.add(chestWire);

    // Lower Abdomen / Ribs
    const absGeo = new THREE.CylinderGeometry(1.8, 1.4, 2.2, 8);
    const absMesh = new THREE.Mesh(absGeo, cyanWireMat);
    absMesh.position.set(0, -2.1, 0);
    absMesh.scale.set(1.3, 1.0, 0.75);
    torsoGroup.add(absMesh);

    // Left Shoulder Pauldron
    const shoulderGeo = new THREE.SphereGeometry(1.2, 8, 8);
    const leftShoulder = new THREE.Mesh(shoulderGeo, cyanWireMat);
    leftShoulder.position.set(-3.6, 0.6, 0);
    leftShoulder.scale.set(1.2, 1.5, 1.0);
    leftShoulder.rotation.z = 0.3;
    torsoGroup.add(leftShoulder);

    // Right Shoulder Pauldron
    const rightShoulder = new THREE.Mesh(shoulderGeo, cyanWireMat);
    rightShoulder.position.set(3.6, 0.6, 0);
    rightShoulder.scale.set(1.2, 1.5, 1.0);
    rightShoulder.rotation.z = -0.3;
    torsoGroup.add(rightShoulder);

    // --- 5. BUILD THE 3D ARC REACTOR (THE GLOWING HEART!) ---
    const arcGroup = new THREE.Group();
    arcGroup.position.set(0, 0.3, 1.85);
    torsoGroup.add(arcGroup);

    // Outer Housing Ring
    const housingGeo = new THREE.TorusGeometry(0.75, 0.08, 16, 32);
    const housingMesh = new THREE.Mesh(housingGeo, brightCyanMat);
    arcGroup.add(housingMesh);

    // Rotating Segmented Ring 1 (Clockwise)
    const ring1Geo = new THREE.TorusGeometry(0.58, 0.05, 8, 16);
    const ring1Mesh = new THREE.Mesh(ring1Geo, cyanWireMat);
    arcGroup.add(ring1Mesh);

    // Rotating Segmented Ring 2 (Counter-Clockwise)
    const ring2Geo = new THREE.TorusGeometry(0.42, 0.04, 8, 16);
    const ring2Mesh = new THREE.Mesh(ring2Geo, brightCyanMat);
    arcGroup.add(ring2Mesh);

    // Inner Vibranium Triangle Core
    const coreGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.18, 3);
    const coreMesh = new THREE.Mesh(coreGeo, whiteGlowMat);
    coreMesh.rotation.x = Math.PI / 2;
    coreMesh.rotation.y = Math.PI; // Point triangle downwards!
    arcGroup.add(coreMesh);

    // Core Plasma Node Sphere
    const nodeGeo = new THREE.SphereGeometry(0.15, 12, 12);
    const nodeMesh = new THREE.Mesh(nodeGeo, whiteGlowMat);
    nodeMesh.position.set(0, 0, 0.1);
    arcGroup.add(nodeMesh);

    // --- 6. 3D DIAGNOSTIC TELEMETRY BEAMS & ORBITING PARTICLES ---
    const linesGroup = new THREE.Group();
    ironManGroup.add(linesGroup);

    // Helper to create glowing diagnostic lines
    const createBeam = (start, end) => {
      const geo = new THREE.BufferGeometry().setFromPoints([start, end]);
      const line = new THREE.Line(geo, brightCyanMat);
      linesGroup.add(line);
      
      const dotGeo = new THREE.SphereGeometry(0.08, 8, 8);
      const dot = new THREE.Mesh(dotGeo, whiteGlowMat);
      dot.position.copy(end);
      linesGroup.add(dot);
    };

    // Beams extending out to HUD edges
    createBeam(new THREE.Vector3(0.38, 2.4, 0.98), new THREE.Vector3(3.5, 3.0, 1.0)); // Right Eye to Top Right
    createBeam(new THREE.Vector3(0, -1.3, 1.85), new THREE.Vector3(-3.8, -2.5, 1.5)); // Arc Reactor to Bottom Left
    createBeam(new THREE.Vector3(-3.6, -1.0, 0), new THREE.Vector3(-4.5, -0.5, 0.5)); // Left Shoulder out

    // Orbiting Cyber Particle Field
    const particleCount = 100;
    const particlePos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePos[i] = (Math.random() - 0.5) * 14;
      particlePos[i + 1] = (Math.random() - 0.5) * 14;
      particlePos[i + 2] = (Math.random() - 0.5) * 8;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePos, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x00ffff,
      size: 0.08,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // --- 7. INTERACTIVE MOUSE TRACKING ---
    let mouseX = 0;
    let mouseY = 0;
    const handleMouseMove = (e) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      mouseX = x;
      mouseY = y;
    };
    window.addEventListener("mousemove", handleMouseMove);

    const resizeObserver = new ResizeObserver(() => {
      if (!container || container.clientWidth === 0) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    });
    resizeObserver.observe(container);

    // --- 8. ANIMATION LOOP ---
    let animationId;
    let clock = new THREE.Clock();
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Smooth mouse tracking (Iron Man looks toward cursor!)
      ironManGroup.rotation.y = THREE.MathUtils.lerp(ironManGroup.rotation.y, mouseX * 0.6, 0.05);
      ironManGroup.rotation.x = THREE.MathUtils.lerp(ironManGroup.rotation.x, -mouseY * 0.3, 0.05);

      // Gentle breathing / hovering motion
      ironManGroup.position.y = Math.sin(elapsedTime * 2) * 0.15;

      // Rotate Arc Reactor Rings
      ring1Mesh.rotation.z += 0.02;
      ring2Mesh.rotation.z -= 0.035;

      // Pulse Arc Reactor Core based on Volume / Activity
      const volScale = (volumeRef.current / 100) * 0.5 + 0.8;
      const pulse = volScale + Math.sin(elapsedTime * 6) * 0.15;
      coreMesh.scale.set(pulse, pulse, pulse);
      nodeMesh.scale.set(pulse * 1.2, pulse * 1.2, pulse * 1.2);

      // Pulse Eye Slits
      const eyePulse = 0.85 + Math.sin(elapsedTime * 4) * 0.15;
      leftEye.material.opacity = eyePulse;
      rightEye.material.opacity = eyePulse;

      // Slowly rotate particle field
      particleSystem.rotation.y = elapsedTime * 0.08;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      window.removeEventListener("mousemove", handleMouseMove);
      if (container && renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      [craniumGeo, faceGeo, eyeGeo, jawGeo, neckGeo, chestGeo, absGeo, shoulderGeo, housingGeo, ring1Geo, ring2Geo, coreGeo, nodeGeo, particleGeo].forEach(g => g.dispose());
      [cyanGlassMat, cyanWireMat, brightCyanMat, whiteGlowMat, particleMat].forEach(m => m.dispose());
    };
  }, []);

  return (
    <div className="w-full h-full min-h-[380px] relative flex items-center justify-center">
      <div ref={containerRef} className="w-full h-full absolute inset-0 cursor-crosshair z-10" />
      
      {/* Floating 3D HUD Badges overlaying the Canvas */}
      <div className="absolute top-4 left-4 z-20 pointer-events-none font-mono text-[9px] text-cyan-400 bg-black/60 p-2 rounded border border-cyan-500/30 backdrop-blur-sm space-y-1">
        <div className="flex items-center gap-1.5 text-white font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
          <span>MARK LXXXV // 3D MATRIX</span>
        </div>
        <div>SYS_ID: STARK_ARMOR_V8</div>
        <div>TEL_STATUS: SYNCHRONIZED</div>
      </div>

      <div className="absolute bottom-4 right-4 z-20 pointer-events-none font-mono text-[9px] text-cyan-400 bg-black/60 p-2 rounded border border-cyan-500/30 backdrop-blur-sm text-right space-y-1 hidden sm:block">
        <div className="text-white font-bold">ARC REACTOR CORE</div>
        <div>OUTPUT: {(volume * 0.032 + 1.2).toFixed(2)} GJ/s</div>
        <div className="text-emerald-400 animate-pulse">● CONTAINMENT FIELD STABLE</div>
      </div>
    </div>
  );
}
