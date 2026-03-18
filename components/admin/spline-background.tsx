'use client';
import { useState, useEffect } from 'react';

export function SplineBackground({ visible }: { visible: boolean }) {
  const [loaded, setLoaded] = useState(false);
  const [show, setShow] = useState(false);

  // Preload the iframe as soon as component mounts, even before visible
  useEffect(() => {
    // Small delay to let the main UI render first, then start loading Spline
    const t = setTimeout(() => setShow(true), 800);
    return () => clearTimeout(t);
  }, []);

  if (!show) return null;

  return (
    <div
      className="fixed inset-0 z-0"
      style={{
        background: '#000008',
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? 'auto' : 'none',
        transition: 'opacity 0.5s ease',
      }}
    >
      {!loaded && visible && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-luxury-gold border-t-transparent" />
            <span className="text-xs text-white/30">Loading 3D scene...</span>
          </div>
        </div>
      )}
      <iframe
        src="https://my.spline.design/nexbotrobotcharacterconcept-2HQbKCpkYy6MKWIQw4UBfa9Q/"
        frameBorder="0"
        width="100%"
        height="100%"
        onLoad={() => setLoaded(true)}
        style={{
          opacity: loaded ? 1 : 0,
          transition: 'opacity 1s ease',
          pointerEvents: 'all',
          willChange: 'transform',
        }}
        // Performance hints
        allow="accelerometer; autoplay"
        loading="eager"
      />
    </div>
  );
}
