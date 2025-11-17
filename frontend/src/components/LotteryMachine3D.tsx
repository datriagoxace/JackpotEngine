import { useRef, useState, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  OrbitControls,
  PerspectiveCamera,
  Float,
  Text,
  RoundedBox,
  useTexture
} from '@react-three/drei';
import * as THREE from 'three';

// Internal Ticket Item
const TicketItem = ({ position, color, delay }: { position: [number, number, number], color: string, delay: number }) => {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (ref.current) {
      const t = state.clock.getElapsedTime();
      ref.current.rotation.y = Math.sin(t * 2 + delay) * 0.2;
      ref.current.position.y = position[1] + Math.sin(t * 3 + delay) * 0.05;
    }
  });

  return (
    <group position={position}>
      <RoundedBox ref={ref} args={[0.4, 0.6, 0.05]} radius={0.02}>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} toneMapped={false} />
      </RoundedBox>
    </group>
  );
};

// Vending Machine Component
const VendingMachine = ({ onInteract }: { onInteract: () => void }) => {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (groupRef.current) {
      // Gentle hover rotation
      groupRef.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.5) * 0.05;
    }
  });

  return (
    <group
      ref={groupRef}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      onClick={onInteract}
      scale={hovered ? 1.02 : 1}
      dispose={null}
    >
      {/* Main Chassis */}
      <RoundedBox args={[2.2, 3.8, 1.2]} radius={0.1} position={[0, 0, 0]}>
        <meshStandardMaterial
          color="#1a1b26"
          metalness={0.8}
          roughness={0.2}
        />
      </RoundedBox>

      {/* Side Neon Strips */}
      <mesh position={[-1.11, 0, 0]}>
        <boxGeometry args={[0.05, 3.8, 0.1]} />
        <meshBasicMaterial color="#00ff88" toneMapped={false} />
      </mesh>
      <mesh position={[1.11, 0, 0]}>
        <boxGeometry args={[0.05, 3.8, 0.1]} />
        <meshBasicMaterial color="#ff0055" toneMapped={false} />
      </mesh>

      {/* Glass Window Frame */}
      <group position={[0, 0.4, 0.61]}>
        {/* Glass */}
        <RoundedBox args={[1.8, 2.2, 0.1]} radius={0.02}>
          <meshPhysicalMaterial
            color="#aaddff"
            transmission={0.9}
            opacity={0.3}
            metalness={0}
            roughness={0}
            ior={1.5}
            thickness={0.1}
            transparent
          />
        </RoundedBox>

        {/* Internal Shelf Items */}
        <group position={[0, 0, -0.4]}>
          {/* Top Shelf */}
          <TicketItem position={[-0.5, 0.6, 0]} color="#ff0055" delay={0} />
          <TicketItem position={[0, 0.6, 0]} color="#00ff88" delay={1} />
          <TicketItem position={[0.5, 0.6, 0]} color="#00ccff" delay={2} />

          {/* Bottom Shelf */}
          <TicketItem position={[-0.5, -0.6, 0]} color="#ffaa00" delay={3} />
          <TicketItem position={[0, -0.6, 0]} color="#aa00ff" delay={4} />
          <TicketItem position={[0.5, -0.6, 0]} color="#ffffff" delay={5} />
        </group>
      </group>

      {/* Control Panel Area */}
      <group position={[0.6, -1.2, 0.61]}>
        <RoundedBox args={[0.6, 0.8, 0.05]} radius={0.02}>
          <meshStandardMaterial color="#222" metalness={0.5} roughness={0.5} />
        </RoundedBox>
        {/* Screen */}
        <mesh position={[0, 0.2, 0.03]}>
          <planeGeometry args={[0.5, 0.3]} />
          <meshBasicMaterial color="#00ff88" toneMapped={false} />
        </mesh>
        {/* Buttons */}
        <mesh position={[-0.15, -0.15, 0.03]}>
          <circleGeometry args={[0.08, 32]} />
          <meshBasicMaterial color="#ff0055" toneMapped={false} />
        </mesh>
        <mesh position={[0.15, -0.15, 0.03]}>
          <circleGeometry args={[0.08, 32]} />
          <meshBasicMaterial color="#00ccff" toneMapped={false} />
        </mesh>
      </group>

      {/* Dispenser Slot */}
      <group position={[-0.5, -1.4, 0.61]}>
        <RoundedBox args={[1.0, 0.4, 0.05]} radius={0.02}>
          <meshStandardMaterial color="#111" />
        </RoundedBox>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[0.9, 0.3]} />
          <meshBasicMaterial color="#000" />
        </mesh>
      </group>

      {/* Top Sign */}
      <group position={[0, 1.6, 0.62]}>
        <Text
          fontSize={0.25}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
        >
          CYBER LOTTO
          <meshBasicMaterial color="#00ff88" toneMapped={false} />
        </Text>
      </group>

    </group>
  );
};

interface LotteryMachine3DProps {
  onInteract: () => void;
  className?: string;
}

export const LotteryMachine3D = ({ onInteract, className }: LotteryMachine3DProps) => {
  return (
    <div className={className}>
      <Canvas shadows dpr={[1, 2]} camera={{ position: [4, 2, 6], fov: 45 }} gl={{ alpha: true }}>

        {/* Lighting Setup for Visibility */}
        <ambientLight intensity={1.5} /> {/* Increased ambient light */}
        <spotLight position={[5, 5, 5]} angle={0.3} penumbra={1} intensity={2} castShadow />
        <pointLight position={[-5, 0, 5]} intensity={1} color="#ff0055" />
        <pointLight position={[5, 0, 5]} intensity={1} color="#00ff88" />
        <pointLight position={[0, 2, 2]} intensity={1} color="#ffffff" /> {/* Front fill light */}

        {/* Scene Content */}
        <Suspense fallback={null}>
          <Float speed={2} rotationIntensity={0.2} floatIntensity={0.2}>
            <VendingMachine onInteract={onInteract} />
          </Float>
        </Suspense>

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 2 - 0.4}
          maxPolarAngle={Math.PI / 2 + 0.4}
          autoRotate
          autoRotateSpeed={2}
        />
      </Canvas>
    </div>
  );
};

