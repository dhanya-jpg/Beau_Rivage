export type ImageSizeVariant = 'thumb' | 'card' | 'detail';

const WIDTH_BY_VARIANT: Record<ImageSizeVariant, { w: number; q: number }> = {
  thumb: { w: 180, q: 65 },
  card: { w: 420, q: 75 },
  detail: { w: 820, q: 80 },
};

/**
 * Serves appropriately sized, WebP-encoded images per slot so product cards and
 * thumbnails never download oversized full-resolution assets or stall scrolling.
 */
export function getOptimizedImageUrl(
  rawUrl: string,
  variant: ImageSizeVariant = 'card'
): string {
  if (!rawUrl) return rawUrl;

  if (rawUrl.includes('images.unsplash.com/')) {
    const { w, q } = WIDTH_BY_VARIANT[variant];
    try {
      const url = new URL(rawUrl);
      url.searchParams.set('auto', 'format');
      url.searchParams.set('fit', 'crop');
      url.searchParams.set('fm', 'webp');
      url.searchParams.set('w', String(w));
      url.searchParams.set('q', String(q));
      return url.toString();
    } catch {
      return rawUrl;
    }
  }

  if (rawUrl.includes('cdn.dummyjson.com/product-images/') && variant !== 'detail') {
    return rawUrl.replace(/\/1\.webp(?:\?.*)?$/i, '/thumbnail.webp');
  }

  return rawUrl;
}
