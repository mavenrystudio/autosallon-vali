import { z } from 'zod';

export type VehicleStatus = 'available' | 'reserved' | 'sold' | 'unverified';

export interface ImageVariant {
  width: number;
  jpg: string;
  webp: string;
  avif: string;
}

export interface VehicleImage {
  file: string;
  webp: string;
  avif: string;
  variants: ImageVariant[];
  width: number;
  height: number;
  alt: string;
  sourcePhotoUrl: string | null;
}

export interface Vehicle {
  id: string;
  slug: string;
  canonicalId: string;
  sourceUrl: string | null;
  postedAt: string | null;
  brand: string;
  model: string;
  trim: string | null;
  year: number | null;
  month: number | null;
  mileageKm: number | null;
  mileageNote?: string | null;
  engine: string | null;
  power: number | null;
  fuel: string | null;
  transmission: string | null;
  price: number | null;
  currency?: string | null;
  pricePublished: boolean;
  status: VehicleStatus;
  featured: boolean;
  featuredOrder?: number | null;
  published?: boolean;
  equipment: string[];
  description: string;
  sourceCaption: string;
  images: VehicleImage[];
  clusterKey: string;
  archived: boolean;
  duplicateOf?: string | null;
  archivedReason?: string | null;
  alsoAdvertised?: string | null;
  galleryNote?: string | null;
}

export interface Contact {
  phone: string;
  phoneDisplay: string;
  whatsapp: string;
  secondaryPhone: string;
  secondaryPhoneDisplay: string;
  location: string;
  facebookUrl?: string | null;
  instagramUrl?: string | null;
  availableLanguages?: string[];
}

const assetUrlSchema = z.string().refine((value) => {
  if (value.startsWith('/images/') && !value.startsWith('//')) return true;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}, 'Image references must use local image paths or HTTPS URLs.');

const imageVariantSchema = z.object({
  width: z.number().int().positive(),
  jpg: assetUrlSchema,
  webp: assetUrlSchema,
  avif: assetUrlSchema,
});

export const vehicleImageSchema = z.object({
  file: assetUrlSchema,
  webp: assetUrlSchema,
  avif: assetUrlSchema,
  variants: z.array(imageVariantSchema),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: z.string(),
  sourcePhotoUrl: z.union([z.literal(''), assetUrlSchema]).nullable(),
});
