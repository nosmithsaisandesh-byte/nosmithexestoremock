import React, { Component, Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { Product } from '../types';

interface GarmentTextureSpec {
  cutout: string;
  normal: string;
  baseScale: number;
}

const GARMENT_SPEC_BY_ID: Record<string, GarmentTextureSpec> = {
  'void-01': {
    cutout: '/assets/products/cutouts/void01-front.png',
    normal: '/assets/textures/cotton-normal.png',
    baseScale: 1.0,
  },
  static: {
    cutout: '/assets/products/cutouts/static-tee-front.png',
    normal: '/assets/textures/cotton-normal.png',
    baseScale: 0.98,
  },
  afterhours: {
    cutout: '/assets/products/cutouts/afterhours-denim-front.png',
    normal: '/assets/textures/denim-normal.png',
    baseScale: 1.0,
  },
  glitch: {
    cutout: '/assets/products/cutouts/glitch-cargo-front.png',
    normal: '/assets/textures/ripstop-normal.png',
    baseScale: 1.0,
  },
  'chrome-99': {
    cutout: '/assets/products/cutouts/chrome99-front.png',
    normal: '/assets/textures/ripstop-normal.png',
    baseScale: 1.0,
  },
  signal: {
    cutout: '/assets/products/cutouts/signal-cap-front.png',
    normal: '/assets/textures/cotton-normal.png',
    baseScale: 0.42, // Proportional headwear scale
  },
};

const BLUR_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BLUR_FRAG = `
  precision highp float;
  uniform sampler2D uMap;
  uniform float uVel;
  varying vec2 vUv;

  void main() {
    float strength = clamp((abs(uVel) - 0.015) * 0.06, 0.0, 0.13);
    if (strength <= 0.001) discard;

    float dir = sign(uVel);
    vec4 acc = vec4(0.0);
    for (int i = 1; i <= 5; i++) {
      float fi = float(i) / 5.0;
      vec2 off = vec2(-dir * fi * strength, 0.0);
      float r = texture2D(uMap, vUv + off * 1.15).r;
      float g = texture2D(uMap, vUv + off).g;
      float b = texture2D(uMap, vUv + off * 0.85).b;
      float a = texture2D(uMap, vUv + off).a;
      float w = (1.0 - fi * 0.75);
      acc += vec4(r, g, b, a) * w;
    }
    acc /= 3.1;
    vec3 streak = mix(acc.rgb, vec3(0.553, 0.137, 0.220), 0.30);
    float alpha = acc.a * clamp(abs(uVel) * 0.20, 0.0, 0.52);
    if (alpha < 0.02) discard;
    gl_FragColor = vec4(streak, alpha);
  }
`;

interface GarmentMeshProps {
  product: Product;
  index: number;
  ringAngleRef: React.MutableRefObject<number>;
  velocityRef: React.MutableRefObject<number>;
  selectedIndex: number | null;
  hoveredIndex: number | null;
  activeColorHex: string;
  dragMovedRef: React.MutableRefObject<boolean>;
  isMobile: boolean;
  reducedMotion: boolean;
  onSelect: (index: number) => void;
  onHover: (index: number | null) => void;
}

const GarmentMesh: React.FC<GarmentMeshProps> = ({
  product,
  index,
  ringAngleRef,
  velocityRef,
  selectedIndex,
  hoveredIndex,
  activeColorHex,
  dragMovedRef,
  isMobile,
  reducedMotion,
  onSelect,
  onHover,
}) => {
  const spec = GARMENT_SPEC_BY_ID[product.id] ?? GARMENT_SPEC_BY_ID['void-01'];

  const [rawColorMap, rawNormalMap, rawRoughMap] = useLoader(THREE.TextureLoader, [
    spec.cutout,
    spec.normal,
    '/assets/textures/cotton-roughness.png',
  ]);

  const { colorMap, normalMap, roughMap } = useMemo(() => {
    const cm = rawColorMap.clone();
    cm.colorSpace = THREE.SRGBColorSpace;
    cm.needsUpdate = true;
    const nm = rawNormalMap.clone();
    nm.wrapS = nm.wrapT = THREE.RepeatWrapping;
    nm.repeat.set(3, 3);
    nm.needsUpdate = true;
    const rm = rawRoughMap.clone();
    rm.wrapS = rm.wrapT = THREE.RepeatWrapping;
    rm.repeat.set(3, 3);
    rm.needsUpdate = true;
    return { colorMap: cm, normalMap: nm, roughMap: rm };
  }, [rawColorMap, rawNormalMap, rawRoughMap]);

  // Gentle curved garment shell (eliminates self-occlusion clipping on headwear & garments)
  const isCap = product.id === 'signal';
  const { outerGeo, innerGeo } = useMemo(() => {
    const img = rawColorMap.image as { width?: number; height?: number } | undefined;
    const aspect = img?.width && img?.height ? img.width / img.height : 1;
    if (isCap) {
      const capW = 1.65;
      const capH = capW / Math.max(aspect, 0.8);
      const outer = new THREE.PlaneGeometry(capW, capH, 24, 24);
      const pos = outer.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const nx = pos.getX(i) / (capW * 0.5);
        pos.setZ(i, (1 - nx * nx) * 0.14);
      }
      outer.computeVertexNormals();
      const inner = outer.clone();
      inner.translate(0, 0, -0.04);
      return { outerGeo: outer, innerGeo: inner };
    }
    const height = 2.0;
    const radius = 1.4;
    const thetaLen = 0.85;
    const zOff = -1.25;
    const outer = new THREE.CylinderGeometry(
      radius,
      radius,
      height,
      64,
      64,
      true,
      -thetaLen * 0.5,
      thetaLen
    );
    outer.translate(0, 0, zOff);
    const inner = new THREE.CylinderGeometry(
      radius - 0.04,
      radius - 0.04,
      height,
      64,
      64,
      true,
      -thetaLen * 0.5,
      thetaLen
    );
    inner.translate(0, 0, zOff);
    return { outerGeo: outer, innerGeo: inner };
  }, [isCap, rawColorMap]);

  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const blurMatRef = useRef<THREE.ShaderMaterial>(null);

  const blurUniforms = useMemo(
    () => ({
      uMap: { value: colorMap },
      uVel: { value: 0 },
    }),
    [colorMap]
  );

  const whiteCol = useMemo(() => new THREE.Color('#ffffff'), []);
  const targetTintCol = useMemo(() => new THREE.Color('#ffffff'), []);
  const scaleBounceRef = useRef(0);
  const prevColorRef = useRef(activeColorHex);

  useEffect(() => {
    if (selectedIndex === index && prevColorRef.current !== activeColorHex) {
      scaleBounceRef.current = 0.085;
    }
    prevColorRef.current = activeColorHex;
  }, [activeColorHex, selectedIndex, index]);

  useFrame((state, rawDelta) => {
    const grp = groupRef.current;
    if (!grp) return;

    const delta = Math.min(rawDelta, 0.05);
    const damp = 1 - Math.exp(-9.0 * delta);
    scaleBounceRef.current *= Math.exp(-10.0 * delta);

    const isSelected = selectedIndex === index;
    const someoneElseSelected = selectedIndex !== null && !isSelected;

    if (matRef.current) {
      if (isSelected) {
        const isDefault = activeColorHex.toLowerCase() === product.colors[0]?.hex.toLowerCase();
        targetTintCol.set(isDefault ? '#ffffff' : activeColorHex);
      } else {
        targetTintCol.copy(whiteCol);
      }
      matRef.current.color.lerp(targetTintCol, damp);
    }

    if (blurMatRef.current) {
      blurMatRef.current.uniforms.uVel.value = isSelected ? 0 : velocityRef.current;
    }

    // BUNTO° horizontal ellipse geometry
    const rx = isMobile ? 2.3 : 3.8;
    const rz = isMobile ? 1.7 : 2.6;
    const cy = 0.12;
    const dropY = 0.62;
    const theta = ringAngleRef.current + (index * Math.PI * 2) / 6;
    const k = (1 + Math.cos(theta)) * 0.5;
    const ringX = Math.sin(theta) * rx;
    const ringZ = Math.cos(theta) * rz - 0.6;
    const t = state.clock.elapsedTime;
    const breath = reducedMotion || isSelected ? 0 : Math.sin(t * 1.3 + index) * 0.035;
    const ringY = cy - (1 - k) * dropY + breath;

    if (isSelected) {
      const targetX = isMobile ? 0.0 : -1.85;
      const targetY = isMobile ? 0.35 : 0.05;
      const targetZ = isMobile ? 1.5 : 1.5;
      const selScale = spec.baseScale * (isMobile ? 1.05 : 1.26) * (1 + scaleBounceRef.current);

      grp.position.x = THREE.MathUtils.lerp(grp.position.x, targetX, damp);
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, targetY, damp);
      grp.position.z = THREE.MathUtils.lerp(grp.position.z, targetZ, damp);

      grp.scale.x = THREE.MathUtils.lerp(grp.scale.x, selScale, damp);
      grp.scale.y = THREE.MathUtils.lerp(grp.scale.y, selScale, damp);
      grp.scale.z = THREE.MathUtils.lerp(grp.scale.z, selScale, damp);

      grp.rotation.y = THREE.MathUtils.lerp(grp.rotation.y, 0.05, damp);
      grp.rotation.z = THREE.MathUtils.lerp(grp.rotation.z, 0, damp);
      grp.rotation.x = THREE.MathUtils.lerp(grp.rotation.x, 0, damp);
    } else if (someoneElseSelected) {
      const fastDamp = 1 - Math.exp(-13.5 * delta);
      const outX = ringX >= 0 ? 4.5 : -4.5;
      grp.position.x = THREE.MathUtils.lerp(grp.position.x, outX, fastDamp);
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, -0.8, fastDamp);
      grp.position.z = THREE.MathUtils.lerp(grp.position.z, -6.0, fastDamp);

      grp.scale.x = THREE.MathUtils.lerp(grp.scale.x, 0, fastDamp);
      grp.scale.y = THREE.MathUtils.lerp(grp.scale.y, 0, fastDamp);
      grp.scale.z = THREE.MathUtils.lerp(grp.scale.z, 0, fastDamp);
    } else {
      const hoverBoost = hoveredIndex === index ? 1.07 : 1.0;
      const ringScale = spec.baseScale * (0.70 + 0.36 * k) * hoverBoost;

      grp.position.x = THREE.MathUtils.lerp(grp.position.x, ringX, damp);
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, ringY, damp);
      grp.position.z = THREE.MathUtils.lerp(grp.position.z, ringZ, damp);

      grp.scale.x = THREE.MathUtils.lerp(grp.scale.x, ringScale, damp);
      grp.scale.y = THREE.MathUtils.lerp(grp.scale.y, ringScale, damp);
      grp.scale.z = THREE.MathUtils.lerp(grp.scale.z, ringScale, damp);

      const outwardLean = -Math.sin(theta) * 0.157;
      const targetYaw = Math.sin(theta) * 0.32;
      grp.rotation.z = THREE.MathUtils.lerp(grp.rotation.z, outwardLean, damp);
      grp.rotation.y = THREE.MathUtils.lerp(grp.rotation.y, targetYaw, damp);
      grp.rotation.x = THREE.MathUtils.lerp(grp.rotation.x, 0.03, damp);
    }
  });

  return (
    <group
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation();
        if (dragMovedRef.current) return;
        onSelect(index);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (selectedIndex === null) {
          document.body.style.cursor = 'pointer';
          onHover(index);
        }
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
        onHover(null);
      }}
    >
      {/* Front Curved Garment Shell (alphaTest: 0.45, depthWrite: true, DoubleSide) */}
      <mesh geometry={outerGeo} castShadow receiveShadow>
        <meshStandardMaterial
          ref={matRef}
          map={colorMap}
          normalMap={normalMap}
          normalScale={new THREE.Vector2(0.35, 0.35)}
          roughnessMap={roughMap}
          roughness={0.78}
          metalness={0.08}
          alphaTest={0.45}
          depthWrite
          transparent={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Solid Dark Interior Lining Shell for 360° Volume */}
      <mesh geometry={innerGeo} castShadow>
        <meshStandardMaterial
          map={colorMap}
          color="#09090B"
          roughness={0.92}
          metalness={0.05}
          alphaTest={0.45}
          depthWrite
          transparent={false}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Velocity-Linked Directional Motion Blur Trail */}
      <mesh position={[0, 0, -0.05]}>
        <planeGeometry args={[1.65, 2.05]} />
        <shaderMaterial
          ref={blurMatRef}
          vertexShader={BLUR_VERT}
          fragmentShader={BLUR_FRAG}
          uniforms={blurUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
};

interface RingSceneProps {
  ringProducts: Product[];
  selectedIndex: number | null;
  hoveredIndex: number | null;
  activeColorHex: string;
  ringAngleRef: React.MutableRefObject<number>;
  velocityRef: React.MutableRefObject<number>;
  isDraggingRef: React.MutableRefObject<boolean>;
  dragMovedRef: React.MutableRefObject<boolean>;
  snapTargetAngleRef: React.MutableRefObject<number | null>;
  reducedMotion: boolean;
  onSelect: (index: number) => void;
  onHover: (index: number | null) => void;
  onFrontIndexChange: (index: number) => void;
  onCanvasReady: (canvas: HTMLCanvasElement) => void;
}

const RingScene: React.FC<RingSceneProps> = ({
  ringProducts,
  selectedIndex,
  hoveredIndex,
  activeColorHex,
  ringAngleRef,
  velocityRef,
  isDraggingRef,
  dragMovedRef,
  snapTargetAngleRef,
  reducedMotion,
  onSelect,
  onHover,
  onFrontIndexChange,
  onCanvasReady,
}) => {
  const { size, gl, camera } = useThree();
  const isMobile = size.width < 768;
  const lastFrontRef = useRef<number>(0);

  useEffect(() => {
    onCanvasReady(gl.domElement);
  }, [gl.domElement, onCanvasReady]);

  // Clean Exit Camera Reset when leaving 360° inspection
  useEffect(() => {
    if (selectedIndex === null) {
      camera.position.set(0, 0.25, 7.6);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    }
  }, [selectedIndex, camera]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    if (selectedIndex === null) {
      if (snapTargetAngleRef.current !== null && !isDraggingRef.current) {
        const diff = snapTargetAngleRef.current - ringAngleRef.current;
        ringAngleRef.current += diff * (1 - Math.exp(-7.5 * delta));
        velocityRef.current = diff * 3.5;
        if (Math.abs(diff) < 0.008) {
          snapTargetAngleRef.current = null;
          velocityRef.current = 0;
        }
      } else if (!isDraggingRef.current) {
        ringAngleRef.current += velocityRef.current * delta;
        velocityRef.current *= Math.pow(0.92, delta * 60);

        const autoSpeed = reducedMotion || hoveredIndex !== null ? 0 : (Math.PI * 2) / 25.2;
        if (Math.abs(velocityRef.current) < 0.14) {
          ringAngleRef.current += autoSpeed * delta;
        }
      }

      let bestIdx = 0;
      let bestCos = -2;
      for (let i = 0; i < ringProducts.length; i++) {
        const th = ringAngleRef.current + (i * Math.PI * 2) / 6;
        const c = Math.cos(th);
        if (c > bestCos) {
          bestCos = c;
          bestIdx = i;
        }
      }
      if (bestIdx !== lastFrontRef.current) {
        lastFrontRef.current = bestIdx;
        onFrontIndexChange(bestIdx);
      }
    }
  });

  const orbitTarget: [number, number, number] = isMobile ? [0, 0.35, 1.5] : [-1.85, 0.05, 1.5];

  return (
    <>
      <fog attach="fog" args={['#080808', 7.4, 14.5]} />

      <ambientLight intensity={0.68} />
      <directionalLight
        position={[3.8, 5.2, 5.0]}
        intensity={2.4}
        color="#F2F0ED"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <spotLight position={[-4.5, 3.5, -3.5]} intensity={3.1} angle={0.65} penumbra={0.8} color="#8D2338" />
      <pointLight position={[3.0, 0.6, 3.0]} intensity={1.15} color="#B8B8B8" />

      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.4} position={[0, 4, 2]} scale={[8, 4, 1]} rotation-x={Math.PI / 2} color="#F2F0ED" />
        <Lightformer form="rect" intensity={1.8} position={[5, 1, 1]} scale={[3, 6, 1]} rotation-y={-Math.PI / 2} color="#B8B8B8" />
        <Lightformer form="rect" intensity={2.6} position={[-5, 1.5, -2]} scale={[3, 6, 1]} rotation-y={Math.PI / 2} color="#8D2338" />
      </Environment>

      {/* Dedicated 360° Studio Environment (Pedestal + Oxblood Calibration Pillars) */}
      {selectedIndex !== null && (
        <group position={orbitTarget}>
          <mesh position={[0, -1.65, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[1.65, 64]} />
            <meshStandardMaterial color="#11090d" roughness={0.44} metalness={0.35} />
          </mesh>
          <mesh position={[0, -1.64, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.62, 1.65, 64]} />
            <meshBasicMaterial color="#8D2338" transparent opacity={0.72} />
          </mesh>
          {/* Left & Right Vertical Oxblood Calibration Pillars */}
          <mesh position={[-1.45, 0, -0.3]}>
            <boxGeometry args={[0.014, 3.3, 0.014]} />
            <meshBasicMaterial color="#8D2338" transparent opacity={0.75} />
          </mesh>
          <mesh position={[1.45, 0, -0.3]}>
            <boxGeometry args={[0.014, 3.3, 0.014]} />
            <meshBasicMaterial color="#8D2338" transparent opacity={0.75} />
          </mesh>
        </group>
      )}

      {ringProducts.map((product, i) => (
        <GarmentMesh
          key={product.id}
          product={product}
          index={i}
          ringAngleRef={ringAngleRef}
          velocityRef={velocityRef}
          selectedIndex={selectedIndex}
          hoveredIndex={hoveredIndex}
          activeColorHex={activeColorHex}
          dragMovedRef={dragMovedRef}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          onSelect={onSelect}
          onHover={onHover}
        />
      ))}

      {selectedIndex !== null && (
        <OrbitControls
          makeDefault
          target={orbitTarget}
          enablePan={false}
          enableZoom={false}
          enableDamping
          dampingFactor={0.08}
        />
      )}

      <ContactShadows
        position={[0, -1.25, 0.5]}
        opacity={0.82}
        scale={14}
        blur={2.6}
        far={4.2}
        color="#000000"
      />
    </>
  );
};

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export interface GarmentRing3DProps {
  ringProducts: Product[];
  selectedIndex: number | null;
  hoveredIndex: number | null;
  activeColorHex: string;
  activeTrimHex: string;
  reducedMotion: boolean;
  ringAngleRef: React.MutableRefObject<number>;
  velocityRef: React.MutableRefObject<number>;
  snapTargetAngleRef: React.MutableRefObject<number | null>;
  onSelect: (index: number) => void;
  onHover: (index: number | null) => void;
  onFrontIndexChange: (index: number) => void;
  onCanvasReady: (canvas: HTMLCanvasElement) => void;
}

export const GarmentRing3D: React.FC<GarmentRing3DProps> = ({
  ringProducts,
  selectedIndex,
  hoveredIndex,
  activeColorHex,
  reducedMotion,
  ringAngleRef,
  velocityRef,
  snapTargetAngleRef,
  onSelect,
  onHover,
  onFrontIndexChange,
  onCanvasReady,
}) => {
  const isDraggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const lastXRef = useRef(0);
  const lastTimeRef = useRef(0);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (selectedIndex !== null) return;
    isDraggingRef.current = true;
    dragMovedRef.current = false;
    lastXRef.current = e.clientX;
    lastTimeRef.current = performance.now();
    snapTargetAngleRef.current = null;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (selectedIndex !== null || !isDraggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    if (Math.abs(dx) > 3) dragMovedRef.current = true;

    const now = performance.now();
    const dt = Math.max(8, now - lastTimeRef.current) / 1000;
    const deltaAngle = dx * 0.0068;
    ringAngleRef.current += deltaAngle;
    velocityRef.current = THREE.MathUtils.clamp(deltaAngle / dt, -6.5, 6.5);

    lastXRef.current = e.clientX;
    lastTimeRef.current = now;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const activeFallbackProduct = ringProducts[selectedIndex ?? 0] ?? ringProducts[0];

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      style={{ touchAction: 'pan-y' }}
      className="relative h-full w-full select-none cursor-grab active:cursor-grabbing"
    >
      <WebGLErrorBoundary
        fallback={
          <div className="flex h-full w-full items-center justify-center p-8">
            <img
              src={activeFallbackProduct.primaryImage}
              alt={activeFallbackProduct.name}
              className="max-h-[65vh] object-contain"
            />
          </div>
        }
      >
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 0.25, 7.6], fov: 38, near: 0.1, far: 100 }}
          gl={{
            alpha: true,
            antialias: true,
            preserveDrawingBuffer: true,
            powerPreference: 'high-performance',
          }}
        >
          <Suspense fallback={null}>
            <RingScene
              ringProducts={ringProducts}
              selectedIndex={selectedIndex}
              hoveredIndex={hoveredIndex}
              activeColorHex={activeColorHex}
              ringAngleRef={ringAngleRef}
              velocityRef={velocityRef}
              isDraggingRef={isDraggingRef}
              dragMovedRef={dragMovedRef}
              snapTargetAngleRef={snapTargetAngleRef}
              reducedMotion={reducedMotion}
              onSelect={onSelect}
              onHover={onHover}
              onFrontIndexChange={onFrontIndexChange}
              onCanvasReady={onCanvasReady}
            />
          </Suspense>
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
};
