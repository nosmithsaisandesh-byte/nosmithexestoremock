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
    tag: 'TRK 01 // ANIMA_HOOD',
    title: 'VOID_01 BORO HOODIE',
    jinki: 'JINKI_01 // ABYSSAL FLEECE',
    animaSync: 98,
    price: '₹8,499',
    productId: 'void-01',
    summary:
      '520GSM Abyssal Fleece · Silver Safety-Pin Cluster · Crimson Boro Cross-Sutures.',
    anchorClass: 'top-[54%] left-[clamp(24px,14vw,220px)]',
    lineDir: 'right',
  },
  {
    id: 'visor',
    tag: 'TRK 02 // JINKI_VISOR + SLING',
    title: 'SECTOR ABYSSAL RIG',
    jinki: 'JINKI_04 // TACTICAL SLING',
    animaSync: 96,
    price: '₹8,999',
    productId: 'glitch',
    summary:
      'Smoked Anti-Fog Lens · Magnetic Respirator Shell · 4L Welded Cordura Sling.',
    anchorClass: 'top-[68%] right-[clamp(24px,14vw,220px)]',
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
    // Aspect-preserving bottom-anchored mapping so portrait never squishes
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
    // Zero idle red fog: render pure Layer A when trail is inactive
    if (rawTrail < 0.01) {
      gl_FragColor = vec4(texA.rgb * texA.a, texA.a);
      return;
    }

    float nz = vnoise(uv * vec2(14.0, 9.3) + uTime * vec2(0.35, -0.2)) * 0.55
             + vnoise(uv * vec2(34.0, 22.0) - uTime * 0.5) * 0.45;
    float tr = rawTrail + (nz - 0.5) * 0.14 * smoothstep(0.02, 0.18, rawTrail);

    // Inside tr > 0.47, m = 1.0 -> 100% pure sharp Layer B face with zero overlay
    float m = smoothstep(0.40, 0.47, tr);
    vec3 rgb = mix(texA.rgb, texB.rgb, m);

    // Thin rim strictly on boundary band [0.38, 0.48]
    float band = smoothstep(0.38, 0.425, tr) * (1.0 - smoothstep(0.435, 0.48, tr));
    float coreLine = smoothstep(0.415, 0.43, tr) * (1.0 - smoothstep(0.43, 0.445, tr));

    vec3 crimson = vec3(0.902, 0.196, 0.259); // #E63242
    vec3 hotPink = vec3(1.0, 0.85, 0.87);
    rgb = mix(rgb, crimson, band * 0.72);
    rgb = mix(rgb, hotPink, coreLine * 0.65);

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

    // 360x239 offscreen trail canvas initialized pure black (zero idle red fog)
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
    const onLoad = () => {
      loaded += 1;
      if (loaded >= 2) setWebglReady(true);
    };
    const texA = loader.load('/assets/campaign/hero-male-masked.png', onLoad);
    const texB = loader.load('/assets/campaign/hero-male-unmasked.png', onLoad);
    texA.colorSpace = THREE.SRGBColorSpace;
    texB.colorSpace = THREE.SRGBColorSpace;

    const uniforms = {
      uTexA: { value: texA },
      uTexB: { value: texB },
      uTrail: { value: trailTex },
      uTime: { value: 0 },
      uCanvasAspect: { value: w / h },
      uTexAspect: { value: 1.2 },
    };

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
      className="relative min-h-[760px] h-[100svh] w-full overflow-hidden bg-[#080808] pt-16 text-[#F3F1EC] flex flex-col justify-between"
    >
      {/* 1. Ambient Looping Campaign Video Backdrop (0.14 opacity) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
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
        <div className="absolute inset-0 bg-gradient-to-b from-[#080808]/85 via-[#080808]/40 to-[#080808]" />
      </div>

      {/* 2. Marching-Squares Topographic Contour SVG (masked out center) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        style={{
          transform: `translate3d(${-parallax.x * 10}px, ${-parallax.y * 8}px, 0)`,
          maskImage: 'radial-gradient(ellipse 46% 56% at 50% 48%, transparent 32%, #000 78%)',
          WebkitMaskImage: 'radial-gradient(ellipse 46% 56% at 50% 48%, transparent 32%, #000 78%)',
        }}
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35 transition-transform duration-300 ease-out"
      >
        {[120, 175, 235, 300, 370, 445, 525].map((r, i) => (
          <ellipse
            key={r}
            cx={600 + (i % 2 === 0 ? 30 : -25)}
            cy={400 + (i % 3 === 0 ? -20 : 15)}
            rx={r * 1.35}
            ry={r * 0.78}
            fill="none"
            stroke="#77777D"
            strokeWidth={i % 2 === 0 ? 1.1 : 0.7}
            strokeDasharray={i % 3 === 0 ? '8 6' : undefined}
          />
        ))}
      </svg>

      {/* 3. Crimson Geometric Chevrons (#chevTR, #chevL) */}
      <div
        id="chevTR"
        aria-hidden="true"
        style={{ transform: `translate3d(${-parallax.x * 24}px, ${-parallax.y * 16.8}px, 0)` }}
        className="pointer-events-none absolute top-14 right-0 z-[2] h-40 w-56 sm:h-56 sm:w-80 transition-transform duration-200"
      >
        <svg viewBox="0 0 320 220" className="h-full w-full" fill="none">
          <polygon points="110,0 320,0 320,42 156,42 42,190 0,190" fill="#E63242" opacity="0.92" />
          <polygon points="210,70 320,70 320,86 222,86 140,195 124,195" fill="#E63242" opacity="0.55" />
        </svg>
      </div>

      <div
        id="chevL"
        aria-hidden="true"
        style={{ transform: `translate3d(${-parallax.x * 24}px, ${-parallax.y * 16.8}px, 0)` }}
        className="pointer-events-none absolute top-[55%] left-0 z-[2] h-44 w-28 sm:w-44 transition-transform duration-200"
      >
        <svg viewBox="0 0 180 180" className="h-full w-full" fill="none">
          <polygon points="0,12 115,90 0,168 0,136 68,90 0,44" fill="#E63242" opacity="0.9" />
        </svg>
      </div>

      {/* 4. Giant Unobstructed Wordmark (#wm) + Frosted Glass HUD Bars (g1, g2) below baseline */}
      <div
        id="wm"
        style={{ transform: `translate3d(${-parallax.x * 14}px, ${-parallax.y * 9}px, 0)` }}
        className="relative z-10 mx-auto mt-2 sm:mt-4 w-full max-w-[1440px] px-4 sm:px-8 transition-transform duration-200"
      >
        <div className="mb-1 flex items-center justify-between font-mono text-[10px] tracking-[0.26em] text-[#77777D]">
          <span>SECTOR: ABYSS_01 // DROP_001</span>
          <span className="hidden sm:inline text-[#C0C0C5]">DISCARDED BY THE SPHERE // REFORGED</span>
          <span className="text-[#E63242]">EST. 2026</span>
        </div>

        <h1 className="animate-glitch-snap animate-broadcast-wordmark font-display uppercase leading-[0.88] text-[clamp(2.5rem,9.8vw,9.4rem)] text-center select-none whitespace-nowrap">
          <span className="text-chrome">NOSMITH</span>
          <span className="text-[#E63242] animate-exe-loop">.EXE</span>
        </h1>

        {/* Animated Sports-Broadcast Morphing Brackets & Crimson Speed Beams (States A -> B -> C -> A) */}
        <div
          aria-hidden="true"
          style={{ transform: `translate3d(${-parallax.x * 18}px, ${-parallax.y * 10}px, 0)` }}
          className="pointer-events-none mt-2 w-full transition-transform duration-200"
        >
          <svg viewBox="0 0 1200 32" className="h-6 sm:h-8 w-full overflow-visible" fill="none">
            {/* Left Chrome Telemetry Bar -> Speed Chevron -> Corner Bracket */}
            <motion.path
              fill="rgba(243, 241, 236, 0.12)"
              stroke="rgba(243, 241, 236, 0.35)"
              strokeWidth="1"
              animate={
                shouldReduceMotion
                  ? { d: 'M 12 6 L 260 6 L 250 22 L 12 22 L 12 14 L 12 6 Z' }
                  : {
                      d: [
                        'M 12 6 L 260 6 L 250 22 L 12 22 L 12 14 L 12 6 Z',
                        'M 42 4 L 310 4 L 278 24 L 10 24 L 26 14 L 42 4 Z',
                        'M 4 2 L 96 2 L 96 10 L 16 10 L 16 28 L 4 28 Z',
                        'M 12 6 L 260 6 L 250 22 L 12 22 L 12 14 L 12 6 Z',
                      ],
                    }
              }
              transition={{ duration: 6, repeat: Infinity, ease: [0.16, 1, 0.3, 1] }}
            />
            {/* Right Crimson Speed Beam locking onto .EXE */}
            <motion.path
              fill="rgba(230, 50, 66, 0.22)"
              stroke="#E63242"
              strokeWidth="1.2"
              animate={
                shouldReduceMotion
                  ? { d: 'M 940 6 L 1188 6 L 1188 22 L 930 22 L 935 14 L 940 6 Z' }
                  : {
                      d: [
                        'M 940 6 L 1188 6 L 1188 22 L 930 22 L 935 14 L 940 6 Z',
                        'M 900 4 L 1164 4 L 1192 24 L 928 24 L 914 14 L 900 4 Z',
                        'M 1104 2 L 1196 2 L 1196 28 L 1184 28 L 1184 10 L 1104 10 Z',
                        'M 940 6 L 1188 6 L 1188 22 L 930 22 L 935 14 L 940 6 Z',
                      ],
                    }
              }
              transition={{ duration: 6, repeat: Infinity, ease: [0.16, 1, 0.3, 1] }}
            />
            {/* Center Crimson Calibration Line */}
            <motion.line
              y1="14"
              y2="14"
              stroke="#E63242"
              strokeWidth="1"
              opacity="0.65"
              animate={
                shouldReduceMotion
                  ? { x1: 300, x2: 900 }
                  : { x1: [290, 350, 220, 290], x2: [910, 860, 980, 910] }
              }
              transition={{ duration: 6, repeat: Infinity, ease: [0.16, 1, 0.3, 1] }}
            />
          </svg>
        </div>
      </div>

      {/* 5. Full-Bleed Transparent Male Editorial Model (#model) */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 items-end justify-center px-4">
        <div
          id="model"
          className="relative h-[60vh] min-h-[380px] max-h-[660px] w-full max-w-[820px] overflow-visible"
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

        {/* Safe-Margin Interactive Kit Tags (#tags) */}
        <div id="tags" className="pointer-events-none absolute inset-0 mx-auto max-w-[1440px]">
          {KIT_SPECS.map((kit) => (
            <div
              key={kit.id}
              style={{ transform: `translate3d(${-parallax.x * 24}px, ${-parallax.y * 16}px, 0)` }}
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
                  <span className="hidden md:inline-block h-[1px] w-12 bg-[#E63242]/75" />
                )}
                <span className="clip-chamfer-sm flex items-center gap-2 border border-[#E63242] bg-[#0d0d11]/92 px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.18em] text-[#F3F1EC] hover:bg-[#E63242] transition-colors shadow-lg">
                  <Crosshair className="h-3 w-3 text-[#E63242] group-hover:text-[#F3F1EC]" />
                  <span>{kit.tag}</span>
                </span>
                {kit.lineDir === 'right' && (
                  <span className="hidden md:inline-block h-[1px] w-12 bg-[#E63242]/75" />
                )}
              </button>
              {hoveredTag === kit.id && (
                <div className="mt-1 font-mono text-[9px] tracking-[0.2em] text-[#D6C9A7]">
                  [CLICK TO VIEW SPECS]
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Opened Spec Card (#spec) */}
        {activeSpec && (
          <motion.div
            id="spec"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="clip-chamfer absolute z-30 left-4 right-4 sm:left-auto sm:right-8 bottom-4 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 w-auto sm:w-80 border border-[#E63242]/70 bg-[#111114]/96 p-5 backdrop-blur-xl shadow-2xl"
          >
            <div className="flex items-start justify-between gap-2 border-b border-white/[0.08] pb-3">
              <div>
                <p className="font-mono text-[9px] tracking-[0.22em] text-[#E63242]">
                  {activeSpec.jinki}
                </p>
                <h3 className="mt-1 font-garment text-lg uppercase">{activeSpec.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveSpec(null)}
                aria-label="Close spec card"
                className="border border-white/15 p-1 text-[#C0C0C5] hover:text-[#E63242] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="mt-3 font-sans-body text-xs leading-relaxed text-[#C0C0C5]">
              {activeSpec.summary}
            </p>

            <div className="mt-4 flex items-center justify-between border-y border-white/[0.08] py-2.5 font-mono text-[10px]">
              <span className="text-[#77777D]">ANIMA_RESONANCE</span>
              <span className="font-pixel text-[#E63242]">{activeSpec.animaSync}%</span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="font-mono text-sm font-bold text-[#F3F1EC]">{activeSpec.price}</span>
              <Link
                to={`/product/${activeSpec.productId}`}
                className="inline-flex items-center gap-1.5 bg-[#E63242] px-3.5 py-2 font-mono text-[10px] font-bold tracking-[0.18em] text-[#F3F1EC] hover:bg-[#c82332]"
              >
                INSPECT <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </motion.div>
        )}
      </div>

      {/* 6. Bottom-Left Hatched Hint Panel & Bottom-Right Editorial Copy Card */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-col sm:flex-row sm:items-end justify-between gap-4 px-4 sm:px-8 pb-5 pt-2">
        <button
          type="button"
          onClick={onScrollToRing}
          style={{ transform: `translate3d(${-parallax.x * 12}px, ${-parallax.y * 8}px, 0)` }}
          className="group flex items-center gap-3 border border-white/15 bg-[#111114]/90 pr-4 text-left transition-transform duration-200 hover:border-[#E63242] cursor-pointer self-start"
        >
          <span className="h-11 w-4 bg-hatch-red block shrink-0" />
          <span className="py-2 font-mono text-[10px] tracking-[0.2em] text-[#C0C0C5] group-hover:text-[#F3F1EC]">
            HOVER MODEL TO UNMASK // SCROLL ↓ FOR 3D GARMENT RING
          </span>
          <ArrowDown className="h-3.5 w-3.5 text-[#E63242]" />
        </button>

        <div
          style={{ transform: `translate3d(${-parallax.x * 14}px, ${-parallax.y * 10}px, 0)` }}
          className="clip-chamfer-sm border border-white/10 bg-[#111114]/90 px-5 py-3.5 backdrop-blur-sm transition-transform duration-200"
        >
          <p className="font-mono text-[10px] tracking-[0.24em] text-[#E63242]">
            DROP_001 // 2026
          </p>
          <p className="mt-1 font-garment text-sm sm:text-base uppercase tracking-wide text-[#F3F1EC]">
            ABYSSAL ARMOUR // NOT MADE TO FIT IN.
          </p>
        </div>
      </div>
    </section>
  );
};
