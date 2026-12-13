import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar } from 'lucide-react';
import { COLLECTIONS } from '../data/collections';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { GlitchDisplayText } from '../components/GlitchDisplayText';

export const Collections: React.FC = () => {
  const { products } = useStore();

  return (
    <div className="min-h-screen bg-[#080808] pt-28 pb-20 text-[#F2F0ED]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="border-b border-[#1d1d24] pb-8">
          <p className="font-mono text-[10px] tracking-[0.28em] text-[#8D2338]">
            CAPSULE ARCHIVES // 2026
          </p>
          <GlitchDisplayText
            text="COLLECTIONS"
            as="h1"
            delayIndex={0}
            className="mt-2 font-syne text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight"
          />
          <p className="mt-3 max-w-2xl text-sm text-[#B8B8B8]">
            Each NOSMITH.EXE release explores exaggerated Y2K volume, heavy enzyme-washed cottons,
            and cybernetic hardware built outside commercial seasonal cycles.
          </p>
        </div>

        {/* Collection Editorial Chapters */}
        <div className="mt-12 space-y-20">
          {COLLECTIONS.map((col, idx) => {
            const matchedProducts = products
              .filter((p) => {
                if (col.id === 'drop-001') {
                  return ['void-01', 'system-failure', 'chrome-99', 'error-404'].includes(p.id);
                }
                if (col.id === 'raw-denim-lab') {
                  return ['afterhours', 'glitch', 'dead-pixel', 'nightshift'].includes(p.id);
                }
                return ['static', 'no-signal', 'nex-archive', 'signal'].includes(p.id);
              })
              .slice(0, 4);

            return (
              <motion.section
                key={col.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border border-[#1f1f26] bg-[#0c0c10] p-5 sm:p-8">
                  <div className="lg:col-span-6 overflow-hidden border border-[#272730]">
                    <img
                      src={col.coverImage}
                      alt={col.title}
                      className="aspect-[16/10] w-full object-cover object-top"
                    />
                  </div>
                  <div className="lg:col-span-6 space-y-4">
                    <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.24em]">
                      <span className="text-[#8D2338]">
                        0{idx + 1} // {col.code}
                      </span>
                      <span className="text-[#77777D]">{col.season}</span>
                    </div>
                    <GlitchDisplayText
                      text={col.title}
                      as="h2"
                      delayIndex={idx}
                      className="font-display text-3xl sm:text-4xl uppercase tracking-tight"
                    />
                    <p className="font-mono text-xs tracking-[0.18em] text-[#D5C9BA] uppercase">
                      {col.subtitle}
                    </p>
                    <p className="text-sm leading-relaxed text-[#B8B8B8]">{col.description}</p>
                    <div className="flex flex-wrap gap-3 pt-2">
                      <Link
                        to="/shop"
                        className="inline-flex items-center gap-2 bg-[#8D2338] px-5 py-3 font-mono text-[11px] font-bold tracking-[0.2em] text-[#F2F0ED] hover:bg-[#390D19] transition-colors"
                      >
                        EXPLORE PIECES
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        to="/booking"
                        className="inline-flex items-center gap-2 border border-[#2d2d37] bg-[#080808] px-5 py-3 font-mono text-[11px] tracking-[0.2em] text-[#B8B8B8] hover:border-[#8D2338] hover:text-[#F2F0ED] transition-colors"
                      >
                        <Calendar className="h-3.5 w-3.5 text-[#8D2338]" />
                        PRIVATE PREVIEW
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {matchedProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </motion.section>
            );
          })}
        </div>
      </div>
    </div>
  );
};
