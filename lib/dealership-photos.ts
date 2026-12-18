import type { VehicleImage } from '@/lib/vehicle-schema';

/**
 * The dealership's own images of its premises in Çagllavicë. They carry the same
 * variant-set shape as an uploaded vehicle photograph so the single `<picture>`
 * renderer covers both, and the files are pre-generated because `next.config.ts`
 * turns the runtime image optimiser off.
 *
 * Provenance, and the fact that the office image is a render rather than a
 * photograph: public/images/SOURCES.md
 */
const DIR = '/images/dealership';

interface Size {
  width: number;
  height: number;
}

// The largest entry is the file's own name; the rest are suffixed with -width.
function photo(name: string, sizes: Size[], alt: string): VehicleImage {
  const [full, ...rest] = sizes;
  const stem = (width: number) => `${DIR}/${name}${width === full.width ? '' : `-${width}`}`;
  return {
    file: `${stem(full.width)}.jpg`,
    webp: `${stem(full.width)}.webp`,
    avif: `${stem(full.width)}.avif`,
    variants: rest.map((size) => ({
      width: size.width,
      jpg: `${stem(size.width)}.jpg`,
      webp: `${stem(size.width)}.webp`,
      avif: `${stem(size.width)}.avif`,
    })),
    width: full.width,
    height: full.height,
    alt,
    sourcePhotoUrl: null,
  };
}

const LANDSCAPE: Size[] = [
  { width: 1440, height: 1080 },
  { width: 960, height: 720 },
  { width: 640, height: 480 },
];

const PORTRAIT: Size[] = [
  { width: 877, height: 1560 },
  { width: 640, height: 1138 },
  { width: 480, height: 854 },
];

/** Wide view of the lot from the office side: the AUTO VALI totem, the parked stock, the neighbouring units. */
export function lotWide(alt: string): VehicleImage {
  return photo('lot-wide', LANDSCAPE, alt);
}

/** Closer view of the front row of the same lot. */
export function lotRows(alt: string): VehicleImage {
  return photo('lot-rows', LANDSCAPE, alt);
}

/**
 * Night view of the office front. This is a render, not a photograph, so its alt
 * text and caption have to say so; the real photographs above are what the
 * premises actually look like.
 */
export function officeFront(alt: string): VehicleImage {
  return photo('office', PORTRAIT, alt);
}
