'use client';
import { useEffect, useRef } from 'react';

export function WorldGlobe() {
  const containerRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<any>(null);

  useEffect(() => {
    if (!containerRef.current || globeRef.current) return;
    const checkEl = containerRef.current;
    if (!checkEl) return;

    let Globe: any;
    async function init() {
      const mod = await import('globe.gl');
      Globe = mod.default;

      const el = containerRef.current;
      if (!el) return;
      const w = el.clientWidth;
      const h = el.clientHeight;

      // Arc data - connections from Paonta Sahib to world cities
      const arcsData = [
        { startLat: 30.44, startLng: 77.63, endLat: 51.5, endLng: -0.12, label: 'London' },
        { startLat: 30.44, startLng: 77.63, endLat: 40.71, endLng: -74.0, label: 'New York' },
        { startLat: 30.44, startLng: 77.63, endLat: 35.68, endLng: 139.69, label: 'Tokyo' },
        { startLat: 30.44, startLng: 77.63, endLat: 25.2, endLng: 55.27, label: 'Dubai' },
        { startLat: 30.44, startLng: 77.63, endLat: -33.86, endLng: 151.2, label: 'Sydney' },
        { startLat: 30.44, startLng: 77.63, endLat: 48.85, endLng: 2.35, label: 'Paris' },
        { startLat: 30.44, startLng: 77.63, endLat: 1.35, endLng: 103.82, label: 'Singapore' },
        { startLat: 30.44, startLng: 77.63, endLat: 19.07, endLng: 72.87, label: 'Mumbai' },
        { startLat: 30.44, startLng: 77.63, endLat: 28.61, endLng: 77.20, label: 'Delhi' },
      ];

      // Point data - cities
      const pointsData = [
        { lat: 30.44, lng: 77.63, size: 0.8, color: '#D4AF37', label: 'Paonta Sahib' },
        { lat: 51.5, lng: -0.12, size: 0.3, color: '#00AAFF', label: 'London' },
        { lat: 40.71, lng: -74.0, size: 0.3, color: '#00AAFF', label: 'New York' },
        { lat: 35.68, lng: 139.69, size: 0.3, color: '#00AAFF', label: 'Tokyo' },
        { lat: 25.2, lng: 55.27, size: 0.3, color: '#00AAFF', label: 'Dubai' },
        { lat: -33.86, lng: 151.2, size: 0.3, color: '#00AAFF', label: 'Sydney' },
        { lat: 48.85, lng: 2.35, size: 0.3, color: '#00AAFF', label: 'Paris' },
        { lat: 1.35, lng: 103.82, size: 0.3, color: '#00AAFF', label: 'Singapore' },
        { lat: 19.07, lng: 72.87, size: 0.25, color: '#00CCFF', label: 'Mumbai' },
        { lat: 28.61, lng: 77.20, size: 0.25, color: '#00CCFF', label: 'Delhi' },
      ];

      const globe = Globe({ animateIn: true })(el)
        .width(w)
        .height(h)
        .backgroundColor('rgba(0,0,0,0)')
        .globeImageUrl('https://unpkg.com/three-globe/example/img/earth-night.jpg')
        .bumpImageUrl('https://unpkg.com/three-globe/example/img/earth-topology.png')
        .atmosphereColor('#1a6fff')
        .atmosphereAltitude(0.18)
        // Arcs
        .arcsData(arcsData)
        .arcColor(() => ['rgba(212,175,55,0.6)', 'rgba(0,170,255,0.6)'])
        .arcAltitude(0.25)
        .arcStroke(0.4)
        .arcDashLength(0.4)
        .arcDashGap(0.2)
        .arcDashAnimateTime(2000)
        // Points
        .pointsData(pointsData)
        .pointColor((d: any) => d.color)
        .pointAltitude(0.01)
        .pointRadius((d: any) => d.size)
        .pointsMerge(false)
        // Labels
        .labelsData([{ lat: 30.44, lng: 77.63, text: 'Blossom Cafe', size: 1.2, color: '#D4AF37' }])
        .labelText('text')
        .labelSize('size')
        .labelColor('color')
        .labelDotRadius(0.4)
        .labelAltitude(0.02);

      // Start at India
      globe.pointOfView({ lat: 25, lng: 82, altitude: 2.2 }, 0);

      // Auto rotate
      globe.controls().autoRotate = true;
      globe.controls().autoRotateSpeed = 0.6;
      globe.controls().enableZoom = false;
      globe.controls().enablePan = false;

      globeRef.current = globe;
    }

    init();

    return () => {
      if (globeRef.current) {
        globeRef.current._destructor?.();
        globeRef.current = null;
      }
      if (containerRef.current) containerRef.current.innerHTML = '';
    };
  }, []);

  return (
    <div className="relative overflow-hidden rounded-2xl" style={{ background: 'radial-gradient(ellipse at center, #020f2e 0%, #000308 100%)', height: '280px' }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
      {/* Overlay info */}
      <div className="absolute bottom-3 left-4 flex items-center gap-2 pointer-events-none">
        <div className="h-2 w-2 rounded-full bg-luxury-gold animate-pulse" />
        <span className="text-xs font-medium text-luxury-gold drop-shadow-lg">Blossom Cafe · Paonta Sahib, HP</span>
      </div>
      <div className="absolute top-3 right-4 pointer-events-none">
        <span className="text-[10px] text-blue-400/60 font-mono tracking-widest">LIVE NETWORK</span>
      </div>
    </div>
  );
}
