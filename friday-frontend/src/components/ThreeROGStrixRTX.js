"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function ThreeROGStrixRTX({ volume = 80, lastLaunchedApp = null }) {
  const containerRef = useRef(null);
  const volumeRef = useRef(volume);

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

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
    camera.position.set(0, 0, 16.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Master Group for the ASUS ROG STRIX GeForce RTX 4090 Card
    const cardGroup = new THREE.Group();
    scene.add(cardGroup);

    // --- MATERIALS ---
    const pcbMat = new THREE.MeshBasicMaterial({
      color: 0x05101a,
      transparent: true,
      opacity: 0.9,
    });
    const pcbWireMat = new THREE.MeshBasicMaterial({
      color: 0x00a8ff,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const goldMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.95,
    });
    const heatsinkMat = new THREE.MeshBasicMaterial({
      color: 0x64748b,
      wireframe: true,
      transparent: true,
      opacity: 0.55,
    });
    const shroudMat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.9,
    });
    const shroudWireMat = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      wireframe: true,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
    });
    const silverPlateMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.92,
    });
    const silverPlateWireMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
    });
    const fanBladeMat = new THREE.MeshBasicMaterial({
      color: 0x1e293b,
      transparent: true,
      opacity: 0.9,
    });
    const fanWireMat = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      wireframe: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
    });
    const whiteGlowMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
    });
    const rogRedMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });

    // Array of Addressable RGB LED materials for Aura Sync lighting!
    const rgbMaterials = [];
    const ledCount = 20;
    for (let i = 0; i < ledCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
      });
      rgbMaterials.push(mat);
    }

    // --- 2. BUILD PCB (Printed Circuit Board) ---
    const pcbGeo = new THREE.BoxGeometry(11.8, 4.6, 0.15);
    const pcbMesh = new THREE.Mesh(pcbGeo, pcbMat);
    cardGroup.add(pcbMesh);
    const pcbWire = new THREE.Mesh(pcbGeo, pcbWireMat);
    pcbWire.scale.set(1.01, 1.01, 1.05);
    cardGroup.add(pcbWire);

    // PCIe 4.0/5.0 x16 Connector (Gold Fingers)
    const pcieGeo = new THREE.BoxGeometry(4.8, 0.6, 0.12);
    const pcieMesh = new THREE.Mesh(pcieGeo, goldMat);
    pcieMesh.position.set(-2.0, -2.6, 0);
    cardGroup.add(pcieMesh);

    // PCIe Slot Lock Hook
    const hookGeo = new THREE.BoxGeometry(0.8, 0.4, 0.12);
    const hookMesh = new THREE.Mesh(hookGeo, goldMat);
    hookMesh.position.set(1.2, -2.5, 0);
    cardGroup.add(hookMesh);

    // Stainless Steel I/O Bracket (Left Edge)
    const bracketGeo = new THREE.BoxGeometry(0.2, 5.2, 1.4);
    const bracketMesh = new THREE.Mesh(bracketGeo, silverPlateMat);
    bracketMesh.position.set(-6.0, 0, 0.5);
    cardGroup.add(bracketMesh);

    const bracketWire = new THREE.Mesh(bracketGeo, silverPlateWireMat);
    bracketWire.position.copy(bracketMesh.position);
    bracketWire.scale.set(1.05, 1.02, 1.02);
    cardGroup.add(bracketWire);

    // Aluminum Backplate (Rear Armor)
    const backplateGeo = new THREE.BoxGeometry(11.6, 4.5, 0.12);
    const backplateMesh = new THREE.Mesh(backplateGeo, shroudMat);
    backplateMesh.position.set(0, 0, -0.15);
    cardGroup.add(backplateMesh);

    // --- 3. BUILD HEATSINK (Massive Aluminum Cooling Fins & Heatpipes) ---
    const heatsinkGeo = new THREE.BoxGeometry(11.4, 4.3, 0.65);
    const heatsinkMesh = new THREE.Mesh(heatsinkGeo, heatsinkMat);
    heatsinkMesh.position.set(0, 0, 0.4);
    cardGroup.add(heatsinkMesh);

    // 6 Nickel-Plated Copper Heatpipes
    const pipeGeo = new THREE.CylinderGeometry(0.12, 0.12, 12.0, 8);
    const pipePositionsY = [1.8, 1.1, 0.4, -0.4, -1.1, -1.8];
    pipePositionsY.forEach((yPos) => {
      const pipe = new THREE.Mesh(pipeGeo, goldMat);
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(0, yPos, 0.45);
      cardGroup.add(pipe);
    });

    // --- 4. BUILD CYBERPUNK ROG STRIX SHROUD & METALLIC ARMOR PLATES ---
    const shroudGeo = new THREE.BoxGeometry(11.6, 4.6, 0.55);
    const shroudMesh = new THREE.Mesh(shroudGeo, shroudMat);
    shroudMesh.position.set(0, 0, 0.85);
    cardGroup.add(shroudMesh);

    const shroudWire = new THREE.Mesh(shroudGeo, shroudWireMat);
    shroudWire.position.set(0, 0, 0.85);
    shroudWire.scale.set(1.01, 1.01, 1.05);
    cardGroup.add(shroudWire);

    // Silver/White Metallic Geometric Accent Plates (Framing the Triple Fans)
    const plateGeo1 = new THREE.BoxGeometry(3.5, 0.8, 0.6);
    
    // Top Left Silver Armor
    const topLeftPlate = new THREE.Mesh(plateGeo1, silverPlateMat);
    topLeftPlate.position.set(-3.8, 1.9, 0.88);
    topLeftPlate.rotation.z = 0.15;
    cardGroup.add(topLeftPlate);

    // Top Right Silver Armor
    const topRightPlate = new THREE.Mesh(plateGeo1, silverPlateMat);
    topRightPlate.position.set(3.8, 1.9, 0.88);
    topRightPlate.rotation.z = -0.15;
    cardGroup.add(topRightPlate);

    // Bottom Left Silver Armor
    const bottomLeftPlate = new THREE.Mesh(plateGeo1, silverPlateMat);
    bottomLeftPlate.position.set(-3.8, -1.9, 0.88);
    bottomLeftPlate.rotation.z = -0.15;
    cardGroup.add(bottomLeftPlate);

    // Bottom Right Silver Armor
    const bottomRightPlate = new THREE.Mesh(plateGeo1, silverPlateMat);
    bottomRightPlate.position.set(3.8, -1.9, 0.88);
    bottomRightPlate.rotation.z = 0.15;
    cardGroup.add(bottomRightPlate);

    // Diagonal Cyber X-Slashes Between Fans
    const slashGeo = new THREE.BoxGeometry(0.4, 4.5, 0.62);
    const leftSlash = new THREE.Mesh(slashGeo, silverPlateMat);
    leftSlash.position.set(-1.9, 0, 0.89);
    leftSlash.rotation.z = 0.35;
    cardGroup.add(leftSlash);

    const rightSlash = new THREE.Mesh(slashGeo, silverPlateMat);
    rightSlash.position.set(1.9, 0, 0.89);
    rightSlash.rotation.z = -0.35;
    cardGroup.add(rightSlash);

    // --- 5. ADDRESSABLE RGB AURA SYNC LIGHTBAR (Top Edge & Diagonal Slashes) ---
    // Top Edge Lightbar (16 LED Segments across the top)
    const ledGeo = new THREE.BoxGeometry(0.65, 0.22, 0.6);
    for (let i = 0; i < 16; i++) {
      const ledMesh = new THREE.Mesh(ledGeo, rgbMaterials[i % ledCount]);
      ledMesh.position.set(-5.2 + i * 0.68, 2.35, 0.9);
      cardGroup.add(ledMesh);
    }

    // Front Shroud Cyber Diagonal RGB Slashes
    const diagLedGeo = new THREE.BoxGeometry(0.25, 1.4, 0.62);
    const diagPositions = [
      { x: -5.0, y: 1.0, rot: 0.3, matIdx: 16 },
      { x: -5.3, y: -1.0, rot: 0.3, matIdx: 17 },
      { x: 5.0, y: 1.0, rot: -0.3, matIdx: 18 },
      { x: 5.3, y: -1.0, rot: -0.3, matIdx: 19 },
    ];
    diagPositions.forEach((pos) => {
      const diagLed = new THREE.Mesh(diagLedGeo, rgbMaterials[pos.matIdx % ledCount]);
      diagLed.position.set(pos.x, pos.y, 0.91);
      diagLed.rotation.z = pos.rot;
      cardGroup.add(diagLed);
    });

    // --- 6. BUILD TRIPLE AXIAL-TECH COOLING FANS ---
    const buildFan = (xPos, isCenter) => {
      const fanGroup = new THREE.Group();
      fanGroup.position.set(xPos, 0, 1.15);
      cardGroup.add(fanGroup);

      // Fan Housing Cutout Ring
      const ringGeo = new THREE.TorusGeometry(1.65, 0.08, 16, 36);
      const ringMesh = new THREE.Mesh(ringGeo, isCenter ? rogRedMat : silverPlateWireMat);
      fanGroup.add(ringMesh);

      // Rotating Rotor Group
      const rotorGroup = new THREE.Group();
      fanGroup.add(rotorGroup);

      // Center Hub Cap (Metallic Silver/Chrome ROG Hub)
      const hubGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.15, 24);
      const hubMesh = new THREE.Mesh(hubGeo, silverPlateMat);
      hubMesh.rotation.x = Math.PI / 2;
      rotorGroup.add(hubMesh);

      // Center Hub ROG Emblem Node
      const nodeGeo = new THREE.TorusGeometry(0.25, 0.04, 12, 24);
      const nodeMesh = new THREE.Mesh(nodeGeo, isCenter ? rogRedMat : whiteGlowMat);
      nodeMesh.position.set(0, 0, 0.1);
      rotorGroup.add(nodeMesh);

      const centerSphereGeo = new THREE.SphereGeometry(0.12, 12, 12);
      const centerSphere = new THREE.Mesh(centerSphereGeo, whiteGlowMat);
      centerSphere.position.set(0, 0, 0.12);
      rotorGroup.add(centerSphere);

      // Axial-Tech Curved Turbine Blades (13 for Center, 11 for Outer)
      const bladeCount = isCenter ? 13 : 11;
      for (let i = 0; i < bladeCount; i++) {
        const angle = (i / bladeCount) * Math.PI * 2;
        const bladeGeo = new THREE.BoxGeometry(1.35, 0.32, 0.05);

        const bladeMesh = new THREE.Mesh(bladeGeo, fanBladeMat);
        bladeMesh.position.set(Math.cos(angle) * 0.85, Math.sin(angle) * 0.85, 0);
        bladeMesh.rotation.z = angle;
        // Center fan features Reverse Rotation blade pitch!
        bladeMesh.rotation.y = isCenter ? -0.35 : 0.35;
        rotorGroup.add(bladeMesh);

        const bladeWire = new THREE.Mesh(bladeGeo, fanWireMat);
        bladeWire.position.copy(bladeMesh.position);
        bladeWire.rotation.copy(bladeMesh.rotation);
        bladeWire.scale.set(1.02, 1.02, 1.1);
        rotorGroup.add(bladeWire);
      }

      return rotorGroup;
    };

    const leftRotor = buildFan(-3.8, false);
    const centerRotor = buildFan(0, true);
    const rightRotor = buildFan(3.8, false);

    // --- 7. HOLOGRAPHIC DIAGNOSTIC TELEMETRY BEAMS & ORBITING PARTICLES ---
    const linesGroup = new THREE.Group();
    cardGroup.add(linesGroup);

    const createBeam = (start, end, colorMat) => {
      const geo = new THREE.BufferGeometry().setFromPoints([start, end]);
      const line = new THREE.Line(geo, colorMat);
      linesGroup.add(line);

      const dotGeo = new THREE.SphereGeometry(0.1, 8, 8);
      const dot = new THREE.Mesh(dotGeo, whiteGlowMat);
      dot.position.copy(end);
      linesGroup.add(dot);
    };

    // Beams shooting out to HUD diagnostic points
    createBeam(new THREE.Vector3(-3.8, 0, 1.2), new THREE.Vector3(-6.5, 3.2, 1.5), shroudWireMat); // Left Fan -> Aura Sync
    createBeam(new THREE.Vector3(0, 0, 1.2), new THREE.Vector3(0, 3.6, 2.0), rogRedMat); // Center Fan -> AD102 Core
    createBeam(new THREE.Vector3(3.8, 0, 1.2), new THREE.Vector3(6.5, 3.2, 1.5), shroudWireMat); // Right Fan -> 24GB VRAM
    createBeam(new THREE.Vector3(-2.0, -2.6, 0), new THREE.Vector3(-5.0, -3.5, 0.5), goldMat); // PCIe -> Bus Bandwidth

    // Orbiting Cyber Particle Field
    const particleCount = 150;
    const particlePos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePos[i] = (Math.random() - 0.5) * 20;
      particlePos[i + 1] = (Math.random() - 0.5) * 14;
      particlePos[i + 2] = (Math.random() - 0.5) * 10;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePos, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x00ffff,
      size: 0.08,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // --- 8. INTERACTIVE MOUSE TRACKING ---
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

    // --- 9. ANIMATION LOOP ---
    let animationId;
    let clock = new THREE.Clock();
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Smooth mouse tracking + gentle continuous hover rotation
      const targetRotY = mouseX * 0.7 + Math.sin(elapsedTime * 0.4) * 0.18;
      const targetRotX = -mouseY * 0.4 + Math.cos(elapsedTime * 0.3) * 0.12;
      cardGroup.rotation.y = THREE.MathUtils.lerp(cardGroup.rotation.y, targetRotY, 0.05);
      cardGroup.rotation.x = THREE.MathUtils.lerp(cardGroup.rotation.x, targetRotX, 0.05);

      // Gentle vertical floating motion
      cardGroup.position.y = Math.sin(elapsedTime * 2) * 0.15;

      // Spin Triple Axial-Tech Cooling Fans! Speed scales dynamically with volume/activity!
      const spinSpeed = 0.18 + (volumeRef.current / 100) * 0.38;
      leftRotor.rotation.z -= spinSpeed;
      // Center fan spins in REVERSE (Counter-Clockwise) for ROG Strix turbulence elimination!
      centerRotor.rotation.z += spinSpeed;
      rightRotor.rotation.z -= spinSpeed;

      // Flowing Addressable RGB Aura Sync Wave Animation!
      for (let i = 0; i < ledCount; i++) {
        const hue = (elapsedTime * 0.22 + i * 0.05) % 1;
        rgbMaterials[i].color.setHSL(hue, 1.0, 0.55);
        rgbMaterials[i].opacity = 0.7 + Math.sin(elapsedTime * 4 + i * 0.4) * 0.3;
      }

      // Rotate and shift color of particle field to match Aura Sync
      particleSystem.rotation.y = elapsedTime * 0.05;
      particleMat.color.setHSL((elapsedTime * 0.15) % 1, 0.8, 0.6);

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
      [
        pcbGeo, pcieGeo, hookGeo, bracketGeo, backplateGeo, heatsinkGeo, pipeGeo,
        shroudGeo, plateGeo1, slashGeo, ledGeo, diagLedGeo, particleGeo
      ].forEach((g) => g.dispose());
      [
        pcbMat, pcbWireMat, goldMat, heatsinkMat, shroudMat, shroudWireMat,
        silverPlateMat, silverPlateWireMat, fanBladeMat, fanWireMat, whiteGlowMat, rogRedMat, particleMat,
        ...rgbMaterials
      ].forEach((m) => m.dispose());
    };
  }, []);

  return (
    <div className="w-full h-full min-h-[420px] relative flex items-center justify-center">
      <div ref={containerRef} className="w-full h-full absolute inset-0 cursor-crosshair z-10" />

      {/* Floating 3D HUD Badges overlaying the Canvas */}
      <div className="absolute top-4 left-4 z-20 pointer-events-none font-mono text-[9px] text-pink-400 bg-black/75 p-3 rounded-lg border border-pink-500/40 backdrop-blur-md space-y-1 shadow-[0_0_20px_rgba(244,63,94,0.25)]">
        <div className="flex items-center gap-1.5 text-white font-bold">
          <span className="w-2 h-2 rounded-full bg-pink-500 animate-ping shadow-[0_0_8px_#f43f5e]" />
          <span className="tracking-wider">ASUS ROG STRIX RTX 4090</span>
        </div>
        <div className="text-cyan-300 font-bold">VRAM: 24GB GDDR6X // 384-BIT</div>
        <div className="text-slate-300">BUS: PCIe 4.0 x16 @ 64 GB/s // AD102 CORE</div>
      </div>

      <div className="absolute top-4 right-4 z-20 pointer-events-none font-mono text-[9px] text-cyan-400 bg-black/75 p-3 rounded-lg border border-cyan-500/40 backdrop-blur-md text-right space-y-1 shadow-[0_0_20px_rgba(0,255,255,0.25)] hidden sm:block">
        <div className="text-white font-bold tracking-wider">3x AXIAL-TECH FAN TELEMETRY</div>
        <div className="text-emerald-300 font-bold">RPM: {1350 + Math.floor(volume * 22)} RPM // MAX CONTACT</div>
        <div className="text-purple-400 animate-pulse font-bold">● AURA SYNC RGB WAVE: ACTIVE</div>
      </div>

      <div className="absolute bottom-4 left-4 z-20 pointer-events-none font-mono text-[9px] text-amber-400 bg-black/75 p-3 rounded-lg border border-amber-500/40 backdrop-blur-md space-y-1 hidden md:block">
        <div className="text-white font-bold tracking-wider">POWER & OVERCLOCK PROFILE</div>
        <div className="text-amber-300 font-bold">TDP: 450W // 16-PIN 12VHPWR CONNECTED</div>
        <div className="text-slate-300">CLOCK: 2520 MHz BOOST // EFFICIENCY: 99.8%</div>
      </div>
    </div>
  );
}
