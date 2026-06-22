import { create } from 'zustand';

interface PortfolioState {
  scrollProgress: number; // 0 to 4 (sections)
  targetProgress: number; // For smooth lerping
  cameraPermission: boolean | null; // null = unasked, true = granted, false = denied
  micPermission: boolean | null;
  setTargetProgress: (progress: number) => void;
  updateScrollProgress: (progress: number) => void;
  setCameraPermission: (granted: boolean) => void;
  setMicPermission: (granted: boolean) => void;
}

export const useStore = create<PortfolioState>((set) => ({
  scrollProgress: 0,
  targetProgress: 0,
  cameraPermission: null,
  micPermission: null,
  
  // Clamping progress between 0 and 4 (for 5 sections)
  setTargetProgress: (progress) => set({ 
    targetProgress: Math.max(0, Math.min(progress, 4)) 
  }),
  
  updateScrollProgress: (progress) => set({ scrollProgress: progress }),
  setCameraPermission: (granted) => set({ cameraPermission: granted }),
  setMicPermission: (granted) => set({ micPermission: granted }),
}));
