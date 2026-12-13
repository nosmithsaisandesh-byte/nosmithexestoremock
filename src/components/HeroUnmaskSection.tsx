import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, Crosshair, ExternalLink, X } from 'lucide-react';
import * as THREE from 'three';

interface KitSpec {
  id: string;
  tag: string;
  title: string;
  jinki: string;
  animaSync: number;
  price: string;
  productId: string;
  summary: string;
  anchorClass: string;
  lineDir: 'left' | 'right';
}

const KIT_SPECS: KitSpec[] = [
  {
    id: 'hood',
    tag: 'TRK 01 // HEAVY_HOOD',
    title: 'VOID_01 CROSS-STITCH HOODIE',
    jinki: 'SPEC_01 // 520GSM FLEECE',
    animaSync: 98,
    price: '₹8,499',
    productId: 'void-01',
    summary:
      '520GSM Heavyweight Fleece · Silver Safety-Pin Cluster · Exposed Oxblood Cross-Seam Detailing.',
    anchorClass: 'top-[54%] left-[clamp(16px,12vw,200px)]',
    lineDir: 'right',
  },
  {
    id: 'visor',
    tag: 'TRK 02 // VISOR + RIG',
    title: 'DROP_001 UTILITY RIG',
    jinki: 'SPEC_04 // TACTICAL SLING',
    animaSync: 96,
    price: '₹8,999',
    productId: 'glitch',
    summary:
      'Smoked Anti-Fog Lens · Matte Respirator Shell · 4L Welded Cordura Crossbody Sling.',
    anchorClass: 'top-[68%] right-[clamp(16px,12vw,200px)]',
    lineDir: 'left',
  },
];

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  uniform sampler2D uTexA;
  uniform sampler2D uTexB;
  uniform sampler2D uTrail;
  uniform float uTime;
  uniform float uCanvasAspect;
  uniform float uTexAspect;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec2 uv = vUv;
    if (uCanvasAspect > uTexAspect) {
      float scale = uCanvasAspect / uTexAspect;
      uv.x = (uv.x - 0.5) * scale + 0.5;
    } else {
      float scale = uTexAspect / uCanvasAspect;
      uv.y = uv.y * scale;
    }

    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
      discard;
    }

    vec4 texA = texture2D(uTexA, uv);
    vec4 texB = texture2D(uTexB, uv);
    float alphaMask = max(texA.a, texB.a);
    if (alphaMask < 0.02) discard;

    float rawTrail = texture2D(uTrail, vUv).r;
    if (rawTrail < 0.01) {
      gl_FragColor = vec4(texA.rgb * texA.a, texA.a);
      return;
    }

    float nz = vnoise(uv * vec2(14.0, 9.3) + uTime * vec2(0.35, -0.2)) * 0.55
             + vnoise(uv * vec2(34.0, 22.0) - uTime * 0.5) * 0.45;
    float tr = rawTrail + (nz - 0.5) * 0.14 * smoothstep(0.02, 0.18, rawTrail);

    float m = smoothstep(0.40, 0.47, tr);
    vec3 rgb = mix(texA.rgb, texB.rgb, m);

    float band = smoothstep(0.38, 0.425, tr) * (1.0 - smoothstep(0.435, 0.48, tr));
    float coreLine = smoothstep(0.415, 0.43, tr) * (1.0 - smoothstep(0.43, 0.445, tr));

    vec3 oxblood = vec3(0.553, 0.137, 0.220); // #8D2338 Oxblood
    vec3 boneInk = vec3(0.835, 0.788, 0.729); // #D5C9BA Bone
    rgb = mix(rgb, oxblood, band * 0.78);
    rgb = mix(rgb, boneInk, coreLine * 0.60);

    float outA = mix(texA.a, texB.a, m);
    gl_FragColor = vec4(rgb * outA, outA);
  }
`;

export const HeroUnmaskSection: React.FC<{ onScrollToRing?: () => void }> = ({
  onScrollToRing,
}) => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const [activeSpec, setActiveSpec] = useState<KitSpec | null>(null);
  const [hoveredTag, setHoveredTag] = useState<string | null>(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [webglReady, setWebglReady] = useState(false);

  const pointerNormRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0.5,
    y: 0.45,
    active: false,
  });

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        premultipliedAlpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const w = Math.max(320, host.clientWidth);
    const h = Math.max(380, host.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    host.innerHTML = '';
    host.appendChild(renderer.domElement);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const trailCanvas = document.createElement('canvas');
    trailCanvas.width = 360;
    trailCanvas.height = 239;
    const tCtx = trailCanvas.getContext('2d');
    if (tCtx) {
      tCtx.fillStyle = '#000000';
      tCtx.fillRect(0, 0, 360, 239);
    }
    const trailTex = new THREE.CanvasTexture(trailCanvas);
    trailTex.minFilter = THREE.LinearFilter;
    trailTex.magFilter = THREE.LinearFilter;

    const loader = new THREE.TextureLoader();
    let loaded = 0;
    const uniforms = {
      uTexA: { value: null as unknown as THREE.Texture },
      uTexB: { value: null as unknown as THREE.Texture },
      uTrail: { value: trailTex },
      uTime: { value: 0 },
      uCanvasAspect: { value: w / h },
      uTexAspect: { value: 1.5059 },
    };

    const onLoad = () => {
      loaded += 1;
      if (texA.image && texA.image.width && texA.image.height) {
        uniforms.uTexAspect.value = texA.image.width / texA.image.height;
      }
      if (loaded >= 2) setWebglReady(true);
    };
    const texA = loader.load('/assets/campaign/hero-male-masked.png', onLoad);
    const texB = loader.load('/assets/campaign/hero-male-unmasked.png', onLoad);
    texA.colorSpace = THREE.SRGBColorSpace;
    texB.colorSpace = THREE.SRGBColorSpace;
    uniforms.uTexA.value = texA;
    uniforms.uTexB.value = texB;

    const mat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
    });

    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));

    let lastTime = performance.now();
    const renderLoop = (now: number) => {
      const dtMs = Math.min(50, now - lastTime);
      lastTime = now;
      uniforms.uTime.value = now * 0.001;

      if (tCtx) {
        const decay = 1 - Math.pow(0.05, dtMs / 850);
        tCtx.fillStyle = `rgba(0, 0, 0, ${decay})`;
        tCtx.fillRect(0, 0, 360, 239);

        if (pointerNormRef.current.active) {
          const px = pointerNormRef.current.x * 360;
          const py = pointerNormRef.current.y * 239;
          const r = 56;
          const g = tCtx.createRadialGradient(px, py, 5, px, py, r);
          g.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
          g.addColorStop(0.55, 'rgba(255, 255, 255, 0.55)');
          g.addColorStop(1, 'rgba(255, 255, 255, 0)');
          tCtx.fillStyle = g;
          tCtx.beginPath();
          tCtx.arc(px, py, r, 0, Math.PI * 2);
          tCtx.fill();
        }
        trailTex.needsUpdate = true;
      }

      renderer?.render(scene, camera);
      rafId = requestAnimationFrame(renderLoop);
    };
    rafId = requestAnimationFrame(renderLoop);

    const onResize = () => {
      if (!host || !renderer) return;
      const nw = Math.max(320, host.clientWidth);
      const nh = Math.max(380, host.clientHeight);
      renderer.setSize(nw, nh);
      uniforms.uCanvasAspect.value = nw / nh;
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer?.dispose();
      mat.dispose();
      texA.dispose();
      texB.dispose();
      trailTex.dispose();
    };
  }, []);

  const handleSectionMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!sectionRef.current) return;
    if (!shouldReduceMotion) {
      const rect = sectionRef.current.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      setParallax({ x: nx, y: ny });
    }

    if (canvasHostRef.current) {
      const mRect = canvasHostRef.current.getBoundingClientRect();
      const mx = (e.clientX - mRect.left) / mRect.width;
      const my = (e.clientY - mRect.top) / mRect.height;
      pointerNormRef.current = {
        x: Math.max(0, Math.min(1, mx)),
        y: Math.max(0, Math.min(1, my)),
        active: mx >= -0.04 && mx <= 1.04 && my >= -0.04 && my <= 1.04,
      };
    }
  };

  return (
    <section
      ref={sectionRef}
      onPointerMove={handleSectionMove}
      onPointerLeave={() => {
        pointerNormRef.current.active = false;
        setParallax({ x: 0, y: 0 });
      }}
      className="relative min-h-[760px] h-[100svh] w-full overflow-hidden bg-[#080808] pt-16 text-[#F2F0ED] flex flex-col justify-between"
    >
      {/* Beat 4 Ambient Architectural Campaign Video Backdrop */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: shouldReduceMotion ? 0 : 1.25, duration: shouldReduceMotion ? 0 : 0.6 }}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <video
          autoPlay
          loop
          muted
          playsInline
          poster="/assets/campaign/corridor-trio.jpg"
          className="h-full w-full object-cover opacity-[0.14] mix-blend-screen"
        >
          <source src="/assets/video/clip-01-system-boot.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-[#080808]/90 via-[#080808]/45 to-[#080808]" />
      </motion.div>

      {/* Architectural Topographic Contour Hairlines */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        style={{
          transform: `translate3d(${-parallax.x * 8}px, ${-parallax.y * 6}px, 0)`,
          maskImage: 'radial-gradient(ellipse 46% 56% at 50% 48%, transparent 34%, #000 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse 46% 56% at 50% 48%, transparent 34%, #000 80%)',
        }}
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25 transition-transform duration-300 ease-out"
      >
        {[130, 190, 260, 340, 430, 525].map((r, i) => (
          <ellipse
            key={r}
            cx={600 + (i % 2 === 0 ? 24 : -20)}
            cy={400 + (i % 3 === 0 ? -16 : 12)}
            rx={r * 1.35}
            ry={r * 0.78}
            fill="none"
            stroke="#B8B8B8"
            strokeWidth={i % 2 === 0 ? 0.9 : 0.6}
            strokeDasharray={i % 3 === 0 ? '6 8' : undefined}
          />
        ))}
      </svg>

      {/* Subtle Oxblood Architectural Corner Accents */}
      <div
        id="chevTR"
        aria-hidden="true"
        style={{ transform: `translate3d(${-parallax.x * 16}px, ${-parallax.y * 12}px, 0)` }}
        className="pointer-events-none absolute top-20 right-4 sm:right-8 z-[2] h-16 w-16 border-t border-r border-[#8D2338]/75 transition-transform duration-200"
      />
      <div
        id="chevL"
        aria-hidden="true"
        style={{ transform: `translate3d(${-parallax.x * 16}px, ${-parallax.y * 12}px, 0)` }}
        className="pointer-events-none absolute bottom-20 left-4 sm:left-8 z-[2] h-16 w-16 border-b border-l border-[#8D2338]/75 transition-transform duration-200"
      />

      {/* Beat 1–3: Initializing Progress Telemetry + Unobstructed Monumental Typography + Oxblood Light-Scan */}
      <div
        id="wm"
        style={{ transform: `translate3d(${-parallax.x * 10}px, ${-parallax.y * 6}px, 0)` }}
        className="relative z-10 mx-auto mt-3 sm:mt-5 w-full max-w-[1440px] px-4 sm:px-8 transition-transform duration-200"
      >
        {/* Beat 1 (0.0s - 0.35s): INITIALIZING_DROP_001 + 1px Oxblood progress rule */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.35, ease: 'easeOut' }}
          className="mb-2 flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.26em] text-[#B8B8B8]"
        >
          <span className="text-[#B8B8B8]">INITIALIZING_DROP_001</span>
          <span className="hidden sm:inline text-[#D5C9BA]">DROP_001 // ATELIER ARCHIVE</span>
          <span className="text-[#8D2338]">EST. 2026</span>
        </motion.div>

        <div className="mb-3 h-[1px] w-full bg-[rgba(213,201,186,0.14)] overflow-hidden">
          <motion.div
            initial={shouldReduceMotion ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: '0% 50%' }}
            className="h-full w-full bg-[#8D2338]"
          />
        </div>

        {/* Registration brackets + 5.5s geometric chevron/bar morph framing the wordmark */}
        <div className="relative py-2 sm:py-3">
          <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 border-t border-l border-[#B8B8B8]/70" />
          <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 h-2.5 w-2.5 border-t border-r border-[#8D2338]" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l border-[#8D2338]" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 border-b border-r border-[#B8B8B8]/70" />

          {/* Continuous 5.5s Loading.gif-inspired geometric morph accents flanking NOSMITH.EXE */}
          {!shouldReduceMotion && (
            <>
              <svg
                aria-hidden="true"
                viewBox="0 0 80 48"
                className="pointer-events-none hidden md:block absolute -left-2 top-1/2 -translate-y-1/2 w-12 h-8 opacity-85"
                fill="none"
              >
                <motion.path
                  stroke="#8D2338"
                  strokeWidth="2"
                  fill="rgba(57, 13, 25, 0.45)"
                  d="M 10 12 L 32 12 L 42 24 L 32 36 L 10 36 L 20 24 Z"
                  animate={{
                    d: [
                      'M 10 12 L 32 12 L 42 24 L 32 36 L 10 36 L 20 24 Z',
                      'M 14 8 L 54 14 L 58 24 L 54 34 L 14 40 L 28 24 Z',
                      'M 18 18 L 62 18 L 62 24 L 62 30 L 18 30 L 18 24 Z',
                      'M 10 12 L 32 12 L 42 24 L 32 36 L 10 36 L 20 24 Z',
                    ],
                  }}
                  transition={{ duration: 5.5, repeat: Infinity, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.path
                  stroke="#B8B8B8"
                  strokeWidth="1.2"
                  d="M 28 16 L 48 16 L 54 24 L 48 32 L 28 32 L 34 24 Z"
                  animate={{
                    d: [
                      'M 28 16 L 48 16 L 54 24 L 48 32 L 28 32 L 34 24 Z',
                      'M 12 20 L 66 20 L 66 24 L 66 28 L 12 28 L 12 24 Z',
                      'M 22 10 L 42 10 L 50 24 L 42 38 L 22 38 L 30 24 Z',
                      'M 28 16 L 48 16 L 54 24 L 48 32 L 28 32 L 34 24 Z',
                    ],
                  }}
                  transition={{ duration: 5.5, repeat: Infinity, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>

              <svg
                aria-hidden="true"
                viewBox="0 0 80 48"
                className="pointer-events-none hidden md:block absolute -right-2 top-1/2 -translate-y-1/2 w-12 h-8 opacity-85"
                fill="none"
              >
                <motion.path
                  stroke="#8D2338"
                  strokeWidth="2"
                  fill="rgba(57, 13, 25, 0.45)"
                  d="M 70 12 L 48 12 L 38 24 L 48 36 L 70 36 L 60 24 Z"
                  animate={{
                    d: [
                      'M 70 12 L 48 12 L 38 24 L 48 36 L 70 36 L 60 24 Z',
                      'M 66 8 L 26 14 L 22 24 L 26 34 L 66 40 L 52 24 Z',
                      'M 62 18 L 18 18 L 18 24 L 18 30 L 62 30 L 62 24 Z',
                      'M 70 12 L 48 12 L 38 24 L 48 36 L 70 36 L 60 24 Z',
                    ],
                  }}
                  transition={{ duration: 5.5, repeat: Infinity, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.path
                  stroke="#B8B8B8"
                  strokeWidth="1.2"
                  d="M 52 16 L 32 16 L 26 24 L 32 32 L 52 32 L 46 24 Z"
                  animate={{
                    d: [
                      'M 52 16 L 32 16 L 26 24 L 32 32 L 52 32 L 46 24 Z',
                      'M 68 20 L 14 20 L 14 24 L 14 28 L 68 28 L 68 24 Z',
                      'M 58 10 L 38 10 L 30 24 L 38 38 L 58 38 L 50 24 Z',
                      'M 52 16 L 32 16 L 26 24 L 32 32 L 52 32 L 46 24 Z',
                    ],
                  }}
                  transition={{ duration: 5.5, repeat: Infinity, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
            </>
          )}

          {/* Beat 2 (0.35s - 1.05s) + continuous 5.5s wdth morph */}
          <div className="relative overflow-hidden">
            <motion.h1
              initial={
                shouldReduceMotion
                  ? false
                  : { opacity: 0, y: '28%' }
              }
              animate={{ opacity: 1, y: '0%' }}
              transition={{
                delay: shouldReduceMotion ? 0 : 0.35,
                duration: shouldReduceMotion ? 0 : 0.7,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`font-display uppercase leading-[0.88] text-[clamp(1.6rem,6.8vw,6.5rem)] text-center select-none whitespace-nowrap px-2 ${shouldReduceMotion ? '' : 'animate-hero-wdth-morph'
                }`}
            >
              <span className="text-chrome">NOSMITH</span>
              <span className="text-[#E63242] animate-exe-broadcast">.EXE</span>
            </motion.h1>

            {/* Beat 3 + Continuous 5.5s Oxblood & Bone Light Sweep across glyphs */}
            {!shouldReduceMotion && (
              <motion.div
                aria-hidden="true"
                initial={{ x: '-110%', opacity: 0 }}
                animate={{ x: '130%', opacity: [0, 0.85, 0.85, 0] }}
                transition={{
                  delay: 0.95,
                  duration: 1.4,
                  repeat: Infinity,
                  repeatDelay: 4.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(141, 35, 56, 0.42) 44%, rgba(213, 201, 186, 0.34) 50%, rgba(141, 35, 56, 0.42) 56%, transparent 100%)',
                }}
              />
            )}
              {/* Geometric Oxblood & Brushed Silver Leading Bar matching KineticHeading */}
              <motion.div
                aria-hidden="true"
                initial={shouldReduceMotion ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: shouldReduceMotion ? 0 : 0.45, duration: shouldReduceMotion ? 0 : 0.55, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: '0% 50%' }}
                className="mx-auto mt-2 flex h-[2px] w-full max-w-[920px] overflow-hidden"
              >
                <span className="h-full w-3/4 bg-[#8D2338]" />
                <span className="h-full w-1/4 bg-[#B8B8B8]/80" />
              </motion.div>
            </div>
          </div>
      </div>

      {/* Beat 4 (1.25s - 1.85s): Male Editorial Campaign Portrait & WebGL Unmask Canvas */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          delay: shouldReduceMotion ? 0 : 1.25,
          duration: shouldReduceMotion ? 0 : 0.6,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 items-end justify-center px-4"
      >
        <div
          id="model"
          className="relative h-[58vh] min-h-[360px] max-h-[640px] w-full max-w-[820px] overflow-visible"
        >
          {!webglReady && (
            <img
              src="/assets/campaign/hero-male-masked.png"
              alt="NOSMITH.EXE Masked Male Streetwear Model"
              className="pointer-events-none absolute inset-0 h-full w-full object-contain object-bottom"
            />
          )}
          <div ref={canvasHostRef} className="h-full w-full cursor-crosshair" />
        </div>

        {/* Architectural Kit Spec Tags */}
        <div id="tags" className="pointer-events-none absolute inset-0 mx-auto max-w-[1440px]">
          {KIT_SPECS.map((kit) => (
            <div
              key={kit.id}
              style={{ transform: `translate3d(${-parallax.x * 18}px, ${-parallax.y * 12}px, 0)` }}
              className={`pointer-events-auto absolute ${kit.anchorClass} transition-transform duration-200`}
            >
              <button
                type="button"
                onMouseEnter={() => setHoveredTag(kit.id)}
                onMouseLeave={() => setHoveredTag(null)}
                onClick={() => setActiveSpec(kit)}
                className="group flex items-center gap-2 cursor-pointer"
              >
                {kit.lineDir === 'left' && (
                  <span className="hidden md:inline-block h-[1px] w-12 bg-[#8D2338]" />
                )}
                <span className="flex items-center gap-2 border border-[#8D2338] bg-[#080808] px-3 py-1.5 font-mono text-[10px] font-medium tracking-[0.18em] text-[#F2F0ED] hover:bg-[#390D19] transition-colors">
                  <Crosshair className="h-3 w-3 text-[#8D2338] group-hover:text-[#F2F0ED]" />
                  <span>{kit.tag}</span>
                </span>
                {kit.lineDir === 'right' && (
                  <span className="hidden md:inline-block h-[1px] w-12 bg-[#8D2338]" />
                )}
              </button>
              {hoveredTag === kit.id && (
                <div className="mt-1 font-mono text-[9px] tracking-[0.2em] text-[#D5C9BA]">
                  [CLICK TO INSPECT GARMENT]
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Spec Drawer Overlay */}
        {activeSpec && (
          <motion.div
            id="spec"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute z-30 left-4 right-4 sm:left-auto sm:right-8 bottom-4 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 w-auto sm:w-80 border border-[rgba(213,201,186,0.24)] bg-[#080808] p-5"
          >
            <div className="flex items-start justify-between gap-2 border-b border-[rgba(213,201,186,0.14)] pb-3">
              <div>
                <p className="font-mono text-[9px] tracking-[0.22em] text-[#8D2338]">
                  {activeSpec.jinki}
                </p>
                <h3 className="mt-1 font-garment text-lg uppercase text-[#F2F0ED]">{activeSpec.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveSpec(null)}
                aria-label="Close spec panel"
                className="border border-[rgba(213,201,186,0.2)] p-1 text-[#B8B8B8] hover:border-[#8D2338] hover:text-[#F2F0ED] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="mt-3 font-sans-body text-xs leading-relaxed text-[#D5C9BA]">
              {activeSpec.summary}
            </p>

            <div className="mt-4 flex items-center justify-between border-y border-[rgba(213,201,186,0.14)] py-2.5 font-mono text-[10px]">
              <span className="text-[#B8B8B8]">CRAFT_SPEC_GRADE</span>
              <span className="font-pixel text-[#8D2338]">{activeSpec.animaSync}%</span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="font-mono text-sm font-bold text-[#F2F0ED]">{activeSpec.price}</span>
              <Link
                to={`/product/${activeSpec.productId}`}
                className="inline-flex items-center gap-1.5 bg-[#8D2338] px-3.5 py-2 font-mono text-[10px] font-bold tracking-[0.18em] text-[#F2F0ED] hover:bg-[#390D19] border border-[#8D2338]"
              >
                INSPECT <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Bottom Action Rails */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: shouldReduceMotion ? 0 : 1.4, duration: shouldReduceMotion ? 0 : 0.45 }}
        className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-col sm:flex-row sm:items-end justify-between gap-4 px-4 sm:px-8 pb-5 pt-2"
      >
        <button
          type="button"
          onClick={onScrollToRing}
          className="group flex items-center gap-3 border border-[rgba(213,201,186,0.2)] bg-[#080808] pr-4 text-left transition-colors hover:border-[#8D2338] hover:bg-[#390D19]/30 cursor-pointer self-start"
        >
          <span className="h-10 w-3 bg-hatch-oxblood block shrink-0" />
          <span className="py-2 font-mono text-[10px] tracking-[0.2em] text-[#D5C9BA] group-hover:text-[#F2F0ED]">
            HOVER MODEL TO UNMASK // ENTER 3D GARMENT RING
          </span>
          <ArrowDown className="h-3.5 w-3.5 text-[#8D2338]" />
        </button>

        <div className="border border-[rgba(213,201,186,0.18)] bg-[#390D19]/40 px-5 py-3">
          <p className="font-mono text-[10px] tracking-[0.24em] text-[#D5C9BA]">
            DROP_001 // 2026
          </p>
          <p className="mt-1 font-garment text-sm sm:text-base uppercase tracking-wide text-[#F2F0ED]">
            HEAVYWEIGHT ARMOUR // NOT MADE TO FIT IN.
          </p>
        </div>
      </motion.div>
    </section>
  );
};
