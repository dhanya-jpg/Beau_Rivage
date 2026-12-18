import type { ColorVariant, GarmentSilhouette } from '../types/fashion';

interface GarmentStudioPlateProps {
  imageUrl?: string;
  silhouette: GarmentSilhouette;
  color: ColorVariant;
  productName: string;
  isDefaultColor?: boolean;
  className?: string;
}

const FALLBACK_SILHOUETTE_IMAGE =
  'https://images.unsplash.com/photo-1747817230338-fd252147d627?auto=format&fit=crop&w=900&q=85';

/**
 * Renders each garment's unique internet photography with calibrated studio dye
 * tinting when switching colorways—so every product shows a distinct photo.
 */
export function GarmentStudioPlate({
  imageUrl,
  color,
  productName,
  isDefaultColor = false,
  className = '',
}: GarmentStudioPlateProps) {
  const src = imageUrl || FALLBACK_SILHOUETTE_IMAGE;

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[var(--bg-surface)] select-none ${className}`}
      data-active-color={color.name}
    >
      <img
        src={src}
        alt={`${productName} in ${color.name}`}
        referrerPolicy="no-referrer"
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
      />

      {/* Live studio dye tint layer for non-default colorways */}
      {!isDefaultColor && (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none transition-colors duration-300"
            style={{
              backgroundColor: color.hex,
              mixBlendMode: 'color',
              opacity: 0.72,
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none transition-colors duration-300"
            style={{
              backgroundColor: color.secondaryHex,
              mixBlendMode: 'multiply',
              opacity: 0.24,
            }}
          />
        </>
      )}

      {/* Subtle bottom scrim for clean colourway legibility */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#161210]/75 via-[#161210]/20 to-transparent pointer-events-none"
      />

      {/* Live Colorway Swatch Indicator */}
      <div className="absolute bottom-2.5 left-3 flex items-center gap-2 pointer-events-none">
        <span
          className="w-3 h-3 rounded-full border border-[#FBF8F3]/80 shrink-0"
          style={{ backgroundColor: color.hex }}
        />
        <span className="text-[10px] tracking-[0.14em] uppercase text-[#FBF8F3] font-medium">
          {color.name}
        </span>
      </div>
    </div>
  );
}
