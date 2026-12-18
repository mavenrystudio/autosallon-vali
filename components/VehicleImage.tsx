import type { ImageVariant, VehicleImage as VehicleImageData } from '@/lib/inventory';

interface Props {
  image: VehicleImageData;
  sizes: string;
  priority?: boolean;
  className?: string;
}

export function VehicleImage({ image, sizes, priority = false, className }: Props) {
  const srcSet = (pick: (v: ImageVariant) => string, full: string) =>
    [...image.variants.map((v) => `${pick(v)} ${v.width}w`), `${full} ${image.width}w`].join(', ');

  return (
    <picture>
      <source type="image/avif" srcSet={srcSet((v) => v.avif, image.avif)} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet((v) => v.webp, image.webp)} sizes={sizes} />
      <img
        src={image.file}
        srcSet={srcSet((v) => v.jpg, image.file)}
        sizes={sizes}
        width={image.width}
        height={image.height}
        alt={image.alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        className={className}
      />
    </picture>
  );
}
