import { Component, Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls, RoundedBox, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

class ThreeErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function LoadedGltfModel({ url, colorHex }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(), [scene]);

  useEffect(() => {
    if (!colorHex) return;
    cloned.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material = child.material.clone();
        if (child.material.color) {
          child.material.color.set(colorHex);
        }
      }
    });
  }, [cloned, colorHex]);

  return <primitive object={cloned} scale={1.35} position={[0, -0.3, 0]} />;
}

/**
 * High-craft procedural studio bag model used when a product does not yet have a custom .glb file.
 * Supports tote, crossbody, backpack, and clutch silhouettes and reacts dynamically to color swatches.
 */
function ProceduralBagModel({ shape = 'tote', colorHex = '#C8B8A2' }) {
  const leatherColor = colorHex || '#C8B8A2';
  const trimColor = '#2C2520';
  const brassColor = '#C5A059';

  if (shape === 'crossbody' || shape === 'clutch') {
    const isClutch = shape === 'clutch';
    return (
      <group position={[0, -0.05, 0]}>
        <RoundedBox args={[1.45, 1.05, 0.55]} radius={0.14} smoothness={4} castShadow>
          <meshStandardMaterial color={leatherColor} roughness={0.55} metalness={0.08} />
        </RoundedBox>
        {/* Front Flap */}
        <RoundedBox args={[1.47, 0.58, 0.12]} radius={0.08} smoothness={4} position={[0, 0.2, 0.27]} castShadow>
          <meshStandardMaterial color={leatherColor} roughness={0.5} metalness={0.1} />
        </RoundedBox>
        {/* Brass Clasp */}
        <mesh position={[0, -0.05, 0.34]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, 0.05, 24]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color={brassColor} roughness={0.25} metalness={0.85} />
        </mesh>
        {/* Strap */}
        {!isClutch ? (
          <mesh position={[0, 0.45, 0]} rotation={[0, 0, 0]}>
            <torusGeometry args={[0.78, 0.035, 16, 48, Math.PI]} />
            <meshStandardMaterial color={trimColor} roughness={0.6} />
          </mesh>
        ) : (
          <mesh position={[0, 0.58, 0]}>
            <torusGeometry args={[0.32, 0.04, 16, 36, Math.PI]} />
            <meshStandardMaterial color={leatherColor} roughness={0.5} />
          </mesh>
        )}
      </group>
    );
  }

  if (shape === 'backpack') {
    return (
      <group position={[0, -0.1, 0]}>
        <RoundedBox args={[1.35, 1.7, 0.65]} radius={0.2} smoothness={4} castShadow>
          <meshStandardMaterial color={leatherColor} roughness={0.62} metalness={0.05} />
        </RoundedBox>
        <RoundedBox args={[1.05, 0.62, 0.16]} radius={0.1} smoothness={4} position={[0, -0.35, 0.35]} castShadow>
          <meshStandardMaterial color={leatherColor} roughness={0.58} />
        </RoundedBox>
        <mesh position={[0, 0.9, 0]}>
          <torusGeometry args={[0.24, 0.04, 14, 32, Math.PI]} />
          <meshStandardMaterial color={trimColor} roughness={0.55} />
        </mesh>
        <mesh position={[0, -0.05, 0.38]}>
          <boxGeometry args={[0.8, 0.04, 0.04]} />
          <meshStandardMaterial color={brassColor} roughness={0.25} metalness={0.85} />
        </mesh>
      </group>
    );
  }

  // Default: Structured Everyday Tote
  return (
    <group position={[0, -0.15, 0]}>
      {/* Main Tote Body */}
      <RoundedBox args={[1.65, 1.32, 0.64]} radius={0.1} smoothness={4} castShadow>
        <meshStandardMaterial color={leatherColor} roughness={0.52} metalness={0.08} />
      </RoundedBox>
      {/* Subtle Reinforced Base */}
      <RoundedBox args={[1.68, 0.14, 0.67]} radius={0.05} smoothness={4} position={[0, -0.61, 0]}>
        <meshStandardMaterial color={trimColor} roughness={0.65} />
      </RoundedBox>
      {/* Front & Back Twin Handles */}
      <mesh position={[0, 0.66, 0.21]}>
        <torusGeometry args={[0.38, 0.04, 16, 48, Math.PI]} />
        <meshStandardMaterial color={trimColor} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.66, -0.21]}>
        <torusGeometry args={[0.38, 0.04, 16, 48, Math.PI]} />
        <meshStandardMaterial color={trimColor} roughness={0.5} />
      </mesh>
      {/* Brass Hardware Studs & Tag */}
      <mesh position={[-0.38, 0.56, 0.33]}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshStandardMaterial color={brassColor} roughness={0.22} metalness={0.88} />
      </mesh>
      <mesh position={[0.38, 0.56, 0.33]}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshStandardMaterial color={brassColor} roughness={0.22} metalness={0.88} />
      </mesh>
      <mesh position={[0, 0.42, 0.33]}>
        <boxGeometry args={[0.26, 0.06, 0.02]} />
        <meshStandardMaterial color={brassColor} roughness={0.25} metalness={0.85} />
      </mesh>
    </group>
  );
}

/**
 * Applies the 600ms easeOutCubic 15-degree entrance rotation specified in novira_minimalist_design_system.md,
 * followed by gentle ambient idle rotation.
 */
function AnimatedStageGroup({ children, autoRotate = true }) {
  const groupRef = useRef();
  const startTimeRef = useRef(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    if (startTimeRef.current === null) {
      startTimeRef.current = clock.elapsedTime;
    }

    const elapsed = clock.elapsedTime - startTimeRef.current;
    const introDuration = 0.6; // 600ms
    const introAngle = THREE.MathUtils.degToRad(15);

    if (elapsed < introDuration) {
      const t = elapsed / introDuration;
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      groupRef.current.rotation.y = -introAngle + introAngle * 2 * eased;
    } else if (autoRotate) {
      groupRef.current.rotation.y += 0.0035;
    }
  });

  return <group ref={groupRef}>{children}</group>;
}

export default function ProductThreeStage({
  modelUrl = '',
  proceduralShape = 'tote',
  colorHex = '#C8B8A2',
  autoRotate = true,
  className = 'w-full h-full',
}) {
  const fallbackProcedural = (
    <ProceduralBagModel shape={proceduralShape} colorHex={colorHex} />
  );

  return (
    <div className={className} style={{ background: 'radial-gradient(circle at 50% 42%, #FAF9F6 0%, #F2EFE9 75%)' }}>
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.4, 3.3], fov: 38 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.75} />
        <directionalLight position={[4, 6, 5]} intensity={1.15} castShadow />
        <directionalLight position={[-4, 3, -3]} intensity={0.4} />
        <Environment preset="studio" />

        <AnimatedStageGroup autoRotate={autoRotate}>
          {modelUrl ? (
            <ThreeErrorBoundary fallback={fallbackProcedural}>
              <Suspense fallback={fallbackProcedural}>
                <LoadedGltfModel url={modelUrl} colorHex={colorHex} />
              </Suspense>
            </ThreeErrorBoundary>
          ) : (
            fallbackProcedural
          )}
        </AnimatedStageGroup>

        <ContactShadows position={[0, -0.88, 0]} opacity={0.28} scale={5} blur={2.4} far={2} />
        <OrbitControls
          enablePan={false}
          enableDamping
          dampingFactor={0.06}
          minDistance={2.1}
          maxDistance={4.8}
          minPolarAngle={Math.PI / 5}
          maxPolarAngle={Math.PI / 1.85}
        />
      </Canvas>
    </div>
  );
}
