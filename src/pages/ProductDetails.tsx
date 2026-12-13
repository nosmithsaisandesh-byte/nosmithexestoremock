import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { ArrowLeft, Box, Check, Image as ImageIcon, Minus, Plus, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../context/StoreContext';
import { ProductViewer } from '../components/ProductViewer';
import { SizeSelector } from '../components/SizeSelector';
import { ColourSelector } from '../components/ColourSelector';
import { ProductCard } from '../components/ProductCard';
import { GlitchDisplayText } from '../components/GlitchDisplayText';
import { formatINR } from '../utils/format';
import type { ColorOption, Product, Size } from '../types';

const SingleGarmentMesh: React.FC<{
  modelUrl: string;
  colorHex: string;
  trimHex: string;
}> = ({ modelUrl, colorHex, trimHex }) => {
  const { scene } = useGLTF(modelUrl);

  const { cloned, fabrics, trims } = useMemo(() => {
    const copy = scene.clone(true);
    const fabricList: THREE.MeshStandardMaterial[] = [];
    const trimList: THREE.MeshStandardMaterial[] = [];
    copy.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        const mesh = c as THREE.Mesh;
        const cloneMat = (m: THREE.Material) => {
          const mat = m.clone() as THREE.MeshStandardMaterial;
          if (mat.name.startsWith('FabricBase')) fabricList.push(mat);
          if (mat.name.startsWith('RibTrim')) trimList.push(mat);
          return mat;
        };
        mesh.material = Array.isArray(mesh.material)
          ? mesh.material.map(cloneMat)
          : cloneMat(mesh.material);
      }
    });
    return { cloned: copy, fabrics: fabricList, trims: trimList };
  }, [scene]);

  const targetCol = useMemo(() => new THREE.Color(colorHex), [colorHex]);
  const targetTrim = useMemo(() => new THREE.Color(trimHex), [trimHex]);

  useFrame((_, dt) => {
    const damp = 1 - Math.exp(-8 * Math.min(dt, 0.05));
    for (const m of fabrics) m.color.lerp(targetCol, damp);
    for (const m of trims) m.color.lerp(targetTrim, damp);
  });

  const scale = modelUrl.includes('signal-cap') ? 1.85 : 1.38;
  return <primitive object={cloned} scale={scale} />;
};

class Detail3DBoundary extends Component<{ children: React.ReactNode; fallback: React.ReactNode }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() {
    return { err: true };
  }
  render() {
    return this.state.err ? this.props.fallback : this.props.children;
  }
}

export const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { products } = useStore();
  const product = products.find((p) => p.id === id || p.slug === id) ?? products[0];

  return <ProductDetailsInner key={product.id} product={product} products={products} />;
};

const ProductDetailsInner: React.FC<{ product: Product; products: Product[] }> = ({
  product,
  products,
}) => {
  const { addToCart } = useStore();
  const [selectedColor, setSelectedColor] = useState<ColorOption>(product.colors[0]);
  const [selectedSize, setSelectedSize] = useState<Size>(
    product.sizes.includes('L') ? 'L' : product.sizes[0]
  );
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [viewMode, setViewMode] = useState<'gallery' | '3d'>('gallery');
  const viewerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product.id]);

  // Prepend colourway-specific image when available so selecting a colour updates the gallery immediately
  const activeAngles = useMemo(() => {
    if (!selectedColor.image) return product.angles;
    const filtered = product.angles.filter((a) => a.src !== selectedColor.image);
    return [
      { label: `${selectedColor.name} View`, src: selectedColor.image, viewType: 'front' as const },
      ...filtered,
    ];
  }, [product.angles, selectedColor]);

  const related = products
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  const handleAdd = () => {
    if (!product.available) return;
    addToCart(product, selectedColor, selectedSize, quantity, {
      sourceEl: viewerRef.current,
      openDrawer: false,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <div className="min-h-screen bg-[#080808] pt-24 pb-20 text-[#F3F1EC]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb + Gallery / 3D Toggle */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[rgba(213,201,186,0.14)] pb-4 font-mono text-[11px] tracking-[0.2em] text-[#B8B8B8]">
          <Link to="/shop" className="inline-flex items-center gap-2 hover:text-[#F2F0ED]">
            <ArrowLeft className="h-3.5 w-3.5" />
            BACK TO SHOP
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode('gallery')}
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-[10px] cursor-pointer transition-colors ${
                viewMode === 'gallery'
                  ? 'border-[#8D2338] bg-[#8D2338] text-[#F2F0ED]'
                  : 'border-[rgba(213,201,186,0.18)] bg-[#080808] text-[#D5C9BA]'
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              FRONT / BACK / MACRO
            </button>
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-[10px] cursor-pointer transition-colors ${
                viewMode === '3d'
                  ? 'border-[#8D2338] bg-[#8D2338] text-[#F2F0ED]'
                  : 'border-[rgba(213,201,186,0.18)] bg-[#080808] text-[#D5C9BA]'
              }`}
            >
              <Box className="h-3.5 w-3.5" />
              3D VIEW
            </button>
          </div>
        </div>

        {/* Main Asymmetric 60/40 Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div ref={viewerRef} className="lg:col-span-7">
            {viewMode === 'gallery' ? (
              <ProductViewer angles={activeAngles} productName={product.name} />
            ) : (
              <div className="relative aspect-[3/4] w-full overflow-hidden border border-[rgba(213,201,186,0.18)] bg-[#080808]">
                <Detail3DBoundary
                  fallback={<ProductViewer angles={activeAngles} productName={product.name} />}
                >
                  <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 0.1, 3.2], fov: 38 }}>
                    <color attach="background" args={['#080808']} />
                    <ambientLight intensity={0.55} />
                    <directionalLight position={[3, 4, 4]} intensity={2.2} color="#F2F0ED" castShadow />
                    <spotLight position={[-4, 3, -3]} intensity={2.8} color="#8D2338" />
                    <Environment resolution={256}>
                      <Lightformer form="rect" intensity={2} position={[0, 4, 2]} scale={[8, 4, 1]} rotation-x={Math.PI / 2} color="#F2F0ED" />
                      <Lightformer form="rect" intensity={2.1} position={[-4, 1, -2]} scale={[3, 6, 1]} rotation-y={Math.PI / 2} color="#8D2338" />
                    </Environment>
                    <Suspense fallback={null}>
                      <SingleGarmentMesh
                        modelUrl={product.modelUrl}
                        colorHex={selectedColor.hex}
                        trimHex={selectedColor.trimHex ?? '#0d0d10'}
                      />
                    </Suspense>
                    <ContactShadows position={[0, -1.05, 0]} opacity={0.75} scale={8} blur={2.4} far={3} />
                    <OrbitControls enablePan={false} minDistance={2.1} maxDistance={4.8} />
                  </Canvas>
                </Detail3DBoundary>
                <div className="pointer-events-none absolute bottom-4 left-4 border border-[rgba(213,201,186,0.2)] bg-[#080808] px-3 py-1.5 font-mono text-[10px] tracking-[0.2em] text-[#D5C9BA]">
                  DRAG TO ROTATE 360° · SCROLL TO ZOOM
                </div>
              </div>
            )}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-5 lg:sticky lg:top-24 space-y-6"
          >
            <div className="space-y-2 border-b border-[rgba(213,201,186,0.14)] pb-5">
              <div className="flex items-center gap-2.5">
                {product.badge && (
                  <span className="bg-[#8D2338] px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.22em] text-[#F2F0ED]">
                    {product.badge}
                  </span>
                )}
                <span className="font-mono text-[11px] tracking-[0.22em] text-[#D5C9BA]">
                  {product.jinkiCode} // GSM_GRADE {product.animaSync}%
                </span>
              </div>

              <GlitchDisplayText
                text={product.name}
                as="h1"
                delayIndex={0}
                className="font-garment text-3xl sm:text-4xl uppercase tracking-tight text-[#F2F0ED]"
              />
              <p className="font-mono text-xs text-[#D5C9BA] uppercase">{product.subtitle}</p>

              <div className="flex items-baseline gap-3 pt-1">
                <span className="font-mono text-2xl font-bold text-[#F2F0ED]">
                  {formatINR(product.priceInr)}
                </span>
                {product.compareAtInr && (
                  <span className="font-mono text-sm text-[#B8B8B8]/70 line-through">
                    {formatINR(product.compareAtInr)}
                  </span>
                )}
                <span className="font-mono text-[10px] tracking-[0.18em] text-[#B8B8B8]">
                  DEMO GST AT CHECKOUT
                </span>
              </div>
            </div>

            <p className="font-sans-body text-sm leading-relaxed text-[#D5C9BA]">{product.description}</p>
            <p className="border-l-2 border-[#8D2338] pl-3 font-mono text-[11px] text-[#B8B8B8]">
              {product.jinkiNote}
            </p>

            <ColourSelector
              colors={product.colors}
              selected={selectedColor}
              onSelect={setSelectedColor}
            />

            <SizeSelector
              sizes={product.sizes}
              selected={selectedSize}
              onSelect={setSelectedSize}
            />

            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between font-mono text-[11px] text-[#B8B8B8]">
                <span>QUANTITY</span>
                <span className={product.available ? 'text-[#D5C9BA]' : 'text-[#8D2338]'}>
                  {product.available ? `${product.stock} UNITS IN ATELIER STOCK` : 'OUT OF STOCK'}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="inline-flex items-center justify-between border border-[rgba(213,201,186,0.2)] bg-[#080808] px-3 py-2 sm:w-36">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-1.5 text-[#B8B8B8] hover:text-[#F2F0ED] cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="font-mono text-sm font-bold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="Increase quantity"
                    className="p-1.5 text-[#B8B8B8] hover:text-[#F2F0ED] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!product.available}
                  onClick={handleAdd}
                  className={`flex-1 inline-flex items-center justify-center gap-2.5 py-4 font-mono text-xs font-bold tracking-[0.24em] transition-all cursor-pointer ${
                    !product.available
                      ? 'bg-[#390D19]/30 border border-[rgba(213,201,186,0.14)] text-[#B8B8B8] cursor-not-allowed'
                      : justAdded
                        ? 'bg-[#D5C9BA] text-[#080808]'
                        : 'bg-[#8D2338] border border-[#8D2338] text-[#F2F0ED] hover:bg-[#390D19]'
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="h-4 w-4" />
                      ADDED TO BAG
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      {product.available ? 'ADD TO BAG' : 'UNAVAILABLE'}
                    </>
                  )}
                </button>
              </div>

              <Link
                to={`/try-on?sku=${encodeURIComponent(product.name)}`}
                className="flex w-full items-center justify-center gap-2 border border-[#8D2338] bg-[#390D19]/40 py-3.5 font-mono text-xs font-bold tracking-[0.22em] text-[#F2F0ED] hover:bg-[#8D2338] transition-colors"
              >
                TRY ON ME ↗ — VIRTUAL FITTING CHAMBER
              </Link>
            </div>

            <div className="divide-y divide-[rgba(213,201,186,0.14)] border border-[rgba(213,201,186,0.16)] bg-[#0c0c10]">
              <div className="p-4">
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#8D2338] uppercase">
                  FABRIC &amp; HARDWARE
                </p>
                <p className="mt-1.5 font-sans-body text-xs leading-relaxed text-[#D5C9BA]">
                  {product.fabricDetails}
                </p>
              </div>
              <div className="p-4">
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#D5C9BA] uppercase">
                  SILHOUETTE &amp; FIT
                </p>
                <p className="mt-1.5 font-sans-body text-xs leading-relaxed text-[#B8B8B8]">
                  {product.fitNotes}
                </p>
              </div>
              <div className="p-4">
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#B8B8B8] uppercase">
                  GARMENT CARE
                </p>
                <p className="mt-1.5 font-sans-body text-xs leading-relaxed text-[#B8B8B8]">
                  {product.careNotes}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono text-[10px] tracking-[0.15em] text-[#B8B8B8]">
              <div className="flex items-center gap-2 border border-[rgba(213,201,186,0.14)] p-3">
                <Truck className="h-4 w-4 text-[#8D2338] shrink-0" />
                <span>FREE SHIPPING OVER ₹5,000</span>
              </div>
              <div className="flex items-center gap-2 border border-[rgba(213,201,186,0.14)] p-3">
                <ShieldCheck className="h-4 w-4 text-[#D5C9BA] shrink-0" />
                <span>[DEMO_ENVIRONMENT]</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Related */}
        <section className="mt-20 border-t border-[rgba(213,201,186,0.14)] pt-14">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="font-mono text-[10px] tracking-[0.25em] text-[#8D2338]">PAIR WITH</p>
              <GlitchDisplayText
                text="MORE FROM DROP_001"
                as="h2"
                delayIndex={1}
                className="mt-1 font-syne text-2xl sm:text-3xl uppercase text-[#F2F0ED]"
              />
            </div>
            <Link
              to="/shop"
              className="font-mono text-xs tracking-[0.2em] text-[#B8B8B8] hover:text-[#F2F0ED] border-b border-transparent hover:border-[#8D2338]"
            >
              ALL 12 PIECES →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
