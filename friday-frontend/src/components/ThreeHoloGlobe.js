"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function ThreeHoloGlobe() {
  const containerRef = useRef(null);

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
    camera.position.z = 11;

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

    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    // 1. Inner Dark Cyber Sphere
    const innerSphereGeo = new THREE.SphereGeometry(3.2, 32, 32);
    const innerSphereMat = new THREE.MeshBasicMaterial({
      color: 0x020617,
      transparent: true,
      opacity: 0.85,
    });
    const innerSphere = new THREE.Mesh(innerSphereGeo, innerSphereMat);
    globeGroup.add(innerSphere);

    // 2. Outer Wireframe Globe Grid
    const globeGeo = new THREE.SphereGeometry(3.3, 24, 24);
    const globeMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      wireframe: true,
      transparent: true,
      opacity: 0.4,
    });
    const globeWireframe = new THREE.Mesh(globeGeo, globeMat);
    globeGroup.add(globeWireframe);

    // 3. Atmospheric Fresnel Halo (Outer Glow Mesh)
    const haloGeo = new THREE.SphereGeometry(3.6, 32, 32);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.12,
      side: THREE.BackSide,
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    globeGroup.add(halo);

    // 4. Equator & Meridian Rings
    const equatorGeo = new THREE.TorusGeometry(3.5, 0.02, 16, 100);
    const equatorMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.6,
    });
    const equatorRing = new THREE.Mesh(equatorGeo, equatorMat);
    equatorRing.rotation.x = Math.PI / 2;
    globeGroup.add(equatorRing);

    const tiltRingGeo = new THREE.TorusGeometry(3.8, 0.015, 16, 100);
    const tiltRingMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.4,
      wireframe: true,
    });
    const tiltRing = new THREE.Mesh(tiltRingGeo, tiltRingMat);
    tiltRing.rotation.x = Math.PI / 3;
    tiltRing.rotation.y = Math.PI / 6;
    globeGroup.add(tiltRing);

    // 5. Active Geographical Nodes (Pulsing points on globe surface)
    const nodeCount = 18;
    const nodeGeo = new THREE.BufferGeometry();
    const nodePos = new Float32Array(nodeCount * 3);
    const nodePhases = new Float32Array(nodeCount);

    for (let i = 0; i < nodeCount; i++) {
      const lat = (Math.random() - 0.5) * Math.PI * 0.8;
      const lon = Math.random() * Math.PI * 2;
      const r = 3.35;
      nodePos[i * 3] = r * Math.cos(lat) * Math.cos(lon);
      nodePos[i * 3 + 1] = r * Math.sin(lat);
      nodePos[i * 3 + 2] = r * Math.cos(lat) * Math.sin(lon);
      nodePhases[i] = Math.random() * Math.PI * 2;
    }
    nodeGeo.setAttribute("position", new THREE.BufferAttribute(nodePos, 3));
    const nodeMat = new THREE.PointsMaterial({
      color: 0x67e8f9,
      size: 0.22,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });
    const nodes = new THREE.Points(nodeGeo, nodeMat);
    globeGroup.add(nodes);

    // 6. Orbiting Telemetry Satellites
    const satGroup = new THREE.Group();
    scene.add(satGroup);

    const satGeo = new THREE.SphereGeometry(0.12, 12, 12);
    const satMat1 = new THREE.MeshBasicMaterial({ color: 0x34d399 }); // Green sat
    const satMat2 = new THREE.MeshBasicMaterial({ color: 0xc084fc }); // Purple sat
    const sat1 = new THREE.Mesh(satGeo, satMat1);
    const sat2 = new THREE.Mesh(satGeo, satMat2);
    satGroup.add(sat1);
    satGroup.add(sat2);

    // Interactive Drag Rotation
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    let rotationVelocity = { x: 0, y: 0.004 };

    const handleMouseDown = (e) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e) => {
      if (!isDragging) return;
      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;

      rotationVelocity.y = deltaX * 0.005;
      rotationVelocity.x = deltaY * 0.005;

      globeGroup.rotation.y += rotationVelocity.y;
      globeGroup.rotation.x += rotationVelocity.x;

      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => {
      isDragging = false;
    };

    container.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    // Touch support for mobile/tablets
    const handleTouchStart = (e) => {
      if (e.touches.length === 1) {
        isDragging = true;
        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };
    const handleTouchMove = (e) => {
      if (!isDragging || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - previousMousePosition.x;
      const deltaY = e.touches[0].clientY - previousMousePosition.y;
      rotationVelocity.y = deltaX * 0.005;
      rotationVelocity.x = deltaY * 0.005;
      globeGroup.rotation.y += rotationVelocity.y;
      globeGroup.rotation.x += rotationVelocity.x;
      previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const handleTouchEnd = () => {
      isDragging = false;
    };
    container.addEventListener("touchstart", handleTouchStart);
    window.addEventListener("touchmove", handleTouchMove);
    window.addEventListener("touchend", handleTouchEnd);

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

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const elapsedTime = (performance.now() - startTime) * 0.001;

      // Auto rotation inertia when not dragging
      if (!isDragging) {
        globeGroup.rotation.y += 0.004;
        rotationVelocity.x *= 0.95; // Damping
        globeGroup.rotation.x += rotationVelocity.x;
      }

      // Tilt ring wobble
      tiltRing.rotation.z = Math.sin(elapsedTime * 0.5) * 0.2;

      // Orbit satellites around globe
      sat1.position.x = Math.cos(elapsedTime * 1.2) * 4.8;
      sat1.position.z = Math.sin(elapsedTime * 1.2) * 4.8;
      sat1.position.y = Math.sin(elapsedTime * 2.4) * 1.5;

      sat2.position.x = Math.sin(elapsedTime * 0.8) * 5.2;
      sat2.position.y = Math.cos(elapsedTime * 0.8) * 5.2;
      sat2.position.z = Math.sin(elapsedTime * 1.6) * 1.2;

      // Pulse surface nodes
      const posArr = nodeGeo.attributes.position.array;
      for (let i = 0; i < nodeCount; i++) {
        const pulse = 1.0 + Math.sin(elapsedTime * 4 + nodePhases[i]) * 0.08;
        const latLonScale = 3.35 * pulse;
        // Keep direction but scale radius slightly
        const i3 = i * 3;
        const currentR = Math.sqrt(posArr[i3] ** 2 + posArr[i3 + 1] ** 2 + posArr[i3 + 2] ** 2);
        const ratio = latLonScale / currentR;
        posArr[i3] *= ratio;
        posArr[i3 + 1] *= ratio;
        posArr[i3 + 2] *= ratio;
      }
      nodeGeo.attributes.position.needsUpdate = true;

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
      container.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      if (container && renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      innerSphereGeo.dispose();
      innerSphereMat.dispose();
      globeGeo.dispose();
      globeMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      equatorGeo.dispose();
      equatorMat.dispose();
      tiltRingGeo.dispose();
      tiltRingMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      satGeo.dispose();
      satMat1.dispose();
      satMat2.dispose();
    };
  }, []);

  return (
    <div className="w-full h-full flex items-center justify-center min-h-[160px] relative select-none overflow-hidden">
      <div ref={containerRef} className="absolute inset-0 w-full h-full min-h-[180px] cursor-grab active:cursor-grabbing overflow-hidden" />
    </div>
  );
}
