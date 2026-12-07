import { useRef, useMemo } from 'react';
import { Canvas, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls, Float, Html } from '@react-three/drei';
import type { Group, Mesh } from 'three';
import type { SystemId } from '../../data/types';
import { systemById } from '../../engine/bodyRules';

interface TwinModelProps {
  activeSystem: SystemId | null;
  intensity: number; // 0-1 lifestyle support for active system
  onSelect: (id: SystemId) => void;
  hovered: SystemId | null;
  setHovered: (id: SystemId | null) => void;
}

function glowColor(base: string, active: boolean, intensity: number): string {
  if (!active) return '#1e293b';
  // blend toward red when support is low, toward the system colour when high
  const low = intensity < 0.55;
  return low ? '#f43f5e' : base;
}

interface RegionProps {
  id: SystemId;
  position: [number, number, number];
  args: [number, number, number];
  label: string;
  active: boolean;
  hovered: boolean;
  intensity: number;
  onSelect: (id: SystemId) => void;
  onHover: (id: SystemId | null) => void;
}

function Region({ id, position, args, label, active, hovered, intensity, onSelect, onHover }: RegionProps) {
  const ref = useRef<Mesh>(null);
  const meta = systemById(id);
  const isOn = active || hovered;
  const color = glowColor(meta.color, isOn, intensity);
  const emissiveIntensity = active ? 0.9 : hovered ? 0.5 : 0;
  const opacity = isOn ? 0.95 : 0.35;

  return (
    <mesh
      ref={ref}
      position={position}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        onHover(id);
      }}
      onPointerOut={() => onHover(null)}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onSelect(id);
      }}
    >
      <boxGeometry args={args} />
      <meshStandardMaterial
        color={color}
        emissive={isOn ? color : '#0ea5e9'}
        emissiveIntensity={emissiveIntensity}
        transparent
        opacity={opacity}
        roughness={0.35}
        metalness={0.2}
      />
      {(isOn) && (
        <Html position={[args[0] / 2 + 0.15, 0, 0]} distanceFactor={6} className="pointer-events-none">
          <div
            className="whitespace-nowrap rounded-md border px-2 py-0.5 text-[10px] font-semibold backdrop-blur"
            style={{ borderColor: meta.color, color: meta.color, background: 'rgba(3,11,26,0.85)' }}
          >
            {label}
          </div>
        </Html>
      )}
    </mesh>
  );
}

function Figure({ props }: { props: TwinModelProps }) {
  const { activeSystem, intensity, onSelect, hovered, setHovered } = props;
  const group = useRef<Group>(null);

  const regions = useMemo(
    () => [
      { id: 'nervous' as const, position: [0, 1.62, 0] as [number, number, number], args: [0.34, 0.4, 0.34] as [number, number, number], label: 'Brain · Nervous' },
      { id: 'respiratory' as const, position: [0, 0.98, 0] as [number, number, number], args: [0.42, 0.42, 0.26] as [number, number, number], label: 'Lungs · Respiratory' },
      { id: 'cardiovascular' as const, position: [0.02, 0.82, 0] as [number, number, number], args: [0.22, 0.24, 0.2] as [number, number, number], label: 'Heart · Cardiovascular' },
      { id: 'digestive' as const, position: [0, 0.42, 0] as [number, number, number], args: [0.34, 0.42, 0.26] as [number, number, number], label: 'Gut · Digestive' },
      { id: 'muscular' as const, position: [-0.3, 0.55, 0] as [number, number, number], args: [0.22, 0.6, 0.26] as [number, number, number], label: 'Muscles' },
      { id: 'skeletal' as const, position: [0.3, 0.55, 0] as [number, number, number], args: [0.22, 0.6, 0.26] as [number, number, number], label: 'Bones · Skeleton' },
    ],
    []
  );

  return (
    <group ref={group}>
      {/* Silhouette body */}
      <mesh position={[0, 0.95, -0.14]}>
        <capsuleGeometry args={[0.42, 1.1, 6, 16]} />
        <meshStandardMaterial color="#0b1f38" transparent opacity={0.55} roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.62, -0.14]}>
        <sphereGeometry args={[0.3, 24, 24]} />
        <meshStandardMaterial color="#0b1f38" transparent opacity={0.55} roughness={0.6} />
      </mesh>
      {/* Legs silhouette */}
      <mesh position={[-0.16, -0.35, -0.14]}>
        <capsuleGeometry args={[0.14, 0.9, 6, 12]} />
        <meshStandardMaterial color="#0b1f38" transparent opacity={0.45} roughness={0.6} />
      </mesh>
      <mesh position={[0.16, -0.35, -0.14]}>
        <capsuleGeometry args={[0.14, 0.9, 6, 12]} />
        <meshStandardMaterial color="#0b1f38" transparent opacity={0.45} roughness={0.6} />
      </mesh>
      {/* Arms silhouette */}
      <mesh position={[-0.52, 0.75, -0.14]} rotation={[0, 0, 0.2]}>
        <capsuleGeometry args={[0.1, 0.75, 6, 12]} />
        <meshStandardMaterial color="#0b1f38" transparent opacity={0.45} roughness={0.6} />
      </mesh>
      <mesh position={[0.52, 0.75, -0.14]} rotation={[0, 0, -0.2]}>
        <capsuleGeometry args={[0.1, 0.75, 6, 12]} />
        <meshStandardMaterial color="#0b1f38" transparent opacity={0.45} roughness={0.6} />
      </mesh>

      {/* Interactive organ regions */}
      {regions.map((r) => (
        <Region
          key={r.id}
          id={r.id}
          position={r.position}
          args={r.args}
          label={r.label}
          active={activeSystem === r.id}
          hovered={hovered === r.id}
          intensity={intensity}
          onSelect={onSelect}
          onHover={setHovered}
        />
      ))}
    </group>
  );
}

function ScanRing() {
  return (
    <Float speed={1.2} floatIntensity={0.4} rotationIntensity={0}>
      <mesh position={[0, -0.95, -0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.75, 0.85, 48]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.35} side={2} />
      </mesh>
    </Float>
  );
}

export default function TwinCanvas(props: TwinModelProps) {
  return (
    <div className="h-full w-full">
      <Canvas
        camera={{ position: [0, 0.6, 4.4], fov: 42 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[3, 4, 4]} intensity={1.4} color="#7dd3fc" />
        <pointLight position={[-3, -2, 3]} intensity={0.6} color="#f43f5e" />
        <Figure props={props} />
        <ScanRing />
        <OrbitControls
          enablePan={false}
          minDistance={2.6}
          maxDistance={7}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={(Math.PI * 3) / 4}
          autoRotate={!props.hovered}
          autoRotateSpeed={0.6}
        />
      </Canvas>
    </div>
  );
}
