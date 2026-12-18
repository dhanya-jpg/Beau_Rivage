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
    <article className="group flex flex-col bg-[var(--bg-card)] border border-[var(--border-hairline)] transition-colors duration-200 hover:border-[var(--accent-cognac)]">
      {/* Studio Garment Visual */}
      <div
        data-cursor="view"
        className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--bg-surface)]"
      >
        <button
          type="button"
          onClick={handleOpenProduct}
          aria-label={`View ${product.name}`}
          className="w-full h-full block text-left focus-visible:outline-2 focus-visible:outline-[var(--accent-cognac)]"
        >
          <GarmentStudioPlate
            imageUrl={product.imageUrl}
            silhouette={product.silhouette}
            color={activeColor}
            productName={product.name}
            isDefaultColor={selectedColorIdx === 0}
          />
        </button>

        {/* Quiet 1-line kicker */}
        {product.badge && (
          <span className="pointer-events-none absolute top-3 left-3 text-[10px] tracking-[0.16em] uppercase font-semibold text-[#FBF8F3] bg-[#161210]/85 px-2.5 py-1 border border-[#C69D58]/40">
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
              ? 'bg-[var(--accent-cognac)] text-[#FBF8F3] border-[var(--accent-cognac)]'
              : 'bg-[var(--bg-card)]/95 text-[var(--text-primary)] border-[var(--border-hairline)] hover:border-[var(--accent-gold)]'
          }`}
        >
          <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
        </button>

        {/* Quick Add hover action */}
        <button
          type="button"
          onClick={handleQuickAdd}
          aria-label={`Quick add ${product.name} in ${activeColor.name}`}
          className="absolute bottom-2.5 right-2.5 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-200 bg-[#161210] text-[#FBF8F3] hover:bg-[var(--accent-cognac)] px-3 py-1.5 text-[11px] font-medium tracking-[0.1em] uppercase flex items-center gap-1.5"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Quick Add</span>
        </button>
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          {/* Unboxed niche + fabric metadata */}
          <div className="flex items-center gap-1.5 text-[11px] tracking-[0.06em] uppercase text-[var(--text-secondary)]">
            <span className="truncate">{product.niche}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{product.fabric}</span>
          </div>

          <button
            type="button"
            onClick={handleOpenProduct}
            className="text-left block w-full font-medium text-[15px] leading-snug text-[var(--text-primary)] hover:text-[var(--accent-cognac)] transition-colors line-clamp-1"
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
                      ? 'ring-2 ring-[var(--accent-cognac)] ring-offset-2 ring-offset-[var(--bg-card)] scale-110 border-[var(--text-primary)]/50'
                      : 'border-[var(--text-primary)]/25 hover:scale-105'
                  }`}
                  style={{ backgroundColor: variant.hex }}
                />
              );
            })}
            <span className="text-[11px] text-[var(--text-secondary)] truncate ml-1">{activeColor.name}</span>
          </div>
        </div>

        {/* Price Row */}
        <div className="pt-2 border-t border-[var(--border-hairline)] flex items-baseline justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-mono-tabular text-[15px] font-semibold text-[var(--text-primary)]">
              {formatINR(product.price)}
            </span>
            {product.compareAtPrice && (
              <span className="font-mono-tabular text-xs text-[var(--text-secondary)] line-through">
                {formatINR(product.compareAtPrice)}
              </span>
            )}
          </div>
          <span className="text-[11px] text-[var(--text-secondary)] font-mono-tabular">
            ★ {product.rating.toFixed(1)}
          </span>
        </div>
      </div>
    </article>
  );
}
