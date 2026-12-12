import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { GlitchDisplayText } from '../components/GlitchDisplayText';
import { useStore } from '../context/StoreContext';
import type { Category } from '../types';

const CATEGORIES: Array<'ALL' | Category> = [
  'ALL',
  'Oversized Hoodies',
  'Graphic Hoodies',
  'Baggy Jeans',
  'Wide-Leg Denim',
  'Cargo Pants',
  'Oversized T-Shirts',
  'Zip-Up Jackets',
  'Streetwear Accessories',
];

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export const Shop: React.FC = () => {
  const { products } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = (searchParams.get('category') as Category | null) ?? 'ALL';
  const initialFilter = searchParams.get('filter');

  const [selectedCategory, setSelectedCategory] = useState<'ALL' | Category>(
    CATEGORIES.includes(initialCat) ? initialCat : 'ALL'
  );
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortOption>(initialFilter === 'new' ? 'newest' : 'featured');

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== 'ALL') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (sort === 'price-asc') {
      list.sort((a, b) => a.priceInr - b.priceInr);
    } else if (sort === 'price-desc') {
      list.sort((a, b) => b.priceInr - a.priceInr);
    } else if (sort === 'newest') {
      list.sort((a, b) => (b.newArrival ? 1 : 0) - (a.newArrival ? 1 : 0));
    }

    return list;
  }, [products, selectedCategory, query, sort]);

  const handleCategoryClick = (cat: 'ALL' | Category) => {
    setSelectedCategory(cat);
    if (cat === 'ALL') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#080808] pt-28 pb-20 text-[#F3F1EC]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="border-b border-[#1d1d24] pb-8">
          <p className="font-mono text-[10px] tracking-[0.28em] text-[#E63242]">
            ARCHIVE CATALOG // DROP_001
          </p>
          <div className="mt-2 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <GlitchDisplayText
              text="ALL GARMENTS"
              as="h1"
              delayIndex={0}
              className="font-syne text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight"
            />
            <p className="font-mono text-xs text-[#77777D]">
              SHOWING {filteredProducts.length} OF {products.length} STUDIO PIECES (INR)
            </p>
          </div>
        </div>

        {/* Search & Sort Controls */}
        <div className="mt-6 flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#77777D]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="SEARCH SKU, HOODIE, DENIM..."
              aria-label="Search garments"
              className="w-full border border-[#25252d] bg-[#111114] pl-10 pr-9 py-2.5 font-mono text-xs text-[#F3F1EC] placeholder:text-[#77777D] focus:border-[#E63242] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#77777D] hover:text-[#F3F1EC] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <SlidersHorizontal className="h-4 w-4 text-[#77777D] shrink-0" />
            <label htmlFor="shop-sort" className="font-mono text-[11px] text-[#77777D] uppercase">
              SORT:
            </label>
            <select
              id="shop-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="border border-[#25252d] bg-[#111114] px-3 py-2 font-mono text-xs text-[#F3F1EC] focus:border-[#E63242] focus:outline-none cursor-pointer"
            >
              <option value="featured">FEATURED</option>
              <option value="newest">NEW ARRIVALS</option>
              <option value="price-asc">PRICE: LOW TO HIGH</option>
              <option value="price-desc">PRICE: HIGH TO LOW</option>
            </select>
          </div>
        </div>

        {/* Category filter pills */}
        <div className="mt-5 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                className={`border px-3.5 py-2 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors cursor-pointer ${
                  active
                    ? 'border-[#E63242] bg-[#E63242] text-[#F3F1EC] font-bold'
                    : 'border-[#222229] bg-[#111114] text-[#C0C0C5] hover:border-[#C0C0C5]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-16 border border-[#222229] bg-[#111114] p-12 text-center">
            <p className="font-heading text-lg uppercase">NO GARMENTS MATCH YOUR FILTER</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('ALL');
                setQuery('');
              }}
              className="mt-4 bg-[#E63242] px-5 py-2.5 font-mono text-xs tracking-[0.2em] text-[#F3F1EC] cursor-pointer"
            >
              RESET FILTERS
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
