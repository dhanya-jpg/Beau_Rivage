import React, { useState } from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/fashion';
import { formatINR } from '../utils/catalogLogic';
import { GarmentStudioPlate } from './GarmentStudioPlate';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { navigate, addToBag, toggleWishlist, isWishlisted } = useStore();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const activeColor = product.colors[selectedColorIdx] || product.colors[0];
  const wishlisted = isWishlisted(product.id);

  const handleOpenProduct = () => {
    navigate(`/product/${product.slug}`);
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    const defaultSize = product.sizes.includes('M')
      ? 'M'
      : product.sizes[Math.floor(product.sizes.length / 2)] || product.sizes[0];
    addToBag(product, activeColor, defaultSize, 1);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product, activeColor.name);
  };

  return (
    <article className="group flex flex-col bg-white border border-[#E6E2DA] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(20,20,19,0.06)]">
      {/* Studio Garment Visual */}
      <div
        data-cursor="view"
        className="relative aspect-[3/4] w-full overflow-hidden bg-[#F2EFE9]"
      >
        <button
          type="button"
          onClick={handleOpenProduct}
          aria-label={`View ${product.name}`}
          className="w-full h-full block text-left focus-visible:outline-2 focus-visible:outline-[#6B1D2F]"
        >
          <GarmentStudioPlate
            silhouette={product.silhouette}
            color={activeColor}
            productName={product.name}
          />
        </button>

        {/* Quiet 1-line unboxed kicker if highlighted */}
        {product.badge && (
          <span className="pointer-events-none absolute top-3 left-3 text-[10px] tracking-[0.16em] uppercase font-medium text-[#6B1D2F] bg-[#FAF9F6]/90 px-2 py-1">
            {product.badge}
          </span>
        )}

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-2.5 right-2.5 w-9 h-9 flex items-center justify-center border transition-colors ${
            wishlisted
              ? 'bg-[#6B1D2F] text-[#FAF9F6] border-[#6B1D2F]'
              : 'bg-[#FAF9F6]/90 text-[#141413] border-[#E6E2DA] hover:border-[#141413]'
          }`}
        >
          <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
        </button>

        {/* Quick Add hover action */}
        <button
          type="button"
          onClick={handleQuickAdd}
          aria-label={`Quick add ${product.name} in ${activeColor.name}`}
          className="absolute bottom-2.5 right-2.5 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-200 bg-[#141413] text-[#FAF9F6] hover:bg-[#6B1D2F] px-3 py-1.5 text-[11px] font-medium tracking-[0.1em] uppercase flex items-center gap-1.5"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Quick Add</span>
        </button>
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          {/* Unboxed metadata with dot separator */}
          <div className="flex items-center gap-1.5 text-[11px] tracking-[0.06em] uppercase text-[#5C5852]">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span>{product.fabric}</span>
          </div>

          <button
            type="button"
            onClick={handleOpenProduct}
            className="text-left block w-full font-medium text-[15px] leading-snug text-[#141413] hover:text-[#6B1D2F] transition-colors line-clamp-1"
          >
            {product.name}
          </button>

          {/* Working Interactive Color Swatches */}
          <div className="pt-1 flex items-center gap-2" role="group" aria-label={`Color options for ${product.name}`}>
            {product.colors.map((variant, idx) => {
              const isSelected = idx === selectedColorIdx;
              return (
                <button
                  key={variant.name}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedColorIdx(idx);
                  }}
                  title={variant.name}
                  aria-label={`Select color ${variant.name} for ${product.name}`}
                  aria-pressed={isSelected}
                  className={`w-5 h-5 rounded-full border transition-transform ${
                    isSelected
                      ? 'ring-2 ring-[#6B1D2F] ring-offset-2 ring-offset-white scale-110 border-[#141413]/30'
                      : 'border-[#141413]/25 hover:scale-105'
                  }`}
                  style={{ backgroundColor: variant.hex }}
                />
              );
            })}
            <span className="text-[11px] text-[#5C5852] truncate ml-1">{activeColor.name}</span>
          </div>
        </div>

        {/* Price Row */}
        <div className="pt-2 border-t border-[#E6E2DA]/70 flex items-baseline justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-mono-tabular text-[15px] font-medium text-[#141413]">
              {formatINR(product.price)}
            </span>
            {product.compareAtPrice && (
              <span className="font-mono-tabular text-xs text-[#5C5852] line-through">
                {formatINR(product.compareAtPrice)}
              </span>
            )}
          </div>
          <span className="text-[11px] text-[#5C5852] font-mono-tabular">
            ★ {product.rating.toFixed(1)}
          </span>
        </div>
      </div>
    </article>
  );
}
