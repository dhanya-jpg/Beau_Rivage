import type { ColorVariant, GarmentSilhouette } from '../types/fashion';
import { getOptimizedImageUrl, type ImageSizeVariant } from '../utils/imageUrl';

interface GarmentStudioPlateProps {
  imageUrl?: string;
  silhouette: GarmentSilhouette;
  color?: ColorVariant;
  productName: string;
  sizeVariant?: ImageSizeVariant;
  priority?: boolean;
  className?: string;
}

const FALLBACK_SILHOUETTE_IMAGE =
  'https://images.unsplash.com/photo-1747817230338-fd252147d627?auto=format&fit=crop&w=420&q=75';

/**
 * Renders each garment's unique internet photography in its original finish
 * with optimized sizing per layout slot.
 */
export function GarmentStudioPlate({
  imageUrl,
  productName,
  sizeVariant = 'card',
  priority = false,
  className = '',
}: GarmentStudioPlateProps) {
  const src = getOptimizedImageUrl(imageUrl || FALLBACK_SILHOUETTE_IMAGE, sizeVariant);

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[var(--bg-surface)] select-none ${className}`}
    >
      <img
        src={src}
        alt={productName}
        referrerPolicy="no-referrer"
        width={sizeVariant === 'detail' ? 820 : sizeVariant === 'thumb' ? 180 : 420}
        height={sizeVariant === 'detail' ? 1025 : sizeVariant === 'thumb' ? 225 : 560}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        className="w-full h-full object-cover object-top"
      />
    </div>
  );
}
