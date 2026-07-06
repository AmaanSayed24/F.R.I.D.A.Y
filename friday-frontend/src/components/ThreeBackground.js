"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function ThreeBackground() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.006);

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 15, 60);

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 1. Cyber Grid Floor
    const gridHelper = new THREE.GridHelper(300, 100, 0x06b6d4, 0x083344);
    gridHelper.position.y = -25;
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.4;
    scene.add(gridHelper);

    // 2. Secondary Ceiling Grid (mirrored subtle reflection)
    const ceilingGrid = new THREE.GridHelper(300, 100, 0x06b6d4, 0x041f2e);
    ceilingGrid.position.y = 45;
    ceilingGrid.rotation.x = Math.PI;
    ceilingGrid.material.transparent = true;
    ceilingGrid.material.opacity = 0.15;
    scene.add(ceilingGrid);

    // 3. Floating Holographic Dust / Data Motes
    const particleCount = 1200;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);
    const speeds = new Float32Array(particleCount);

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 200; // X
      positions[i + 1] = (Math.random() - 0.5) * 80; // Y
      positions[i + 2] = (Math.random() - 0.5) * 150; // Z

      scales[i / 3] = Math.random() * 1.5 + 0.5;
      speeds[i / 3] = Math.random() * 0.05 + 0.01;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("scale", new THREE.BufferAttribute(scales, 1));

    // Custom shader material for glowing circular points
    const material = new THREE.PointsMaterial({
      color: 0x22d3ee,
      size: 1.2,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // Mouse parallax tracking
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 15;

    const handleMouseMove = (event) => {
      mouseX = (event.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
      targetX = mouseX * 15;
      targetY = 15 + mouseY * 8;
    };

    window.addEventListener("mousemove", handleMouseMove);

    // Resize handler
    const handleResize = () => {
      if (!container) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener("resize", handleResize);

    // Animation Loop
    let animationId;
    let clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Smooth camera damping (lerp) towards mouse target
      camera.position.x += (targetX - camera.position.x) * 0.04;
      camera.position.y += (targetY - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      // Animate grid moving forward like flying through a cyber corridor
      gridHelper.position.z = (elapsedTime * 4) % 3;
      ceilingGrid.position.z = (elapsedTime * 3) % 3;

      // Animate particles drifting and oscillating
      const posArr = geometry.attributes.position.array;
      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        posArr[i3 + 1] += Math.sin(elapsedTime * speeds[i] * 5 + i) * 0.03; // Vertical bobbing
        posArr[i3 + 2] += speeds[i] * 0.5; // Drift forward

        // Reset particle if it drifts past camera
        if (posArr[i3 + 2] > 70) {
          posArr[i3 + 2] = -80;
          posArr[i3] = (Math.random() - 0.5) * 200;
        }
      }
      geometry.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      if (container && renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      geometry.dispose();
      material.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
    />
  );
}
