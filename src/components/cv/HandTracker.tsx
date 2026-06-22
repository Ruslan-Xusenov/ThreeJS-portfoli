"use client";

import { useEffect, useRef, useState } from "react";
import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";
import { useStore } from "@/store/useStore";

export default function HandTracker() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const requestRef = useRef<number | null>(null);
  
  const setCameraPermission = useStore((state) => state.setCameraPermission);
  const cameraPermission = useStore((state) => state.cameraPermission);
  const setTargetProgress = useStore((state) => state.setTargetProgress);
  
  const lastYRef = useRef<number | null>(null);
  const lastSwipeTimeRef = useRef<number>(0);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  useEffect(() => {
    async function loadModel() {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
        );
        const handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });
        handLandmarkerRef.current = handLandmarker;
        setIsModelLoaded(true);
      } catch (err) {
        console.error("Failed to load hand landmarker:", err);
        setError("AI model yuklashda xatolik");
      }
    }
    loadModel();
  }, []);

  const startCamera = async () => {
    if (!videoRef.current) return;
    try {
      // facingMode: 'user' = front camera (important for mobile)
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: isMobile ? 320 : 640, 
          height: isMobile ? 240 : 480,
          facingMode: 'user'
        } 
      });
      videoRef.current.srcObject = stream;
      setCameraPermission(true);
      
      videoRef.current.onloadedmetadata = () => {
        videoRef.current?.play();
        predictWebcam();
      };
    } catch (err) {
      console.error("Camera access denied:", err);
      setCameraPermission(false);
      setError("Kameraga ruxsat berilmadi.");
    }
  };

  const drawLandmarks = (landmarks: any[]) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#00f0ff";
    
    for (const point of landmarks) {
      const x = (1 - point.x) * canvas.width;
      const y = point.y * canvas.height;
      ctx.beginPath();
      ctx.arc(x, y, isMobile ? 3 : 4, 0, 2 * Math.PI);
      ctx.fill();
    }
  };

  const predictWebcam = async () => {
    if (!videoRef.current || !handLandmarkerRef.current) return;
    
    if (videoRef.current.videoWidth === 0) {
      requestRef.current = requestAnimationFrame(predictWebcam);
      return;
    }

    let startTimeMs = performance.now();
    const results = handLandmarkerRef.current.detectForVideo(videoRef.current, startTimeMs);
    
    if (results.landmarks && results.landmarks.length > 0) {
      const hand = results.landmarks[0];
      drawLandmarks(hand);
      
      const currentY = hand[0].y; 
      
      if (lastYRef.current !== null) {
        const deltaY = currentY - lastYRef.current;
        
        if (Math.abs(deltaY) > 0.1) {
           const now = Date.now();
           if (now - lastSwipeTimeRef.current > 1000) {
             const scrollDirection = deltaY > 0 ? -1 : 1; // hand down = scroll up, hand up = scroll down
             const currentProgress = useStore.getState().targetProgress;
             setTargetProgress(currentProgress + scrollDirection);
             lastSwipeTimeRef.current = now;
           }
           lastYRef.current = currentY; 
        }
      } else {
          lastYRef.current = currentY;
      }
    } else {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      lastYRef.current = null;
    }
    
    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  useEffect(() => {
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      if (handLandmarkerRef.current) handLandmarkerRef.current.close();
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Sizes based on device
  const videoW = isMobile ? 100 : 160;
  const videoH = isMobile ? 75 : 120;

  return (
    <div className="hand-tracker-container" style={{ 
      position: 'fixed', 
      bottom: isMobile ? '60px' : '20px', 
      right: isMobile ? '10px' : '20px', 
      zIndex: 150, 
      pointerEvents: 'auto' 
    }}>
      {/* Camera preview */}
      <div style={{ 
        position: 'relative', 
        display: cameraPermission ? 'block' : 'none', 
        width: `${videoW}px`, 
        height: `${videoH}px`, 
        borderRadius: isMobile ? '10px' : '8px', 
        overflow: 'hidden', 
        border: '2px solid var(--accent-cyan)',
        boxShadow: '0 5px 20px rgba(0, 229, 255, 0.3)'
      }}>
        <video 
          ref={videoRef} 
          style={{ width: '100%', height: '100%', transform: 'scaleX(-1)', objectFit: 'cover', position: 'absolute', top: 0, left: 0 }} 
          playsInline 
          muted
        />
        <canvas 
          ref={canvasRef}
          width={videoW}
          height={videoH}
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 2 }}
        />
      </div>

      {/* Camera button */}
      {!cameraPermission && (
        <button 
          onClick={startCamera} 
          disabled={!isModelLoaded}
          style={{ 
            padding: isMobile ? '8px 14px' : '10px 20px', 
            background: isModelLoaded ? 'rgba(0, 240, 255, 0.1)' : '#333', 
            color: isModelLoaded ? 'var(--accent-cyan)' : '#888', 
            border: isModelLoaded ? '1px solid var(--accent-cyan)' : '1px solid #555',
            borderRadius: isMobile ? '10px' : '4px', 
            cursor: isModelLoaded ? 'pointer' : 'not-allowed', 
            fontFamily: 'var(--font-heading)', 
            fontWeight: 'bold',
            fontSize: isMobile ? '0.75rem' : '0.9rem',
            backdropFilter: 'blur(5px)',
            transition: 'all 0.3s ease',
            boxShadow: isModelLoaded ? '0 0 15px rgba(0, 229, 255, 0.2)' : 'none'
          }}
        >
          {isModelLoaded ? (isMobile ? "📷 KAMERA" : "KAMERANI YOQISH") : "AI YUKLANMOQDA..."}
        </button>
      )}
      {error && <div style={{ color: 'red', fontSize: '0.7rem', marginTop: '5px', textShadow: '1px 1px 2px black', maxWidth: '150px' }}>{error}</div>}
    </div>
  );
}

