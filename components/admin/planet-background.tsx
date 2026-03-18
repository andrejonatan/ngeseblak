'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export function PlanetBackground({ visible }: { visible: boolean }) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current || !visible) return;
    const el = mountRef.current;

    // ── Renderer ──────────────────────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    el.appendChild(renderer.domElement);

    // ── Scene & Camera ────────────────────────────────────────────────────────
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000008, 0.012);
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 7);

    // ── Stars (two layers for depth) ──────────────────────────────────────────
    function makeStars(count: number, spread: number, size: number, opacity: number) {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count * 3; i++) pos[i] = (Math.random() - 0.5) * spread;
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({ color: 0xffffff, size, transparent: true, opacity, sizeAttenuation: true });
      return new THREE.Points(geo, mat);
    }
    const stars1 = makeStars(4000, 300, 0.18, 0.9);
    const stars2 = makeStars(2000, 150, 0.08, 0.5);
    scene.add(stars1, stars2);

    // ── Planet ────────────────────────────────────────────────────────────────
    const planetRadius = 2.4;
    const planetGeo = new THREE.SphereGeometry(planetRadius, 128, 128);

    // Build a canvas texture for the planet surface
    const texCanvas = document.createElement('canvas');
    texCanvas.width = 1024; texCanvas.height = 512;
    const ctx = texCanvas.getContext('2d')!;

    // Deep ocean base
    const oceanGrad = ctx.createLinearGradient(0, 0, 0, 512);
    oceanGrad.addColorStop(0, '#0a1628');
    oceanGrad.addColorStop(0.5, '#0d2244');
    oceanGrad.addColorStop(1, '#071020');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, 1024, 512);

    // Continent blobs
    ctx.fillStyle = 'rgba(30,80,50,0.85)';
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      const x = Math.random() * 1024, y = Math.random() * 512;
      const rx = 20 + Math.random() * 120, ry = 15 + Math.random() * 80;
      ctx.ellipse(x, y, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    // Cloud streaks
    ctx.fillStyle = 'rgba(180,210,255,0.12)';
    for (let i = 0; i < 30; i++) {
      ctx.beginPath();
      const y = Math.random() * 512;
      ctx.ellipse(Math.random() * 1024, y, 80 + Math.random() * 200, 8 + Math.random() * 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Polar ice caps
    ctx.fillStyle = 'rgba(200,225,255,0.7)';
    ctx.fillRect(0, 0, 1024, 30);
    ctx.fillRect(0, 482, 1024, 30);

    const planetTex = new THREE.CanvasTexture(texCanvas);

    // Normal map canvas for bumps
    const normCanvas = document.createElement('canvas');
    normCanvas.width = 512; normCanvas.height = 256;
    const nCtx = normCanvas.getContext('2d')!;
    nCtx.fillStyle = '#8080ff';
    nCtx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 200; i++) {
      const x = Math.random() * 512, y = Math.random() * 256;
      const r = 2 + Math.random() * 12;
      const g = nCtx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(140,140,255,0.6)');
      g.addColorStop(1, 'rgba(128,128,255,0)');
      nCtx.fillStyle = g;
      nCtx.beginPath(); nCtx.arc(x, y, r, 0, Math.PI * 2); nCtx.fill();
    }
    const normTex = new THREE.CanvasTexture(normCanvas);

    const planetMat = new THREE.MeshStandardMaterial({
      map: planetTex,
      normalMap: normTex,
      normalScale: new THREE.Vector2(0.4, 0.4),
      roughness: 0.75,
      metalness: 0.05,
    });
    const planet = new THREE.Mesh(planetGeo, planetMat);
    planet.position.set(2.2, -0.3, -1);
    planet.castShadow = true;
    scene.add(planet);

    // ── Atmosphere glow (fresnel-like) ────────────────────────────────────────
    const atmGeo = new THREE.SphereGeometry(planetRadius * 1.06, 64, 64);
    const atmMat = new THREE.MeshPhongMaterial({
      color: 0x2266ff,
      transparent: true,
      opacity: 0.08,
      side: THREE.FrontSide,
    });
    const atm = new THREE.Mesh(atmGeo, atmMat);
    atm.position.copy(planet.position);
    scene.add(atm);

    // Outer glow
    const glowGeo = new THREE.SphereGeometry(planetRadius * 1.18, 64, 64);
    const glowMat = new THREE.MeshPhongMaterial({
      color: 0x1144cc,
      transparent: true,
      opacity: 0.04,
      side: THREE.BackSide,
    });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.position.copy(planet.position);
    scene.add(glow);

    // ── Rings ─────────────────────────────────────────────────────────────────
    const ringGeo = new THREE.RingGeometry(planetRadius * 1.35, planetRadius * 2.1, 128);
    // UV fix for ring texture
    const pos2 = ringGeo.attributes.position;
    const v3 = new THREE.Vector3();
    const uvArr = [];
    for (let i = 0; i < pos2.count; i++) {
      v3.fromBufferAttribute(pos2, i);
      const len = v3.length();
      uvArr.push((len - planetRadius * 1.35) / (planetRadius * 0.75), 0);
    }
    ringGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uvArr), 2));

    const ringCanvas = document.createElement('canvas');
    ringCanvas.width = 256; ringCanvas.height = 1;
    const rCtx = ringCanvas.getContext('2d')!;
    const rGrad = rCtx.createLinearGradient(0, 0, 256, 0);
    rGrad.addColorStop(0, 'rgba(100,140,200,0)');
    rGrad.addColorStop(0.2, 'rgba(120,160,220,0.35)');
    rGrad.addColorStop(0.5, 'rgba(160,190,240,0.5)');
    rGrad.addColorStop(0.75, 'rgba(110,150,210,0.3)');
    rGrad.addColorStop(1, 'rgba(80,120,180,0)');
    rCtx.fillStyle = rGrad;
    rCtx.fillRect(0, 0, 256, 1);
    const ringTex = new THREE.CanvasTexture(ringCanvas);

    const ringMat = new THREE.MeshBasicMaterial({
      map: ringTex,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.copy(planet.position);
    ring.rotation.x = Math.PI / 2.3;
    ring.rotation.z = 0.15;
    scene.add(ring);

    // ── Moon ─────────────────────────────────────────────────────────────────
    const moonGeo = new THREE.SphereGeometry(0.28, 32, 32);
    const moonMat = new THREE.MeshStandardMaterial({ color: 0x999aaa, roughness: 0.95, metalness: 0.0 });
    const moon = new THREE.Mesh(moonGeo, moonMat);
    moon.castShadow = true;
    scene.add(moon);

    // ── Distant small planet ──────────────────────────────────────────────────
    const distGeo = new THREE.SphereGeometry(0.5, 32, 32);
    const distMat = new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.8 });
    const distPlanet = new THREE.Mesh(distGeo, distMat);
    distPlanet.position.set(-5, 2, -8);
    scene.add(distPlanet);

    // ── Lights ────────────────────────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0x111133, 0.6));
    const sun = new THREE.DirectionalLight(0xffffff, 3.5);
    sun.position.set(-8, 4, 6);
    sun.castShadow = true;
    scene.add(sun);
    const rimLight = new THREE.DirectionalLight(0x4466ff, 0.8);
    rimLight.position.set(6, -2, -4);
    scene.add(rimLight);
    const fillLight = new THREE.DirectionalLight(0xffd700, 0.25);
    fillLight.position.set(0, 6, 2);
    scene.add(fillLight);

    // ── Mouse ─────────────────────────────────────────────────────────────────
    const mouse = { x: 0, y: 0 };
    const smoothMouse = { x: 0, y: 0 };
    let isDragging = false;
    let lastMouse = { x: 0, y: 0 };
    const planetRotVel = { x: 0, y: 0 };

    function onMouseMove(e: MouseEvent) {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = -(e.clientY / window.innerHeight - 0.5) * 2;
      if (isDragging) {
        const dx = e.clientX - lastMouse.x;
        const dy = e.clientY - lastMouse.y;
        planetRotVel.y += dx * 0.005;
        planetRotVel.x += dy * 0.005;
        lastMouse = { x: e.clientX, y: e.clientY };
      }
    }
    function onMouseDown(e: MouseEvent) {
      isDragging = true;
      lastMouse = { x: e.clientX, y: e.clientY };
    }
    function onMouseUp() { isDragging = false; }
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);

    // ── Resize ────────────────────────────────────────────────────────────────
    function onResize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }
    window.addEventListener('resize', onResize);

    // ── Animation ─────────────────────────────────────────────────────────────
    let frameId: number;
    let t = 0;
    function animate() {
      frameId = requestAnimationFrame(animate);
      t += 0.004;

      smoothMouse.x += (mouse.x - smoothMouse.x) * 0.025;
      smoothMouse.y += (mouse.y - smoothMouse.y) * 0.025;

      // Auto rotation + drag
      planetRotVel.y *= 0.95;
      planetRotVel.x *= 0.95;
      planet.rotation.y += 0.0015 + planetRotVel.y;
      planet.rotation.x += planetRotVel.x;
      atm.rotation.y = planet.rotation.y;
      glow.rotation.y = planet.rotation.y;

      // Ring subtle wobble
      ring.rotation.z = 0.15 + Math.sin(t * 0.3) * 0.01;

      // Moon orbit
      const moonOrbit = 4.2;
      moon.position.x = planet.position.x + Math.cos(t * 0.6) * moonOrbit;
      moon.position.y = planet.position.y + Math.sin(t * 0.3) * 0.8;
      moon.position.z = planet.position.z + Math.sin(t * 0.6) * moonOrbit * 0.4;
      moon.rotation.y += 0.005;

      // Distant planet slow rotation
      distPlanet.rotation.y += 0.003;

      // Stars drift
      stars1.rotation.y = smoothMouse.x * 0.04;
      stars1.rotation.x = smoothMouse.y * 0.04;
      stars2.rotation.y = -smoothMouse.x * 0.02;
      stars2.rotation.x = -smoothMouse.y * 0.02;

      // Camera parallax
      camera.position.x += (smoothMouse.x * 0.5 - camera.position.x) * 0.015;
      camera.position.y += (smoothMouse.y * 0.3 - camera.position.y) * 0.015;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 z-0"
      style={{ background: 'radial-gradient(ellipse at 60% 50%, #020818 0%, #000308 60%, #000000 100%)', cursor: 'grab' }}
    />
  );
}
