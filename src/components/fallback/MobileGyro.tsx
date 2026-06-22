"use client";

import { useEffect, useRef, useState } from "react";
import { useStore } from "@/store/useStore";

export default function MobileGyro() {
  const [needsPermission, setNeedsPermission] = useState(false);
  const setTargetProgress = useStore((state) => state.setTargetProgress);
  
  const lastBetaRef = useRef<number | null>(null);

  useEffect(() => {
    // Check if device orientation requires user permission (iOS 13+)
    if (typeof window !== 'undefined' && window.DeviceOrientationEvent && typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      setNeedsPermission(true);
    } else if (typeof window !== 'undefined' && window.DeviceOrientationEvent) {
      window.addEventListener("deviceorientation", handleOrientation);
    }
    
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener("deviceorientation", handleOrientation);
      }
    };
  }, []);

  const handleOrientation = (event: DeviceOrientationEvent) => {
    // beta: front-to-back tilt in degrees [-180, 180]
    const beta = event.beta;
    
    if (beta === null) return;
    
    if (lastBetaRef.current !== null) {
      const deltaBeta = beta - lastBetaRef.current;
      
      // Threshold of 3 degrees to prevent jitter
      if (Math.abs(deltaBeta) > 3) {
        const direction = deltaBeta > 0 ? 1 : -1;
        const currentProgress = useStore.getState().targetProgress;
        setTargetProgress(currentProgress + (direction * 0.15));
        lastBetaRef.current = beta;
      }
    } else {
      lastBetaRef.current = beta;
    }
  };

  const requestAccess = () => {
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      (DeviceOrientationEvent as any).requestPermission()
        .then((response: string) => {
          if (response === 'granted') {
            setNeedsPermission(false);
            window.addEventListener("deviceorientation", handleOrientation);
          }
        })
        .catch(console.error);
    }
  };

  if (!needsPermission) return null;

  return (
    <div style={{ position: 'fixed', top: '80px', right: '20px', zIndex: 100, pointerEvents: 'auto' }}>
      <button 
        onClick={requestAccess}
        style={{
          padding: '8px 16px',
          background: 'rgba(138, 43, 226, 0.2)',
          border: '1px solid var(--accent-purple)',
          color: 'var(--text-primary)',
          borderRadius: '4px',
          cursor: 'pointer',
          backdropFilter: 'blur(5px)',
          fontFamily: 'var(--font-heading)'
        }}
      >
        ENABLE GYRO SENSOR
      </button>
    </div>
  );
}
