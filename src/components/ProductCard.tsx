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

  return (
    <motion.article
      ref={cardRef}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setQuickOpen(false);
      }}
      className="group relative flex flex-col border border-[#1d1d24] bg-[#111114] transition-colors hover:border-[#34343f]"
    >
      <Link
        to={`/product/${product.id}`}
        data-cursor="VIEW PIECE"
        className="relative aspect-[3/4] w-full overflow-hidden bg-[#16161b] block"
      >
          <img
          src={product.primaryImage}
          alt={`${product.name} — ${product.subtitle}`}
          loading="lazy"
          className={`h-full w-full object-contain p-3 transition-all duration-500 ${hovered && product.hoverImage !== product.primaryImage
            ? 'opacity-0 scale-105'
            : 'opacity-100 group-hover:scale-[1.03]'
            }`}
        />
        {product.hoverImage && product.hoverImage !== product.primaryImage && (
          <img
            src={product.hoverImage}
            alt={`${product.name} alternate angle`}
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-contain p-3 transition-all duration-500 ${hovered ? 'opacity-100 scale-[1.03]' : 'opacity-0 scale-100'
              }`}
          />
        )}

        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {product.badge && (
              <span
                className={`px-2 py-1 font-mono text-[9px] font-bold tracking-[0.22em] uppercase ${product.badge === 'LIMITED' || product.badge === 'NEW' || product.badge === 'DROP_001'
                  ? 'bg-[#E63242] text-[#F3F1EC]'
                  : 'border border-[#C0C0C5]/30 bg-[#080808]/85 text-[#D6C9A7]'
                  }`}
              >
                {product.badge}
              </span>
            )}
            {!product.available && (
              <span className="bg-[#080808]/90 px-2 py-1 font-mono text-[9px] tracking-[0.22em] text-[#77777D]">
                SOLD OUT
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
                className="flex w-full items-center justify-center gap-2 border border-white/15 bg-[#080808]/90 py-2.5 font-mono text-[10px] tracking-[0.22em] text-[#F3F1EC] backdrop-blur-md transition-all opacity-100 lg:opacity-0 lg:translate-y-2 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 hover:border-[#E63242] hover:bg-[#E63242] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                QUICK ADD
              </button>
            ) : (
              <div
                onClick={(e) => e.preventDefault()}
                className="border border-[#E63242] bg-[#080808]/95 p-2 backdrop-blur-md"
              >
                <p className="mb-1.5 text-center font-mono text-[9px] tracking-[0.22em] text-[#C0C0C5]">
                  SELECT SIZE
                </p>
                <div className="grid grid-cols-3 gap-1">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={(e) => handleQuickAdd(e, size)}
                      className={`py-1.5 font-mono text-[10px] transition-colors cursor-pointer ${addedSize === size
                        ? 'bg-[#E63242] text-[#F3F1EC]'
                        : 'bg-[#18181d] text-[#F3F1EC] hover:bg-[#E63242]'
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
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.18em] text-[#77777D]">
            <span>{product.sku}</span>
            <span>{product.category.toUpperCase()}</span>
          </div>
          <Link
            to={`/product/${product.id}`}
            className="mt-1.5 block font-garment text-base sm:text-lg uppercase tracking-tight text-[#F3F1EC] group-hover:text-[#E63242] transition-colors"
          >
            {product.name}
          </Link>
          <p className="font-mono text-[11px] text-[#77777D]">{product.subtitle}</p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-sm font-bold text-[#F3F1EC]">
              {formatINR(product.priceInr)}
            </span>
            {product.compareAtInr && (
              <span className="font-mono text-[11px] text-[#77777D] line-through">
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
          className="mt-2.5 flex w-full items-center justify-center gap-1.5 border border-[#E63242]/45 bg-[#17171C] py-2 font-mono text-[10px] font-bold tracking-[0.18em] text-[#F3F1EC] hover:border-[#E63242] hover:bg-[#E63242] transition-colors"
        >
          TRY ON ME ↗
        </Link>
      </div>
    </motion.article>
  );
};
