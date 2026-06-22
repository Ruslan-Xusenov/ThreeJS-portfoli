"use client";

import { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";
import { useStore } from "@/store/useStore";

// Dynamically import Canvas to avoid SSR issues with Three.js
const Scene = dynamic(() => import("@/components/canvas/Scene"), { ssr: false });
const UIOverlay = dynamic(() => import("@/components/ui/UIOverlay"), { ssr: false });

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const setTargetProgress = useStore((state) => state.setTargetProgress);
  const touchStartRef = useRef<number>(0);

  useEffect(() => {
    setMounted(true);

    let isScrolling = false;
    
    // Snapping wheel navigation: 1 scroll = 1 full section
    const handleWheel = (e: WheelEvent) => {
      if (isScrolling) return;
      
      const direction = e.deltaY > 0 ? 1 : -1;
      setTargetProgress(useStore.getState().targetProgress + direction);
      
      isScrolling = true;
      setTimeout(() => { isScrolling = false; }, 1000);
    };

    // Touch swipe navigation for mobile
    const handleTouchStart = (e: TouchEvent) => {
      touchStartRef.current = e.touches[0].clientY;
    };

    let isSwiping = false;
    const handleTouchEnd = (e: TouchEvent) => {
      if (isSwiping) return;
      const touchEnd = e.changedTouches[0].clientY;
      const deltaY = touchStartRef.current - touchEnd;
      
      // Need at least 50px swipe
      if (Math.abs(deltaY) > 50) {
        const direction = deltaY > 0 ? 1 : -1; // swipe up = next, swipe down = prev
        setTargetProgress(useStore.getState().targetProgress + direction);
        
        isSwiping = true;
        setTimeout(() => { isSwiping = false; }, 800);
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    
    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [setTargetProgress]);

  if (!mounted) return null;

  return (
    <main className="main-container" style={{ 
      position: 'relative', 
      width: '100vw', 
      height: '100dvh', /* dvh = dynamic viewport height — fixes mobile address bar issue */
      overflow: 'hidden',
      touchAction: 'none' /* Prevent default mobile scroll/zoom */
    }}>
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0 }}>
        <Scene />
      </div>
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 10, pointerEvents: 'none' }}>
        <UIOverlay />
      </div>
    </main>
  );
}
