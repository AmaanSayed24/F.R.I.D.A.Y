"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import soundFX from "@/utils/SoundEffects";

export default function ThreeDataMatrix() {
  const containerRef = useRef(null);
  const [selectedSector, setSelectedSector] = useState("SECTOR-01 [CORE MEMORY]");
  const [activeNodesCount, setActiveNodesCount] = useState(64);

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
    camera.position.set(0, 5, 16);
    camera.lookAt(0, 0, 0);

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const matrixGroup = new THREE.Group();
    scene.add(matrixGroup);

    // 1. Create a 4x4x4 3D Data Node Cube Matrix (64 nodes total)
    const gridSize = 4;
    const spacing = 1.8;
    const offset = ((gridSize - 1) * spacing) / 2;

    const nodeGeo = new THREE.BoxGeometry(0.5, 0.5, 0.5);
    const wireGeo = new THREE.BoxGeometry(0.55, 0.55, 0.55);

    const nodes = [];
    const sectors = [
      "SECTOR-01 [CORE MEMORY]",
      "SECTOR-02 [NEURAL WEIGHTS]",
      "SECTOR-03 [VOICE ARCHIVE]",
      "SECTOR-04 [TELEMETRY LOGS]",
      "SECTOR-05 [SECURITY VAULT]",
      "SECTOR-06 [SYSTEM KERNEL]"
    ];

    for (let x = 0; x < gridSize; x++) {
      for (let y = 0; y < gridSize; y++) {
        for (let z = 0; z < gridSize; z++) {
          const isCore = (x === 1 || x === 2) && (y === 1 || y === 2) && (z === 1 || z === 2);
          
          const mat = new THREE.MeshBasicMaterial({
            color: isCore ? 0x10b981 : 0x06b6d4,
            transparent: true,
            opacity: isCore ? 0.85 : 0.45,
          });

          const mesh = new THREE.Mesh(nodeGeo, mat);
          mesh.position.set(
            x * spacing - offset,
            y * spacing - offset,
            z * spacing - offset
          );

          // Add glowing wireframe box around node
          const wireMat = new THREE.MeshBasicMaterial({
            color: isCore ? 0x34d399 : 0x22d3ee,
            wireframe: true,
            transparent: true,
            opacity: 0.7,
          });
          const wireMesh = new THREE.Mesh(wireGeo, wireMat);
          mesh.add(wireMesh);

          matrixGroup.add(mesh);
          nodes.push({
            mesh,
            wireMesh,
            baseY: mesh.position.y,
            phase: Math.random() * Math.PI * 2,
            speed: Math.random() * 2 + 1,
            isCore,
          });
        }
      }
    }

    // 2. Outer Containment Cyber Cage
    const cageGeo = new THREE.BoxGeometry(9.5, 9.5, 9.5);
    const cageMat = new THREE.MeshBasicMaterial({
      color: 0x083344,
      wireframe: true,
      transparent: true,
      opacity: 0.25,
    });
    const cage = new THREE.Mesh(cageGeo, cageMat);
    matrixGroup.add(cage);

    // 3. Connecting Laser Strands (Lines between random nodes)
    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.3,
    });
    const lineGeo = new THREE.BufferGeometry();
    const linePoints = [];
    for (let i = 0; i < 20; i++) {
      const n1 = nodes[Math.floor(Math.random() * nodes.length)];
      const n2 = nodes[Math.floor(Math.random() * nodes.length)];
      linePoints.push(n1.mesh.position.clone(), n2.mesh.position.clone());
    }
    lineGeo.setFromPoints(linePoints);
    const lines = new THREE.LineSegments(lineGeo, lineMaterial);
    matrixGroup.add(lines);

    // Interactive Drag & Sector Switch
    let isDragging = false;
    let prevPos = { x: 0, y: 0 };
    let vel = { x: 0, y: 0.005 };

    const handleMouseDown = (e) => {
      isDragging = true;
      prevPos = { x: e.clientX, y: e.clientY };
      soundFX.playClick();
      // Randomly change sector on click to simulate inspecting different memory banks
      const randSector = sectors[Math.floor(Math.random() * sectors.length)];
      setSelectedSector(randSector);
      setActiveNodesCount(Math.floor(Math.random() * 20) + 48);
    };

    const handleMouseMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevPos.x;
      const dy = e.clientY - prevPos.y;
      vel.y = dx * 0.006;
      vel.x = dy * 0.006;
      matrixGroup.rotation.y += vel.y;
      matrixGroup.rotation.x += vel.x;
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

    // Animation Loop
    let animationId;
    let clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      if (!isDragging) {
        matrixGroup.rotation.y += 0.005;
        vel.x *= 0.95;
        matrixGroup.rotation.x += vel.x;
      }

      cage.rotation.y = -elapsedTime * 0.1;
      cage.rotation.z = elapsedTime * 0.05;

      // Animate individual node breathing and floating
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.mesh.position.y = n.baseY + Math.sin(elapsedTime * n.speed + n.phase) * 0.15;
        const scale = 1.0 + Math.sin(elapsedTime * 3 + n.phase) * 0.2;
        n.mesh.scale.set(scale, scale, scale);

        // Pulse core nodes brighter
        if (n.isCore) {
          n.mesh.material.opacity = 0.6 + Math.sin(elapsedTime * 5 + n.phase) * 0.3;
        }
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
      nodeGeo.dispose();
      wireGeo.dispose();
      cageGeo.dispose();
      cageMat.dispose();
      lineGeo.dispose();
      lineMaterial.dispose();
    };
  }, []);

  return (
    <div className="w-full h-full flex flex-col items-center justify-between p-4 relative select-none min-h-[450px]">
      {/* Top Sector Info Bar */}
      <div className="w-full flex items-center justify-between border-b border-cyan-500/30 pb-2 font-mono text-xs z-10 bg-black/40 px-4 py-2 rounded backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-white font-bold tracking-widest">{selectedSector}</span>
        </div>
        <div className="text-cyan-400">
          ACTIVE NODES: <span className="text-white font-bold">{activeNodesCount}/64</span>
        </div>
      </div>

      {/* 3D WebGL Canvas */}
      <div
        ref={containerRef}
        className="w-full flex-1 min-h-[340px] cursor-grab active:cursor-grabbing my-2"
      />

      {/* Bottom Help Instructions */}
      <div className="w-full text-center font-mono text-[10px] text-cyan-600 tracking-widest uppercase bg-cyan-950/20 py-1.5 rounded border border-cyan-500/20">
        ⚡ Click and drag to rotate 3D Data Matrix &bull; Click node cluster to switch memory sectors
      </div>
    </div>
  );
}
