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
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#1d1d24] pb-4 font-mono text-[11px] tracking-[0.2em] text-[#77777D]">
          <Link to="/shop" className="inline-flex items-center gap-2 hover:text-[#F3F1EC]">
            <ArrowLeft className="h-3.5 w-3.5" />
            BACK TO SHOP
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode('gallery')}
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-[10px] cursor-pointer ${
                viewMode === 'gallery'
                  ? 'border-[#E63242] bg-[#E63242] text-[#F3F1EC]'
                  : 'border-[#262630] bg-[#111114] text-[#C0C0C5]'
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              STUDIO GALLERY
            </button>
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-[10px] cursor-pointer ${
                viewMode === '3d'
                  ? 'border-[#E63242] bg-[#E63242] text-[#F3F1EC]'
                  : 'border-[#262630] bg-[#111114] text-[#C0C0C5]'
              }`}
            >
              <Box className="h-3.5 w-3.5" />
              3D GARMENT
            </button>
          </div>
        </div>

        {/* Main Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          <div ref={viewerRef} className="lg:col-span-7">
            {viewMode === 'gallery' ? (
              <ProductViewer angles={activeAngles} productName={product.name} />
            ) : (
              <div className="relative aspect-[3/4] w-full overflow-hidden border border-[#24242c] bg-[#0b0b0e]">
                <Detail3DBoundary
                  fallback={<ProductViewer angles={activeAngles} productName={product.name} />}
                >
                  <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 0.1, 3.2], fov: 38 }}>
                    <color attach="background" args={['#0b0b0e']} />
                    <ambientLight intensity={0.45} />
                    <directionalLight position={[3, 4, 4]} intensity={2.1} color="#F3F1EC" castShadow />
                    <spotLight position={[-4, 3, -3]} intensity={2.5} color="#E63242" />
                    <Environment resolution={256}>
                      <Lightformer form="rect" intensity={2} position={[0, 4, 2]} scale={[8, 4, 1]} rotation-x={Math.PI / 2} color="#F3F1EC" />
                      <Lightformer form="rect" intensity={1.8} position={[-4, 1, -2]} scale={[3, 6, 1]} rotation-y={Math.PI / 2} color="#E63242" />
                    </Environment>
                    <Suspense fallback={null}>
                      <SingleGarmentMesh
                        modelUrl={product.modelUrl}
                        colorHex={selectedColor.hex}
                        trimHex={selectedColor.trimHex ?? '#111114'}
                      />
                    </Suspense>
                    <ContactShadows position={[0, -1.05, 0]} opacity={0.75} scale={8} blur={2.4} far={3} />
                    <OrbitControls enablePan={false} minDistance={2.1} maxDistance={4.8} />
                  </Canvas>
                </Detail3DBoundary>
                <div className="pointer-events-none absolute bottom-4 left-4 border border-white/10 bg-[#080808]/85 px-3 py-1.5 font-mono text-[10px] tracking-[0.2em] text-[#C0C0C5]">
                  DRAG TO ROTATE 360° · SCROLL TO ZOOM
                </div>
              </div>
            )}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="space-y-2 border-b border-[#1d1d24] pb-5">
              <div className="flex items-center gap-2.5">
                {product.badge && (
                  <span className="bg-[#E63242] px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.22em]">
                    {product.badge}
                  </span>
                )}
                <span className="font-mono text-[11px] tracking-[0.22em] text-[#D6C9A7]">
                  {product.jinkiCode} // ANIMA {product.animaSync}%
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl uppercase tracking-tight">
                {product.name}
              </h1>
              <p className="font-mono text-xs text-[#D6C9A7] uppercase">{product.subtitle}</p>

              <div className="flex items-baseline gap-3 pt-1">
                <span className="font-mono text-2xl font-bold text-[#F3F1EC]">
                  {formatINR(product.priceInr)}
                </span>
                {product.compareAtInr && (
                  <span className="font-mono text-sm text-[#77777D] line-through">
                    {formatINR(product.compareAtInr)}
                  </span>
                )}
                <span className="font-mono text-[10px] tracking-[0.18em] text-[#77777D]">
                  DEMO GST AT CHECKOUT
                </span>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#C0C0C5]">{product.description}</p>
            <p className="border-l-2 border-[#E63242] pl-3 font-mono text-[11px] text-[#D6C9A7]">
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
              <div className="flex items-center justify-between font-mono text-[11px] text-[#77777D]">
                <span>QUANTITY</span>
                <span>
                  {product.available ? `${product.stock} UNITS IN STUDIO STOCK` : 'OUT OF STOCK'}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="inline-flex items-center justify-between border border-[#2a2a33] bg-[#111114] px-3 py-2 sm:w-36">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-1.5 text-[#C0C0C5] hover:text-[#F3F1EC] cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="font-mono text-sm font-bold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="Increase quantity"
                    className="p-1.5 text-[#C0C0C5] hover:text-[#F3F1EC] cursor-pointer"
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
                      ? 'bg-[#222228] text-[#77777D] cursor-not-allowed'
                      : justAdded
                        ? 'bg-[#D6C9A7] text-[#080808]'
                        : 'bg-[#E63242] text-[#F3F1EC] hover:bg-[#c82332]'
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
                className="flex w-full items-center justify-center gap-2 border border-[#E63242] bg-[#17171C] py-3.5 font-mono text-xs font-bold tracking-[0.22em] text-[#F3F1EC] hover:bg-[#E63242] transition-colors"
              >
                TRY ON ME ↗ — VIRTUAL FITTING CHAMBER
              </Link>
            </div>

            <div className="divide-y divide-[#1d1d24] border border-[#1d1d24] bg-[#111114]">
              <div className="p-4">
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#E63242] uppercase">
                  FABRIC & HARDWARE
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#C0C0C5]">
                  {product.fabricDetails}
                </p>
              </div>
              <div className="p-4">
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#D6C9A7] uppercase">
                  SILHOUETTE & FIT
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#C0C0C5]">{product.fitNotes}</p>
              </div>
              <div className="p-4">
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#77777D] uppercase">
                  GARMENT CARE
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#C0C0C5]">{product.careNotes}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono text-[10px] tracking-[0.15em] text-[#77777D]">
              <div className="flex items-center gap-2 border border-[#1f1f26] p-3">
                <Truck className="h-4 w-4 text-[#E63242] shrink-0" />
                <span>FREE SHIPPING OVER ₹5,000</span>
              </div>
              <div className="flex items-center gap-2 border border-[#1f1f26] p-3">
                <ShieldCheck className="h-4 w-4 text-[#D6C9A7] shrink-0" />
                <span>SIMULATED DEMO ORDERING</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Related */}
        <section className="mt-20 border-t border-[#1d1d24] pt-14">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="font-mono text-[10px] tracking-[0.25em] text-[#E63242]">PAIR WITH</p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl uppercase">
                MORE FROM DROP_001
              </h2>
            </div>
            <Link
              to="/shop"
              className="font-mono text-xs tracking-[0.2em] text-[#C0C0C5] hover:text-[#E63242]"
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
