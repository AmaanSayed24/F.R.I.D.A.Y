"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import * as THREE from "three";
import soundFX from "@/utils/SoundEffects";

// Default System & Developer Tool connections on your laptop
const SYSTEM_DEV_NODES = [
  { id: "vscode", appKey: "vscode", label: "VS CODE IDE", category: "DEV TOOLS", color: 0x38bdf8, hex: "#38bdf8", size: 0.8, pos: [0, 0, 0], desc: "Visual Studio Code editor kernel and workspace file language server.", exec: "code.exe" },
  { id: "powershell", appKey: "powershell", label: "POWERSHELL", category: "DEV TOOLS", color: 0x06b6d4, hex: "#06b6d4", size: 0.75, pos: [-4.5, 2.5, -2], desc: "Win32 terminal command executor and system automation shell.", exec: "powershell.exe" },
  { id: "taskmgr", appKey: "taskmgr", label: "TASK MANAGER", category: "DEV TOOLS", color: 0x10b981, hex: "#10b981", size: 0.7, pos: [5.0, 1.5, 3], desc: "Windows hardware telemetry, process monitoring, and CPU/RAM allocation.", exec: "taskmgr.exe" },
  { id: "explorer", appKey: "explorer", label: "FILE EXPLORER", category: "DEV TOOLS", color: 0xfbbf24, hex: "#fbbf24", size: 0.7, pos: [6.5, -3.0, -1], desc: "Win32 file system navigator and desktop directory explorer.", exec: "explorer.exe" },
  { id: "backend", appKey: "backend", label: "F.R.I.D.A.Y. API", category: "SERVICES", color: 0xa855f7, hex: "#a855f7", size: 0.85, pos: [-5.5, -2.5, 3], desc: "Python FastAPI / Socket.IO local server running on port 8000.", exec: "http://localhost:8000" },
  { id: "frontend", appKey: "frontend", label: "NEXT.JS HUD", category: "SERVICES", color: 0xec4899, hex: "#ec4899", size: 0.8, pos: [0.5, 6.0, -4], desc: "React / Three.js frontend HUD running on port 3000.", exec: "http://localhost:3000" },
  { id: "github", appKey: "github", label: "GITHUB REPO", category: "SERVICES", color: 0xf97316, hex: "#f97316", size: 0.65, pos: [-3.0, 5.0, 3], desc: "Remote Git repository sync and version control pipeline.", exec: "https://github.com" },
  { id: "openai", appKey: "openai", label: "NEURAL LLM ENGINE", category: "SERVICES", color: 0x10b981, hex: "#10b981", size: 0.75, pos: [3.5, -4.5, 2], desc: "AI speech synthesis, NLP intent parsing, and reasoning weights.", exec: "api.openai.com" }
];

export default function ThreeNeuralNetwork({ registeredApps = {}, onLaunchApp }) {
  const containerRef = useRef(null);
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [nodeLabels, setNodeLabels] = useState([]);

  // Dynamically combine Registered Laptop Apps with System Dev Nodes!
  const activeNodes = useMemo(() => {
    const regKeys = Object.keys(registeredApps);
    const colors = [0x06b6d4, 0x10b981, 0xfbbf24, 0xef4444, 0xa855f7, 0x38bdf8, 0xf97316, 0xec4899];
    const hexes = ["#06b6d4", "#10b981", "#fbbf24", "#ef4444", "#a855f7", "#38bdf8", "#f97316", "#ec4899"];

    const dynamicRegNodes = regKeys.map((key, index) => {
      const angle = (index / Math.max(1, regKeys.length)) * Math.PI * 2;
      const r = 5.2;
      const cIdx = index % colors.length;
      
      return {
        id: `reg_${key}`,
        appKey: key,
        label: `${key.toUpperCase()}`,
        category: "REGISTERED",
        color: colors[cIdx],
        hex: hexes[cIdx],
        size: 0.75,
        pos: [Math.cos(angle) * r, Math.sin(index * 1.5) * 2.8, Math.sin(angle) * r],
        desc: `Registered laptop application executable (${registeredApps[key]}).`,
        exec: registeredApps[key]
      };
    });

    return [...dynamicRegNodes, ...SYSTEM_DEV_NODES];
  }, [registeredApps]);

  const [selectedNode, setSelectedNode] = useState(() => activeNodes[0] || SYSTEM_DEV_NODES[0]);

  // Keep selected node valid when activeNodes changes
  useEffect(() => {
    if (activeNodes && activeNodes.length > 0 && !activeNodes.find(n => n.id === selectedNode?.id)) {
      setSelectedNode(activeNodes[0]);
    }
  }, [activeNodes, selectedNode]);

  const selectedCategoryRef = useRef(selectedCategory);
  const selectedNodeRef = useRef(selectedNode);

  useEffect(() => {
    selectedCategoryRef.current = selectedCategory;
  }, [selectedCategory]);

  useEffect(() => {
    selectedNodeRef.current = selectedNode;
  }, [selectedNode]);

  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const meshesRef = useRef([]);
  const linesRef = useRef([]);

  const handleSelectCategory = (cat) => {
    soundFX.playClick();
    setSelectedCategory(cat);
    selectedCategoryRef.current = cat;
  };

  const handleSelectNode = (node) => {
    soundFX.playClick();
    setSelectedNode(node);
    selectedNodeRef.current = node;
  };

  const handleLaunchCurrentApp = () => {
    if (!selectedNode || !onLaunchApp) return;
    soundFX.playLaunch();
    onLaunchApp(selectedNode.appKey);
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(0, 2, 22);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const networkGroup = new THREE.Group();
    scene.add(networkGroup);

    // 4. Create Major Application Hubs & Halos
    const majorMeshes = [];
    activeNodes.forEach((node) => {
      const geo = new THREE.SphereGeometry(node.size, 32, 32);
      const mat = new THREE.MeshBasicMaterial({
        color: node.color,
        transparent: true,
        opacity: 0.9,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(node.pos[0], node.pos[1], node.pos[2]);
      networkGroup.add(mesh);

      // Outer wireframe/glow halo
      const haloGeo = new THREE.SphereGeometry(node.size * 1.3, 16, 16);
      const haloMat = new THREE.MeshBasicMaterial({
        color: node.color,
        wireframe: true,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
      });
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      mesh.add(haloMesh);

      majorMeshes.push({ mesh, halo: haloMesh, data: node });
    });

    // 5. Create 160 Peripheral Memory/Synapse Nodes
    const peripheralCount = 160;
    const peripheralNodes = [];
    const colors = [0x06b6d4, 0x10b981, 0xfbbf24, 0xa855f7, 0x38bdf8, 0xffffff];

    for (let i = 0; i < peripheralCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 2.5 + Math.random() * 11.0; // Cluster spread

      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);

      const size = 0.12 + Math.random() * 0.22;
      const color = colors[Math.floor(Math.random() * colors.length)];

      const geo = new THREE.SphereGeometry(size, 12, 12);
      const mat = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.65,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      networkGroup.add(mesh);

      peripheralNodes.push({ mesh, pos: new THREE.Vector3(x, y, z), color, origOpacity: 0.65 });
    }

    // 6. Build Synaptic Interconnections (Lines)
    const linePositions = [];
    const lineColors = [];
    const lineCount = 380;

    // Connect peripheral nodes to closest major application nodes and neighbors
    for (let j = 0; j < peripheralNodes.length; j++) {
      const pNode = peripheralNodes[j];
      
      // Connect to a random major application node
      const targetMajor = activeNodes[Math.floor(Math.random() * activeNodes.length)];
      linePositions.push(pNode.pos.x, pNode.pos.y, pNode.pos.z);
      linePositions.push(targetMajor.pos[0], targetMajor.pos[1], targetMajor.pos[2]);

      const col = new THREE.Color(pNode.color);
      lineColors.push(col.r, col.g, col.b, col.r * 0.5, col.g * 0.5, col.b * 0.5);

      // Connect to nearest neighbor
      if (j > 0 && Math.random() > 0.3) {
        const prevNode = peripheralNodes[j - 1];
        linePositions.push(pNode.pos.x, pNode.pos.y, pNode.pos.z);
        linePositions.push(prevNode.pos.x, prevNode.pos.y, prevNode.pos.z);
        lineColors.push(col.r, col.g, col.b, col.r, col.g, col.b);
      }
    }

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));
    lineGeo.setAttribute("color", new THREE.Float32BufferAttribute(lineColors, 3));

    const lineMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
    });
    const synapticWeb = new THREE.LineSegments(lineGeo, lineMat);
    networkGroup.add(synapticWeb);

    meshesRef.current = { majorMeshes, peripheralNodes, synapticWeb };

    // 7. Interactive Mouse Rotation
    let isDragging = false;
    let prevPos = { x: 0, y: 0 };
    let vel = { x: 0.0, y: 0.004 };
    const handleMouseDown = (e) => { isDragging = true; prevPos = { x: e.clientX, y: e.clientY }; };
    const handleMouseMove = (e) => { if (!isDragging) return; const dx = e.clientX - prevPos.x; const dy = e.clientY - prevPos.y; networkGroup.rotation.y += dx * 0.005; networkGroup.rotation.x += dy * 0.005; prevPos = { x: e.clientX, y: e.clientY }; };
    const handleMouseUp = () => { isDragging = false; };
    container.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container || container.clientWidth === 0) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    });
    resizeObserver.observe(container);

    // 9. Animation Loop
    let animationId;
    let clock = new THREE.Clock();
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();
      if (!isDragging) { networkGroup.rotation.y += 0.003; }
      const currentCat = selectedCategoryRef.current;
      const currentNode = selectedNodeRef.current;
      
      majorMeshes.forEach((item, idx) => {
        const isSelectedCat = currentCat === "ALL" || item.data.category === currentCat;
        const isSelectedNode = currentNode && currentNode.id === item.data.id;
        const pulse = 1.0 + Math.sin(elapsedTime * 3 + idx) * 0.18;
        item.halo.scale.set(pulse, pulse, pulse);
        item.halo.rotation.y = elapsedTime * 0.5;
        item.halo.rotation.z = -elapsedTime * 0.3;
        item.mesh.material.opacity = THREE.MathUtils.lerp(item.mesh.material.opacity, isSelectedCat ? 0.95 : 0.15, 0.1);
        item.halo.material.opacity = THREE.MathUtils.lerp(item.halo.material.opacity, isSelectedCat ? (isSelectedNode ? 0.8 : 0.35) : 0.05, 0.1);
      });

      if (peripheralNodes) {
        peripheralNodes.forEach((p) => {
          const match = currentCat === "ALL";
          p.mesh.material.opacity = THREE.MathUtils.lerp(p.mesh.material.opacity, match ? p.origOpacity : 0.08, 0.1);
        });
      }

      if (synapticWeb && synapticWeb.material) {
        synapticWeb.material.opacity = THREE.MathUtils.lerp(synapticWeb.material.opacity, currentCat === "ALL" ? 0.35 : 0.08, 0.1);
      }

      // Project 3D node coordinates
      if (container && camera) {
        networkGroup.updateMatrixWorld(true);
        const width = container.clientWidth;
        const height = container.clientHeight;
        const projected = [];
        majorMeshes.forEach((item) => {
          const isSelectedCat = currentCat === "ALL" || item.data.category === currentCat;
          if (!isSelectedCat) return;
          const worldPos = new THREE.Vector3();
          item.mesh.getWorldPosition(worldPos);
          worldPos.project(camera);
          const x = (worldPos.x * 0.5 + 0.5) * width;
          const y = (-(worldPos.y * 0.5) + 0.5) * height;
          if (worldPos.z < 1.0) {
            projected.push({ id: item.data.id, label: item.data.label, x: x, y: y, hex: item.data.hex, isSelected: currentNode && currentNode.id === item.data.id });
          }
        });
        setNodeLabels(projected);
      }
      renderer.render(scene, camera);
    };
    animate();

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
      lineGeo.dispose();
      lineMat.dispose();
      majorMeshes.forEach((m) => {
        m.mesh.geometry.dispose();
        m.mesh.material.dispose();
        m.halo.geometry.dispose();
        m.halo.material.dispose();
      });
      peripheralNodes.forEach((p) => {
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
      });
    };
  }, [activeNodes]);

  const filteredNodes = activeNodes.filter(n => selectedCategory === "ALL" || n.category === selectedCategory);

  return (
    <div className="w-full h-full flex flex-col justify-between p-6 relative select-none min-h-[620px] gap-4">
      <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-cyan-500/30 pb-4 z-10 bg-black/60 px-6 py-3 rounded-xl backdrop-blur-md shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-950/60 border border-cyan-500/40 flex items-center justify-center text-cyan-400 font-bold shadow-[0_0_12px_rgba(34,211,238,0.3)]">💻</div>
          <div>
            <h2 className="text-sm font-black tracking-[0.2em] text-white">LAPTOP APPLICATION CONNECTIONS & SYSTEM MATRIX</h2>
            <p className="text-[10px] font-mono text-cyan-400">{activeNodes.length} ACTIVE PROCESSES & KERNEL UPLINKS SYNCHRONIZED</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
          {["ALL", "REGISTERED", "DEV TOOLS", "SERVICES"].map((cat) => (
            <button key={cat} onClick={() => handleSelectCategory(cat)} className={`px-3 py-1.5 rounded-lg border transition-all cursor-pointer font-bold ${selectedCategory === cat ? "border-cyan-400 bg-cyan-500/30 text-white" : "border-cyan-500/30 bg-black/50 text-cyan-400/80"}`}>{cat}</button>
          ))}
        </div>
      </div>
      <div className="w-full flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 relative my-2 min-h-[440px]">
        <div className="hidden lg:flex lg:col-span-3 flex-col gap-2 font-mono text-xs z-10 bg-black/50 p-4 rounded-xl border border-cyan-500/20 backdrop-blur-md overflow-hidden max-h-[440px]">
          <span className="text-white font-black border-b border-cyan-500/30 pb-2 block tracking-widest uppercase text-[11px]">⚡ ACTIVE LAPTOP APPS</span>
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filteredNodes.map((node) => (
              <button key={node.id} onClick={() => handleSelectNode(node)} className={`w-full text-left p-2.5 rounded-lg border transition-all flex items-center justify-between ${selectedNode.id === node.id ? "bg-cyan-500/20 border-cyan-400" : "bg-black/40 border-cyan-500/20"}`}>
                <span className="font-bold truncate text-[11px]">{node.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="lg:col-span-6 h-full min-h-[420px] relative rounded-xl overflow-hidden border border-cyan-500/20 bg-black/30 backdrop-blur-sm">
          <div ref={containerRef} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing overflow-hidden" />
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {nodeLabels.map((item) => (
              <div
                key={item.id}
                className={`absolute transform translate-x-4 -translate-y-1/2 px-2.5 py-1 rounded bg-black/85 border font-mono text-[10px] font-bold tracking-wider whitespace-nowrap shadow-[0_0_12px_rgba(0,0,0,0.9)] flex items-center gap-1.5 pointer-events-auto cursor-pointer transition-all duration-75 ${
                  item.isSelected
                    ? "border-white bg-cyan-950/95 text-white scale-110 shadow-[0_0_15px_rgba(255,255,255,0.7)] z-20 font-black"
                    : "border-white/20 text-white/90 hover:border-cyan-400 z-10"
                }`}
                style={{ left: `${item.x}px`, top: `${item.y}px`, borderColor: item.isSelected ? "#ffffff" : item.hex }}
                onClick={() => {
                  const targetNode = activeNodes.find(n => n.id === item.id);
                  if (targetNode) handleSelectNode(targetNode);
                }}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.hex, boxShadow: `0 0 8px ${item.hex}` }} />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="hidden lg:flex lg:col-span-3 flex-col gap-3 font-mono text-xs z-10 bg-black/50 p-4 rounded-xl border border-cyan-500/20 backdrop-blur-md justify-between">
          <div>
            <span className="text-white font-black uppercase text-[11px]">📡 APPLICATION TELEMETRY</span>
            {selectedNode && (
              <div className="space-y-3 mt-4">
                <div className="p-3 rounded-lg bg-black/40 border border-cyan-500/30" style={{ color: selectedNode.hex }}>{selectedNode.label}</div>
                <div className="text-[10px] leading-relaxed">{selectedNode.desc}</div>
                <button onClick={handleLaunchCurrentApp} className="w-full py-3 px-4 rounded-xl font-black uppercase transition-all shadow-lg" style={{ backgroundColor: `${selectedNode.hex}22`, borderColor: selectedNode.hex, color: "#ffffff" }}>🚀 LAUNCH APPLICATION</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
