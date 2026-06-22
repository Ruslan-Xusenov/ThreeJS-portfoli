"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Stars, Float, MeshDistortMaterial, Sphere, Line, Preload, Icosahedron, AdaptiveDpr } from "@react-three/drei";
import { useStore } from "@/store/useStore";
import { useRef, useMemo, useState, useEffect } from "react";
import * as THREE from "three";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);
  return isMobile;
}

// Network/Server vibe nodes
function NetworkNodes({ isMobile }: { isMobile: boolean }) {
  const targetProgress = useStore((state) => state.targetProgress);
  const groupRef = useRef<THREE.Group>(null);
  
  const nodeCount = isMobile ? 20 : 40;
  const spread = isMobile ? 10 : 15;
  
  const points = useMemo(() => {
    const pts = [];
    for (let i = 0; i < nodeCount; i++) {
      pts.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * spread,
          (Math.random() - 0.5) * spread,
          (Math.random() - 0.5) * spread
        )
      );
    }
    return pts;
  }, [nodeCount, spread]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.03;
    groupRef.current.rotation.x += delta * 0.02;
    
    const targetY = targetProgress * 3; 
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.05);
  });

  return (
    <group ref={groupRef}>
      {points.map((pos, i) => (
        <mesh key={i} position={pos}>
          <octahedronGeometry args={[0.08]} />
          <meshBasicMaterial color="#00E5FF" />
        </mesh>
      ))}
      <Line points={points} color="#7B2CBF" lineWidth={1} transparent opacity={0.2} />
    </group>
  );
}

// Main abstract shape (Data Core)
function DataCore({ isMobile }: { isMobile: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.Mesh>(null);
  const targetProgress = useStore((state) => state.targetProgress);

  const sphereSegments = isMobile ? 32 : 64;

  useFrame((state, delta) => {
    if (!meshRef.current || !wireRef.current) return;
    
    meshRef.current.rotation.x += delta * 0.2;
    meshRef.current.rotation.y += delta * 0.3;
    
    wireRef.current.rotation.x -= delta * 0.1;
    wireRef.current.rotation.z += delta * 0.2;
    
    const scale = 1 + Math.sin(targetProgress * Math.PI) * 0.3;
    meshRef.current.scale.set(scale, scale, scale);
    wireRef.current.scale.set(scale * 1.2, scale * 1.2, scale * 1.2);
  });

  const coreSize = isMobile ? 1.2 : 1.5;

  return (
    <Float speed={2.5} rotationIntensity={isMobile ? 0.8 : 1.5} floatIntensity={isMobile ? 0.8 : 1.5}>
      <Sphere ref={meshRef} args={[coreSize, sphereSegments, sphereSegments]} position={[0, 0, 0]}>
        <MeshDistortMaterial 
          color="#FF007F" 
          attach="material" 
          distort={isMobile ? 0.3 : 0.4} 
          speed={isMobile ? 1.5 : 2.5} 
          roughness={0.1}
          metalness={1}
        />
      </Sphere>
      <Icosahedron ref={wireRef} args={[coreSize + 0.1, 2]} position={[0, 0, 0]}>
        <meshBasicMaterial color="#00E5FF" wireframe transparent opacity={0.3} />
      </Icosahedron>
    </Float>
  );
}

// Background Floating Geometries — Desktop only
function FloatingGeometries() {
  const groupRef = useRef<THREE.Group>(null);
  const targetProgress = useStore((state) => state.targetProgress);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.02;
    const targetY = targetProgress * 4; 
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.05);
  });

  return (
    <group ref={groupRef}>
      {[...Array(10)].map((_, i) => (
        <Float key={i} speed={1 + Math.random()} rotationIntensity={2} floatIntensity={2}>
          <mesh position={[(Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 10 - 5]}>
            <torusGeometry args={[0.5 + Math.random() * 0.5, 0.05, 16, 32]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#7B2CBF" : "#00E5FF"} roughness={0.2} metalness={0.8} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

export default function Scene() {
  const isMobile = useIsMobile();

  return (
    <Canvas 
      camera={{ position: [0, 0, isMobile ? 7 : 9], fov: isMobile ? 60 : 50 }}
      dpr={isMobile ? [1, 1.5] : [1, 2]}
      performance={{ min: 0.5 }}
    >
      <color attach="background" args={["#010104"]} />
      <fog attach="fog" args={["#010104", 5, isMobile ? 20 : 25]} />
      
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={2} color="#00E5FF" />
      <pointLight position={[-10, -10, -10]} intensity={2} color="#FF007F" />
      {!isMobile && <spotLight position={[0, 15, 0]} angle={0.3} penumbra={1} intensity={2} color="#7B2CBF" castShadow />}
      
      <Stars radius={100} depth={50} count={isMobile ? 2000 : 5000} factor={isMobile ? 3 : 4} saturation={1} fade speed={1.5} />
      
      {/* On mobile: center the scene. On desktop: shift right to balance left-aligned UI */}
      <group position={isMobile ? [0, 0, 0] : [3.5, 0, -2]}>
        <DataCore isMobile={isMobile} />
        <NetworkNodes isMobile={isMobile} />
        {!isMobile && <FloatingGeometries />}
      </group>
      
      <AdaptiveDpr pixelated />
      <Preload all />
    </Canvas>
  );
}

