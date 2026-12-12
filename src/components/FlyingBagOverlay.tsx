import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const FlyingBagOverlay: React.FC = () => {
  const { flyingItems, addedToast } = useStore();

  return (
    <>
      {/* Curved Quadratic Bézier flying garment snapshots (950ms, 1.06 pop-scale) */}
      <div className="pointer-events-none fixed inset-0 z-[110] overflow-hidden">
        {flyingItems.map((item) => {
          const midX = (item.startX + item.endX) / 2 + 55;
          const midY = Math.min(item.startY, item.endY) - 135;
          return (
            <motion.div
              key={item.id}
              initial={{
                x: item.startX - 48,
                y: item.startY - 64,
                scale: 1,
                opacity: 0.98,
                rotate: 0,
              }}
              animate={{
                x: [item.startX - 48, midX - 48, item.endX - 48],
                y: [item.startY - 64, midY - 64, item.endY - 64],
                scale: [1, 1.06, 0.14],
                opacity: [1, 0.95, 0.2],
                rotate: [0, -8, 12],
              }}
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 left-0 h-32 w-24 overflow-hidden border border-[#E63242] bg-[#0d0d11] shadow-2xl"
            >
              <img src={item.image} alt={item.name} className="h-full w-full object-contain" />
            </motion.div>
          );
        })}
      </div>

      {/* Temporary ADDED TO BAG confirmation pill */}
      <AnimatePresence>
        {addedToast && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            className="fixed top-20 right-4 sm:right-8 z-[115] flex items-center gap-2.5 border border-[#E63242] bg-[#0d0d11]/95 px-4 py-3 font-mono text-[11px] tracking-[0.18em] text-[#F3F1EC] shadow-2xl backdrop-blur-md"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#E63242] text-[#F3F1EC]">
              <Check className="h-3 w-3" />
            </span>
            <span>{addedToast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
