import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Product, Size } from '../types';
import { formatINR } from '../utils/format';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useStore();
  const [hovered, setHovered] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [addedSize, setAddedSize] = useState<Size | null>(null);
  const cardRef = useRef<HTMLElement>(null);

  const backOrAltImage =
    product.angles.find((a) => a.viewType === 'back')?.src ?? product.hoverImage;

  const handleQuickAdd = (e: React.MouseEvent, size: Size) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, product.colors[0], size, 1, { sourceEl: cardRef.current });
    setAddedSize(size);
    setTimeout(() => {
      setAddedSize(null);
      setQuickOpen(false);
    }, 900);
  };

  const fitSpec = product.fitNotes.split('.')[0];

  return (
    <motion.article
      ref={cardRef}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setQuickOpen(false);
      }}
      className="group relative flex flex-col border border-[rgba(213,201,186,0.14)] bg-[#080808] transition-colors hover:border-[rgba(213,201,186,0.34)]"
    >
      <Link
        to={`/product/${product.id}`}
        data-cursor="INSPECT PIECE"
        className="relative aspect-[3/4] w-full overflow-hidden bg-[#0c0c0f] block border-b border-[rgba(213,201,186,0.12)]"
      >
        <img
          src={product.primaryImage}
          alt={`${product.name} — Front studio view`}
          loading="eager"
          className={`h-full w-full object-contain p-3 transition-all duration-500 ${
            hovered && backOrAltImage && backOrAltImage !== product.primaryImage
              ? 'opacity-0 scale-102'
              : 'opacity-100 group-hover:scale-[1.02]'
          }`}
        />
        {backOrAltImage && backOrAltImage !== product.primaryImage && (
          <img
            src={backOrAltImage}
            alt={`${product.name} — Back / alternate studio view`}
            loading="eager"
            className={`absolute inset-0 h-full w-full object-contain p-3 transition-all duration-500 ${
              hovered ? 'opacity-100 scale-[1.02]' : 'opacity-0 scale-100'
            }`}
          />
        )}

        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {product.badge && (
              <span
                className={`px-2 py-1 font-mono text-[9px] font-bold tracking-[0.22em] uppercase ${
                  product.badge === 'LIMITED' || product.badge === 'NEW' || product.badge === 'DROP_001'
                    ? 'bg-[#8D2338] text-[#F2F0ED]'
                    : 'border border-[rgba(213,201,186,0.28)] bg-[#080808] text-[#D5C9BA]'
                }`}
              >
                {product.badge}
              </span>
            )}
            {!product.available && (
              <span className="bg-[#080808] border border-[rgba(213,201,186,0.2)] px-2 py-1 font-mono text-[9px] tracking-[0.22em] text-[#B8B8B8]">
                ARCHIVED
              </span>
            )}
          </div>
          <img
            src="/assets/logo/nex-lightning-monogram.svg"
            alt=""
            aria-hidden="true"
            className="h-4 w-auto opacity-75 pointer-events-none"
          />
        </div>

        {product.available && (
          <div className="absolute inset-x-3 bottom-3 z-10">
            {!quickOpen ? (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setQuickOpen(true);
                }}
                className="flex w-full items-center justify-center gap-2 border border-[rgba(213,201,186,0.22)] bg-[#080808]/95 py-2.5 font-mono text-[10px] tracking-[0.22em] text-[#F2F0ED] transition-all opacity-100 lg:opacity-0 lg:translate-y-1.5 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 hover:border-[#8D2338] hover:bg-[#8D2338] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                ADD TO BAG
              </button>
            ) : (
              <div
                onClick={(e) => e.preventDefault()}
                className="border border-[#8D2338] bg-[#080808] p-2"
              >
                <p className="mb-1.5 text-center font-mono text-[9px] tracking-[0.22em] text-[#B8B8B8]">
                  SELECT SIZE
                </p>
                <div className="grid grid-cols-3 gap-1">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={(e) => handleQuickAdd(e, size)}
                      className={`py-1.5 font-mono text-[10px] transition-colors cursor-pointer ${
                        addedSize === size
                          ? 'bg-[#8D2338] text-[#F2F0ED]'
                          : 'bg-[#390D19]/45 text-[#F2F0ED] hover:bg-[#8D2338]'
                      }`}
                    >
                      {addedSize === size ? <Check className="mx-auto h-3 w-3" /> : size}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.18em] text-[#B8B8B8]">
            <span>{product.sku}</span>
            <span>{product.category.toUpperCase()}</span>
          </div>
          <Link
            to={`/product/${product.id}`}
            className="mt-1.5 block font-garment text-base sm:text-lg uppercase tracking-tight text-[#F2F0ED] group-hover:text-[#D5C9BA] transition-colors"
          >
            {product.name}
          </Link>
          <p className="font-mono text-[11px] text-[#D5C9BA]/85">{product.subtitle}</p>
          <p className="mt-1.5 line-clamp-1 font-sans-body text-[11px] text-[#B8B8B8]/80">
            {fitSpec}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 pt-2.5 border-t border-[rgba(213,201,186,0.12)]">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-sm font-bold text-[#F2F0ED]">
              {formatINR(product.priceInr)}
            </span>
            {product.compareAtInr && (
              <span className="font-mono text-[11px] text-[#B8B8B8]/70 line-through">
                {formatINR(product.compareAtInr)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5" aria-label="Available colourways">
            {product.colors.map((c) => (
              <span
                key={c.code}
                title={c.name}
                className="h-3 w-3 rounded-full border border-white/25"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>

        <Link
          to={`/try-on?sku=${encodeURIComponent(product.name)}`}
          className="mt-3 flex w-full items-center justify-center gap-1.5 border border-[rgba(213,201,186,0.2)] bg-[#390D19]/35 py-2 font-mono text-[10px] font-bold tracking-[0.18em] text-[#F2F0ED] hover:border-[#8D2338] hover:bg-[#8D2338] transition-colors"
        >
          TRY ON ↗
        </Link>
      </div>
    </motion.article>
  );
};
