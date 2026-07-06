"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import soundFX from "@/utils/SoundEffects";

export default function ThreeDataMatrix({ socket, messages = [] }) {
  const containerRef = useRef(null);
  
  // Database & Quota States
  const [quotaTier, setQuotaTier] = useState("OPTIMAL");
  const [dbAction, setDbAction] = useState("IDLE"); // IDLE, PURGING, SCANNING, BACKUP, OVERCLOCK, SURGE
  const [dbStats, setDbStats] = useState({
    percentage: 84,
    tokensUsed: "842,150",
    tokenLimit: "1,000,000",
    rateLimit: "4,500 / min",
    primaryHex: 0xfbbf24,   // Stark Amber / Gold (Image 2 core & coils)
    secondaryHex: 0x06b6d4, // Holographic Cyan / Mint (Image 1 glass rings)
    statusText: "OPTIMAL [TIER-1 ARCHIVE ONLINE]",
    statusColor: "text-amber-400 border-amber-400/50 bg-amber-950/30",
    cacheHit: "98.4%",
    iops: "14,250 / sec",
    shards: "64 / 64 ACTIVE",
    vectorDim: "1536-D EMBEDDINGS"
  });

  const dbRef = useRef({ ...dbStats, action: "IDLE" });
  const [labels, setLabels] = useState([]);

  // 1. LIVE API QUOTA & TOKEN CALCULATION FROM WEBSOCKET & CONVERSATION
  useEffect(() => {
    // Base F.R.I.D.A.Y. system prompt, vector index, and memory bank tokens
    let baseTokens = 450000;
    
    // Add real-time tokens from live conversation messages (~1 token per 4 characters)
    let messageTokens = 0;
    if (messages && messages.length > 0) {
      messages.forEach((msg) => {
        if (msg.text) messageTokens += Math.round(msg.text.length / 4);
      });
    }

    // Simulated live background query ticks
    const totalTokens = Math.min(999999, baseTokens + messageTokens * 15 + Math.floor(Date.now() / 10000) % 5000);
    const pct = Math.min(99, Math.max(10, Math.round((totalTokens / 1000000) * 100)));

    // Auto trigger a brief Quantum Surge when new messages arrive!
    if (messages && messages.length > 0) {
      setDbAction("SURGE");
      dbRef.current.action = "SURGE";
      const timer = setTimeout(() => {
        setDbAction("IDLE");
        dbRef.current.action = "IDLE";
      }, 2000);
      return () => clearTimeout(timer);
    }

    setDbStats((prev) => {
      const updated = {
        ...prev,
        percentage: pct,
        tokensUsed: totalTokens.toLocaleString(),
      };
      dbRef.current = { ...updated, action: dbRef.current.action };
      return updated;
    });
  }, [messages]);

  // 2. LIVE FLUCTUATING TELEMETRY TICKER (Makes IOPS & Cache feel alive!)
  useEffect(() => {
    const interval = setInterval(() => {
      setDbStats((prev) => {
        // Fluctuate IOPS slightly between 14,100 and 14,950
        const randomIops = Math.floor(14100 + Math.random() * 850);
        // Fluctuate Cache hit ratio between 98.1% and 99.2%
        const randomCache = (98.1 + Math.random() * 1.1).toFixed(1);
        
        const updated = {
          ...prev,
          iops: `${randomIops.toLocaleString()} / sec`,
          cacheHit: `${randomCache}%`,
        };
        dbRef.current = { ...updated, action: dbRef.current.action };
        return updated;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  // Handle Quota Tier Change (Manual Override)
  const handleSetTier = (tier) => {
    soundFX.playClick();
    setQuotaTier(tier);
    if (tier === "OPTIMAL") {
      const d = {
        percentage: 84,
        tokensUsed: "842,150",
        tokenLimit: "1,000,000",
        rateLimit: "4,500 / min",
        primaryHex: 0xfbbf24,   // Celestial Gold
        secondaryHex: 0x06b6d4, // Cosmic Cyan
        statusText: "OPTIMAL [TIER-1 ARCHIVE ONLINE]",
        statusColor: "text-amber-400 border-amber-400/50 bg-amber-950/30",
        cacheHit: "98.4%",
        iops: "14,250 / sec",
        shards: "64 / 64 ACTIVE",
        vectorDim: "1536-D EMBEDDINGS"
      };
      setDbStats(d);
      dbRef.current = { ...d, action: dbRef.current.action };
    } else if (tier === "HEAVY") {
      const d = {
        percentage: 48,
        tokensUsed: "481,920",
        tokenLimit: "1,000,000",
        rateLimit: "8,200 / min",
        primaryHex: 0xf97316,   // Solar Flare Amber
        secondaryHex: 0xa855f7, // Deep Nebula Purple
        statusText: "HEAVY LOAD [HIGH IOPS THROTTLING]",
        statusColor: "text-orange-400 border-orange-400/50 bg-orange-950/30",
        cacheHit: "89.1%",
        iops: "28,400 / sec",
        shards: "62 / 64 ACTIVE",
        vectorDim: "1536-D EMBEDDINGS"
      };
      setDbStats(d);
      dbRef.current = { ...d, action: dbRef.current.action };
    } else if (tier === "CRITICAL") {
      const d = {
        percentage: 14,
        tokensUsed: "964,800",
        tokenLimit: "1,000,000",
        rateLimit: "11,800 / min",
        primaryHex: 0xef4444,   // Supernova Crimson
        secondaryHex: 0xec4899, // Neon Magenta
        statusText: "CRITICAL [SHARD FRAGMENTATION DETECTED]",
        statusColor: "text-red-400 border-red-400/50 bg-red-950/30 animate-pulse",
        cacheHit: "64.2%",
        iops: "41,900 / sec",
        shards: "58 / 64 WARNING",
        vectorDim: "1536-D EMBEDDINGS"
      };
      setDbStats(d);
      dbRef.current = { ...d, action: dbRef.current.action };
    } else if (tier === "OVERCLOCK") {
      const d = {
        percentage: 99,
        tokensUsed: "998,400",
        tokenLimit: "1,000,000 (TURBO)",
        rateLimit: "25,000 / min",
        primaryHex: 0x10b981,   // Quantum Emerald
        secondaryHex: 0x38bdf8, // Electric Blue
        statusText: "OVERCLOCK [QUANTUM VECTOR TURBO BOOST]",
        statusColor: "text-emerald-400 border-emerald-400/50 bg-emerald-950/30",
        cacheHit: "99.9%",
        iops: "65,000 / sec",
        shards: "64 / 64 HYPER",
        vectorDim: "3072-D TURBO"
      };
      setDbStats(d);
      dbRef.current = { ...d, action: dbRef.current.action };
    }
  };

  // Handle Interactive Database Action Buttons
  const handleDbAction = (act) => {
    soundFX.playClick();
    setDbAction(act);
    dbRef.current.action = act;

    // Auto reset to IDLE after 4 seconds of cool animation
    setTimeout(() => {
      setDbAction("IDLE");
      dbRef.current.action = "IDLE";
    }, 4000);
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene setup
    const scene = new THREE.Scene();

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 5, 18);
    camera.lookAt(0, 0, 0);

    // 3. Renderer setup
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

    // Master Group
    const masterGroup = new THREE.Group();
    masterGroup.rotation.x = 0.25; // Slight tilt to see deep structure
    scene.add(masterGroup);

    // =========================================================================
    // DYNAMIC MATERIALS (Thick Glass Holograms + Amber Coils + Golden Core)
    // =========================================================================
    const primarySolidMat = new THREE.MeshBasicMaterial({
      color: dbRef.current.primaryHex,
      transparent: true,
      opacity: 0.85,
    });

    const primaryWireMat = new THREE.MeshBasicMaterial({
      color: dbRef.current.primaryHex,
      wireframe: true,
      transparent: true,
      opacity: 0.9,
    });

    // Glass-like translucent holographic material (Image 1 cyan rings)
    const glassHoloMat = new THREE.MeshBasicMaterial({
      color: dbRef.current.secondaryHex,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });

    const secondaryWireMat = new THREE.MeshBasicMaterial({
      color: dbRef.current.secondaryHex,
      wireframe: true,
      transparent: true,
      opacity: 0.75,
    });

    const coreGlowMat = new THREE.MeshBasicMaterial({
      color: dbRef.current.primaryHex,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });

    const radarGridMat = new THREE.MeshBasicMaterial({
      color: dbRef.current.primaryHex,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
    });

    // =========================================================================
    // PART 1: THE RADIAL RADAR DOME BASE (IMAGE 2 BOTTOM HALF)
    // =========================================================================
    const radarBaseGroup = new THREE.Group();
    radarBaseGroup.position.y = -3.8;
    masterGroup.add(radarBaseGroup);

    // Inverted Dome Grid
    const domeGeo = new THREE.SphereGeometry(4.8, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const domeMesh = new THREE.Mesh(domeGeo, radarGridMat);
    domeMesh.rotation.x = Math.PI; // Face upward like a dish
    radarBaseGroup.add(domeMesh);

    // Concentric Radar Rings inside dome
    const rRing1Geo = new THREE.TorusGeometry(3.6, 0.05, 16, 80);
    const rRing1 = new THREE.Mesh(rRing1Geo, primaryWireMat);
    rRing1.rotation.x = Math.PI / 2;
    rRing1.position.y = 0.5;
    radarBaseGroup.add(rRing1);

    const rRing2Geo = new THREE.TorusGeometry(2.2, 0.08, 16, 60);
    const rRing2 = new THREE.Mesh(rRing2Geo, secondaryWireMat);
    rRing2.rotation.x = Math.PI / 2;
    rRing2.position.y = 0.8;
    radarBaseGroup.add(rRing2);

    // Energy rays shooting UP from radar base to center core
    const rayGeo = new THREE.CylinderGeometry(0.05, 0.05, 3.8, 8);
    const rayGroup = new THREE.Group();
    radarBaseGroup.add(rayGroup);
    for (let r = 0; r < 8; r++) {
      const a = (r / 8) * Math.PI * 2;
      const ray = new THREE.Mesh(rayGeo, glassHoloMat);
      ray.position.set(Math.cos(a) * 2.0, 1.9, Math.sin(a) * 2.0);
      ray.rotation.z = -Math.cos(a) * 0.4;
      ray.rotation.x = Math.sin(a) * 0.4;
      rayGroup.add(ray);
    }

    // =========================================================================
    // PART 2: TWIN MIRRORED MAGNETIC CONFINEMENT COILS (IMAGE 2 TOP HALF)
    // =========================================================================
    const leftCoilGroup = new THREE.Group();
    leftCoilGroup.position.set(-3.6, 0, 0);
    leftCoilGroup.rotation.y = Math.PI / 2;
    masterGroup.add(leftCoilGroup);

    const rightCoilGroup = new THREE.Group();
    rightCoilGroup.position.set(3.6, 0, 0);
    rightCoilGroup.rotation.y = -Math.PI / 2;
    masterGroup.add(rightCoilGroup);

    // Helper to build a magnetic coil hemisphere
    const buildMagneticCoil = (parentGroup) => {
      // Outer shielding ring
      const shieldGeo = new THREE.TorusGeometry(2.6, 0.22, 16, 60);
      const shield = new THREE.Mesh(shieldGeo, primaryWireMat);
      parentGroup.add(shield);

      // 12 Hexagonal magnetic plates arranged radially
      const hexGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.3, 6);
      const hexGroup = new THREE.Group();
      parentGroup.add(hexGroup);

      for (let h = 0; h < 12; h++) {
        const theta = (h / 12) * Math.PI * 2;
        const hex = new THREE.Mesh(hexGeo, h % 2 === 0 ? primarySolidMat : secondaryWireMat);
        hex.position.set(Math.cos(theta) * 2.0, Math.sin(theta) * 2.0, -0.3);
        hex.rotation.z = theta;
        hexGroup.add(hex);
      }

      // Inner glowing containment loop
      const innerLoopGeo = new THREE.TorusGeometry(1.4, 0.12, 16, 50);
      const innerLoop = new THREE.Mesh(innerLoopGeo, glassHoloMat);
      parentGroup.add(innerLoop);
    };

    buildMagneticCoil(leftCoilGroup);
    buildMagneticCoil(rightCoilGroup);

    // =========================================================================
    // PART 3: EXPLODED HOLOGRAPHIC ACCELERATOR CYLINDER (IMAGE 1)
    // =========================================================================
    // This cylinder sits between the two coils along the X-axis!
    const cylinderGroup = new THREE.Group();
    masterGroup.add(cylinderGroup);

    // 1. Thick Translucent Glass Containment Rings (Cyan rings in Image 1)
    const glassRing1Geo = new THREE.CylinderGeometry(2.1, 2.1, 0.5, 32, 1, true);
    const glassRing1 = new THREE.Mesh(glassRing1Geo, glassHoloMat);
    glassRing1.rotation.z = Math.PI / 2;
    glassRing1.position.x = -1.5;
    cylinderGroup.add(glassRing1);

    const glassRing2Geo = new THREE.CylinderGeometry(1.9, 1.9, 0.6, 32, 1, true);
    const glassRing2 = new THREE.Mesh(glassRing2Geo, glassHoloMat);
    glassRing2.rotation.z = Math.PI / 2;
    glassRing2.position.x = 1.5;
    cylinderGroup.add(glassRing2);

    // 2. 12 Segmented Power Converter Shards orbiting the center
    const shardGeo = new THREE.BoxGeometry(0.8, 0.4, 0.5);
    const shardGroup = new THREE.Group();
    cylinderGroup.add(shardGroup);

    const shards = [];
    for (let s = 0; s < 12; s++) {
      const angle = (s / 12) * Math.PI * 2;
      const shard = new THREE.Mesh(shardGeo, s % 2 === 0 ? glassHoloMat : secondaryWireMat);
      shard.position.set(0, Math.cos(angle) * 1.8, Math.sin(angle) * 1.8);
      shardGroup.add(shard);
      shards.push({ mesh: shard, origR: 1.8, idx: s });
    }

    // 3. HUD Reticle Disks on front and back
    const reticleGeo = new THREE.TorusGeometry(2.8, 0.05, 16, 80);
    const reticle1 = new THREE.Mesh(reticleGeo, secondaryWireMat);
    reticle1.rotation.y = Math.PI / 2;
    reticle1.position.x = -2.8;
    cylinderGroup.add(reticle1);

    const reticle2 = new THREE.Mesh(reticleGeo, primaryWireMat);
    reticle2.rotation.y = Math.PI / 2;
    reticle2.position.x = 2.8;
    cylinderGroup.add(reticle2);

    // =========================================================================
    // PART 4: THE GOLDEN QUANTUM CORE & AXIAL POWER BEAMS (HEART OF BOTH)
    // =========================================================================
    // Glowing Golden Heart Sphere
    const coreSphereGeo = new THREE.SphereGeometry(0.85, 32, 32);
    const coreSphere = new THREE.Mesh(coreSphereGeo, coreGlowMat);
    masterGroup.add(coreSphere);

    // Spinning Dodecahedron Lens around core
    const lensGeo = new THREE.DodecahedronGeometry(1.2, 0);
    const lensMesh = new THREE.Mesh(lensGeo, primaryWireMat);
    masterGroup.add(lensMesh);

    // Axial Laser Beams shooting out left and right through the cylinder
    const axialBeamGeo = new THREE.CylinderGeometry(0.2, 0.2, 8.0, 32, 1, true);
    const axialBeam = new THREE.Mesh(axialBeamGeo, coreGlowMat);
    axialBeam.rotation.z = Math.PI / 2;
    masterGroup.add(axialBeam);

    // =========================================================================
    // PART 5: 500 INWARD FLOWING DATA STREAM PARTICLES
    // =========================================================================
    const pCount = 500;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    const pRadii = new Float32Array(pCount);
    const pAngles = new Float32Array(pCount);
    const pSpeeds = new Float32Array(pCount);

    for (let i = 0; i < pCount; i++) {
      pAngles[i] = Math.random() * Math.PI * 2;
      pRadii[i] = 0.5 + Math.random() * 4.5;
      pSpeeds[i] = 0.03 + Math.random() * 0.05;
      pPos[i * 3] = (Math.random() - 0.5) * 6.0; // X axis spread
      pPos[i * 3 + 1] = pRadii[i] * Math.cos(pAngles[i]);
      pPos[i * 3 + 2] = pRadii[i] * Math.sin(pAngles[i]);
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: dbRef.current.secondaryHex,
      size: 0.08,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
    });
    const dataStream = new THREE.Points(pGeo, pMat);
    masterGroup.add(dataStream);

    // Interactive Drag Rotation
    let isDragging = false;
    let prevPos = { x: 0, y: 0 };
    let vel = { x: 0.0, y: 0.005 };

    const handleMouseDown = (e) => {
      isDragging = true;
      prevPos = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevPos.x;
      const dy = e.clientY - prevPos.y;
      vel.y = dx * 0.006;
      vel.x = dy * 0.006;
      masterGroup.rotation.y += vel.y;
      masterGroup.rotation.x += vel.x;
      prevPos = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => {
      isDragging = false;
    };

    container.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    // Resize Observer
    const resizeObserver = new ResizeObserver(() => {
      if (!container || container.clientWidth === 0) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    });
    resizeObserver.observe(container);

    // 3D Tag locations for floating labels
    const tagTargets = [
      { id: "core", label: "Core: Quantum Vault", pos: new THREE.Vector3(0, 1.2, 0) },
      { id: "leftCoil", label: "Coil: West Magnetic Shield", pos: new THREE.Vector3(-3.6, 1.8, 0) },
      { id: "rightCoil", label: "Coil: East Magnetic Shield", pos: new THREE.Vector3(3.6, 1.8, 0) },
      { id: "radar", label: "Dome: Vector Embedding Radar", pos: new THREE.Vector3(0, -3.8, 2.0) },
      { id: "shards", label: "Array: Memory Shard Matrix", pos: new THREE.Vector3(0, 2.2, 1.8) }
    ];

    // Animation Loop
    let animationId;
    const startTime = performance.now();

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const elapsedTime = (performance.now() - startTime) * 0.001;

      // Smoothly lerp materials toward active Database state colors
      const targetPrimary = new THREE.Color(dbRef.current.primaryHex);
      const targetSecondary = new THREE.Color(dbRef.current.secondaryHex);

      primarySolidMat.color.lerp(targetPrimary, 0.06);
      primaryWireMat.color.lerp(targetPrimary, 0.06);
      glassHoloMat.color.lerp(targetSecondary, 0.06);
      secondaryWireMat.color.lerp(targetSecondary, 0.06);
      coreGlowMat.color.lerp(targetPrimary, 0.06);
      radarGridMat.color.lerp(targetPrimary, 0.06);
      pMat.color.lerp(targetSecondary, 0.06);

      // Speed modifier based on Database Action
      let speed = 1.0;
      const act = dbRef.current.action;
      if (act === "PURGING") speed = 3.5;
      if (act === "SCANNING") speed = 2.5;
      if (act === "BACKUP") speed = 2.0;
      if (act === "SURGE") speed = 3.0;
      if (act === "OVERCLOCK" || dbRef.current.percentage > 90) speed = 3.0;

      if (!isDragging) {
        masterGroup.rotation.y += 0.004 * speed;
        vel.x *= 0.95;
        masterGroup.rotation.x += vel.x;
      }

      // 1. Radar Dome Base animations
      radarBaseGroup.rotation.y = elapsedTime * 0.3 * speed;
      rRing1.rotation.z = -elapsedTime * 0.5 * speed;
      rRing2.rotation.z = elapsedTime * 0.7 * speed;
      rayGroup.rotation.y = -elapsedTime * 0.8 * speed;

      // 2. Twin Magnetic Coils counter-spin
      leftCoilGroup.rotation.x = elapsedTime * 0.4 * speed;
      rightCoilGroup.rotation.x = -elapsedTime * 0.4 * speed;

      // 3. Exploded Cylinder & Shards animation
      cylinderGroup.rotation.x = elapsedTime * 0.5 * speed;
      reticle1.rotation.z = -elapsedTime * 0.6 * speed;
      reticle2.rotation.z = elapsedTime * 0.6 * speed;

      // If PURGING cache, shards contract tightly into core!
      for (let s = 0; s < shards.length; s++) {
        const item = shards[s];
        let targetR = item.origR;
        if (act === "PURGING") targetR = 0.6 + Math.sin(elapsedTime * 10 + item.idx) * 0.2;
        if (act === "SCANNING") targetR = 2.5 + Math.cos(elapsedTime * 5 + item.idx) * 0.4;

        const angle = (item.idx / 12) * Math.PI * 2;
        item.mesh.position.y = THREE.MathUtils.lerp(item.mesh.position.y, Math.cos(angle) * targetR, 0.1);
        item.mesh.position.z = THREE.MathUtils.lerp(item.mesh.position.z, Math.sin(angle) * targetR, 0.1);
        item.mesh.rotation.x += 0.02 * speed;
      }

      // 4. Core Sphere & Lens breathing
      const pulse = 1.0 + Math.sin(elapsedTime * 4 * speed) * 0.2;
      coreSphere.scale.set(pulse, pulse, pulse);
      lensMesh.rotation.y = elapsedTime * 0.9 * speed;
      lensMesh.rotation.x = -elapsedTime * 0.7 * speed;

      // 5. Data Stream Particles flowing toward center along X axis
      const positions = pGeo.attributes.position.array;
      for (let i = 0; i < pCount; i++) {
        positions[i * 3] -= pSpeeds[i] * speed * 3.0; // Move along X
        pAngles[i] += 0.03 * speed;

        if (positions[i * 3] < -3.5) {
          positions[i * 3] = 3.5;
          pRadii[i] = 0.5 + Math.random() * 4.0;
        }

        positions[i * 3 + 1] = pRadii[i] * Math.cos(pAngles[i]);
        positions[i * 3 + 2] = pRadii[i] * Math.sin(pAngles[i]);
      }
      pGeo.attributes.position.needsUpdate = true;

      // 6. Project 3D Tag coordinates to screen space for floating labels
      if (container && camera) {
        const width = container.clientWidth;
        const height = container.clientHeight;
        const projected = [];

        tagTargets.forEach((tag) => {
          const worldPos = tag.pos.clone();
          masterGroup.localToWorld(worldPos);
          worldPos.project(camera);

          const x = (worldPos.x * 0.5 + 0.5) * width;
          const y = (-(worldPos.y * 0.5) + 0.5) * height;

          if (worldPos.z < 1.0) {
            projected.push({
              id: tag.id,
              label: tag.label,
              x: x,
              y: y,
              color: dbRef.current.secondaryHex
            });
          }
        });
        setLabels(projected);
      }

      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      container.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      if (container && renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      domeGeo.dispose();
      rRing1Geo.dispose();
      rRing2Geo.dispose();
      rayGeo.dispose();
      glassRing1Geo.dispose();
      glassRing2Geo.dispose();
      shardGeo.dispose();
      reticleGeo.dispose();
      coreSphereGeo.dispose();
      lensGeo.dispose();
      axialBeamGeo.dispose();
      pGeo.dispose();
      primarySolidMat.dispose();
      primaryWireMat.dispose();
      glassHoloMat.dispose();
      secondaryWireMat.dispose();
      coreGlowMat.dispose();
      radarGridMat.dispose();
      pMat.dispose();
    };
  }, []);

  return (
    <div className="w-full h-full flex flex-col items-center justify-between p-6 relative select-none min-h-[620px] gap-4">
      
      {/* Top Database Telemetry & Action Bar */}
      <div className="w-full flex flex-col md:flex-row items-center justify-between gap-4 border-b border-cyan-500/30 pb-4 z-10 bg-black/60 px-6 py-3 rounded-xl backdrop-blur-md shadow-lg">
        
        {/* Left Info */}
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-xl border flex items-center justify-center font-black text-xl shadow-[0_0_15px_rgba(251,191,36,0.3)] ${dbStats.statusColor}`}>
            💾
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-black tracking-[0.2em] text-white">
                QUANTUM DATA VAULT & API REACTOR
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded font-extrabold border ${dbStats.statusColor}`}>
                {dbStats.statusText}
              </span>
            </div>
            <div className="flex items-center gap-6 mt-1 text-xs font-mono">
              <span className="text-cyan-400">
                TOKENS: <span className="text-white font-bold">{dbStats.tokensUsed}</span> / {dbStats.tokenLimit}
              </span>
              <span className="text-amber-400">
                SHARDS: <span className="text-white font-bold">{dbStats.shards}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right Quota Tier Buttons */}
        <div className="flex items-center gap-2 text-[10px] font-mono font-bold">
          {[
            { id: "OPTIMAL", label: "⚡ OPTIMAL (84%)", color: "hover:border-amber-400 text-amber-400" },
            { id: "HEAVY", label: "🔥 HEAVY (48%)", color: "hover:border-orange-400 text-orange-400" },
            { id: "CRITICAL", label: "🚨 CRITICAL (14%)", color: "hover:border-red-500 text-red-500" },
            { id: "OVERCLOCK", label: "🌟 OVERCLOCK (99%)", color: "hover:border-emerald-400 text-emerald-400" },
          ].map((btn) => (
            <button
              key={btn.id}
              onClick={() => handleSetTier(btn.id)}
              className={`px-3 py-1.5 rounded-lg border transition-all cursor-pointer bg-black/60 shadow-md active:scale-95 ${
                quotaTier === btn.id
                  ? "border-white bg-white/10 text-white shadow-[0_0_12px_rgba(255,255,255,0.4)] scale-105"
                  : `border-cyan-500/30 ${btn.color} hover:bg-cyan-950/40`
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

      </div>

      {/* Middle Workspace: Left Database Index Stats + Center 3D Merged Reactor + Right IOPS Telemetry */}
      <div className="w-full flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 relative my-2 min-h-[440px]">
        
        {/* Left Side: Vector Database Shard Telemetry */}
        <div className="hidden lg:flex lg:col-span-3 flex-col gap-3 font-mono text-[11px] text-cyan-400/90 z-10 bg-black/50 p-4 rounded-xl border border-cyan-500/20 backdrop-blur-md justify-between">
          <div>
            <span className="text-white font-black border-b border-cyan-500/30 pb-2 block tracking-widest uppercase text-xs">
              📊 VECTOR DB METRICS
            </span>
            <div className="space-y-3 mt-3">
              <div className="flex justify-between p-2 bg-black/40 rounded border border-cyan-500/10">
                <span className="text-cyan-400">EMBEDDINGS:</span>
                <span className="text-white font-bold">{dbStats.vectorDim}</span>
              </div>
              <div className="flex justify-between p-2 bg-black/40 rounded border border-cyan-500/10">
                <span className="text-cyan-400">CACHE HIT RATIO:</span>
                <span className="text-emerald-400 font-bold">{dbStats.cacheHit}</span>
              </div>
              <div className="flex justify-between p-2 bg-black/40 rounded border border-cyan-500/10">
                <span className="text-cyan-400">READ/WRITE IOPS:</span>
                <span className="text-white font-bold">{dbStats.iops}</span>
              </div>
              <div className="flex justify-between p-2 bg-black/40 rounded border border-cyan-500/10">
                <span className="text-cyan-400">SHARD HEALTH:</span>
                <span className="text-amber-400 font-bold">100% BALANCED</span>
              </div>
            </div>
          </div>

          {/* Interactive Database Action Buttons (Functional to Database tab!) */}
          <div className="space-y-1.5 border-t border-cyan-500/20 pt-3">
            <span className="text-[10px] text-cyan-500 font-bold tracking-wider block mb-1">
              ⚡ ACTIVE DATABASE COMMANDS:
            </span>
            {[
              { id: "PURGING", label: "⚡ PURGE CACHE & DEFRAG", color: "border-amber-500/40 text-amber-400 hover:bg-amber-950/40" },
              { id: "SCANNING", label: "🔍 SCAN VECTOR EMBEDDINGS", color: "border-cyan-500/40 text-cyan-300 hover:bg-cyan-950/40" },
              { id: "BACKUP", label: "📥 BACKUP ARCHIVE SNAPSHOT", color: "border-purple-500/40 text-purple-300 hover:bg-purple-950/40" },
            ].map((cmd) => (
              <button
                key={cmd.id}
                onClick={() => handleDbAction(cmd.id)}
                className={`w-full text-left px-3 py-2 rounded-lg border text-[10px] font-bold font-mono transition-all cursor-pointer shadow-md active:scale-95 flex items-center justify-between ${
                  dbAction === cmd.id
                    ? "bg-white/20 border-white text-white shadow-[0_0_12px_rgba(255,255,255,0.5)] animate-pulse"
                    : `bg-black/60 ${cmd.color}`
                }`}
              >
                <span>{cmd.label}</span>
                {dbAction === cmd.id && <span className="text-xs">⚡ ACTIVE</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Center 3D Merged Arc Reactor Canvas */}
        <div className="lg:col-span-6 h-full min-h-[420px] relative rounded-xl overflow-hidden border border-cyan-500/20 bg-black/30 backdrop-blur-sm">
          <div
            ref={containerRef}
            className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing overflow-hidden"
          />

          {/* Floating 2D Screen-Projected HUD Tags (Like Image 1 & 2 labels!) */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {labels.map((item) => (
              <div
                key={item.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-75 flex items-center gap-1.5 px-2 py-0.5 rounded bg-black/80 border text-[9px] font-mono font-bold shadow-[0_0_10px_rgba(0,0,0,0.8)] whitespace-nowrap"
                style={{
                  left: `${item.x}px`,
                  top: `${item.y}px`,
                  borderColor: `#${item.color.toString(16).padStart(6, '0')}`,
                  color: `#${item.color.toString(16).padStart(6, '0')}`,
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full animate-ping" style={{ backgroundColor: `#${item.color.toString(16).padStart(6, '0')}` }} />
                <span>{item.label}</span>
              </div>
            ))}
          </div>

          {/* Action Status Overlay Banner */}
          {dbAction !== "IDLE" && (
            <div className="absolute top-4 left-1/2 transform -translate-x-1/2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400 text-amber-300 font-mono text-xs font-black tracking-widest uppercase animate-bounce shadow-[0_0_15px_rgba(245,158,11,0.5)]">
              ⚡ EXECUTING: {dbAction} IN PROGRESS...
            </div>
          )}

          {/* Bottom Canvas Hint */}
          <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 px-3 py-1 rounded-full bg-black/70 border border-cyan-500/30 text-[9px] font-mono text-cyan-400 tracking-widest uppercase">
            ⚡ Click & drag to orbit Quantum Data Vault &bull; Try active database commands on left
          </div>
        </div>

        {/* Right Side: Live Query Streams & Quantum Encryption */}
        <div className="hidden lg:flex lg:col-span-3 flex-col gap-3 font-mono text-[10px] text-amber-400/90 z-10 bg-black/50 p-4 rounded-xl border border-amber-500/20 backdrop-blur-md justify-between select-none">
          <div>
            <span className="text-white font-black border-b border-amber-500/30 pb-2 block tracking-widest uppercase text-xs">
              🌌 LIVE DATA STREAM
            </span>
            <div className="space-y-1 opacity-90 tracking-tighter mt-3 overflow-hidden font-mono text-[9px]">
              <div>0x7F8C &bull; SHARD_01: SYNCED [0.4ms]</div>
              <div>0x4A1B &bull; ALLOC_QUOTA: {dbStats.percentage}%</div>
              <div>0x9D2E &bull; VECTOR_EMBED: {dbStats.vectorDim}</div>
              <div>0x3B5A &bull; KERNEL_MEM: 0x00FF882A</div>
              <div>0x8E1C &bull; FLUX_CAPACITOR: ENABLED</div>
              <div>0x5C4D &bull; NEURAL_WEIGHTS: UPDATED</div>
              <div>0x2F9A &bull; AUDIO_BUFFER: 44,100 HZ</div>
              <div>0x6B8E &bull; ENCRYPTION: AES-256-GCM</div>
              <div>0x1A3F &bull; TELEMETRY_STREAM: LIVE</div>
              <div>0x9C7B &bull; MATRIX_INDEX: OPTIMAL</div>
              <div>0x4F12 &bull; QUERY_PLAN: INDEX_SCAN</div>
              <div>0x8B3D &bull; CACHE_STATUS: WARM</div>
            </div>
          </div>

          <div className="p-3 bg-amber-950/30 rounded-xl border border-amber-500/30 text-center space-y-1">
            <span className="text-[9px] text-amber-400 uppercase tracking-widest block font-bold">
              ⚡ ARCHIVE INTEGRITY
            </span>
            <span className="text-base font-black text-white tracking-widest block drop-shadow-[0_0_10px_rgba(251,191,36,0.8)]">
              100% ENCRYPTED
            </span>
          </div>
        </div>

      </div>

      {/* Bottom Quota Progress Bar */}
      <div className="w-full flex flex-col gap-2 z-10 bg-black/50 p-4 rounded-xl border border-cyan-500/20 backdrop-blur-md">
        <div className="flex justify-between items-center text-xs font-mono font-bold">
          <span className="text-cyan-400">API QUOTA CAPACITY & VECTOR STORAGE UTILIZATION</span>
          <span className="text-white">{dbStats.percentage}% CAPACITY</span>
        </div>
        
        {/* Dynamic Quota Bar */}
        <div className="w-full h-3 bg-cyan-950/80 rounded-full border border-cyan-500/30 overflow-hidden p-0.5">
          <div
            className="h-full rounded-full transition-all duration-700 shadow-[0_0_12px_currentColor]"
            style={{
              width: `${dbStats.percentage}%`,
              backgroundColor: `#${dbStats.primaryHex.toString(16).padStart(6, '0')}`
            }}
          />
        </div>
      </div>

    </div>
  );
}
