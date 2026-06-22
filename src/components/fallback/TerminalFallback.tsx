"use client";

import { useState, useEffect, useRef } from "react";
import { useStore } from "@/store/useStore";

export default function TerminalFallback() {
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const setTargetProgress = useStore((state) => state.setTargetProgress);
  const targetProgress = useStore((state) => state.targetProgress);
  const cameraPermission = useStore((state) => state.cameraPermission);
  
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    // Check if SpeechRecognition is available
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition && !recognitionRef.current) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.lang = 'uz-UZ'; 
      
      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript.toLowerCase();
        handleCommand(transcript);
        setIsListening(false);
      };
      
      recognitionRef.current.onerror = (e: any) => {
        console.warn("Speech API info/error:", e.error);
        setIsListening(false);
      };
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  const handleCommand = (cmd: string) => {
    if (cmd.includes("down") || cmd.includes("next") || cmd.includes("pastga")) {
      setTargetProgress(useStore.getState().targetProgress + 1);
    } else if (cmd.includes("up") || cmd.includes("back") || cmd.includes("tepaga")) {
      setTargetProgress(useStore.getState().targetProgress - 1);
    } else if (cmd.includes("about")) {
      setTargetProgress(1);
    } else if (cmd.includes("skills")) {
      setTargetProgress(2);
    } else if (cmd.includes("projects")) {
      setTargetProgress(3);
    } else if (cmd.includes("contact")) {
      setTargetProgress(4);
    }
    setInput("");
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleCommand(input);
  };

  const toggleListen = () => {
    if (!recognitionRef.current) return alert("Speech Recognition not supported in this browser.");
    
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  // On mobile, show a compact version; hide if camera is active
  if (cameraPermission && isMobile) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: isMobile ? '10px' : '20px',
      left: isMobile ? '10px' : '20px',
      right: isMobile ? '10px' : 'auto',
      width: isMobile ? 'auto' : '320px',
      background: 'rgba(8, 8, 16, 0.85)',
      border: '1px solid rgba(255, 0, 127, 0.4)',
      padding: isMobile ? '8px 10px' : '12px 14px',
      borderRadius: isMobile ? '12px' : '12px',
      fontFamily: 'monospace',
      pointerEvents: 'auto',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
      zIndex: 200,
      display: cameraPermission && !isMobile ? 'none' : 'block'
    }}>
      <div style={{ 
        fontSize: isMobile ? '0.65rem' : '0.75rem', 
        color: 'var(--accent-magenta)', 
        marginBottom: '6px', 
        display: 'flex', 
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <span style={{ opacity: 0.8 }}>TERMINAL_v2.0</span>
        <button 
          onClick={toggleListen}
          style={{ 
            color: isListening ? 'var(--accent-cyan)' : 'var(--text-secondary)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: isMobile ? '1rem' : '1.1rem',
            padding: '4px'
          }}
          title="Voice Command"
        >
          {isListening ? '🎙️' : '🎤'}
        </button>
      </div>
      <form onSubmit={onSubmit} style={{ display: 'flex', alignItems: 'center' }}>
        <span style={{ color: 'var(--accent-cyan)', marginRight: '8px', fontWeight: 'bold' }}>&gt;</span>
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isMobile ? "'pastga' / 'tepaga'" : "Type 'pastga', 'about', 'skills'..."}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-primary)',
            outline: 'none',
            width: '100%',
            fontFamily: 'monospace',
            fontSize: isMobile ? '0.85rem' : '0.95rem'
          }}
        />
      </form>
    </div>
  );
}
