import { z } from 'zod';

const httpsUrl = z.union([
  z.literal(''),
  z.string().trim().url().max(500).refine((value) => new URL(value).protocol === 'https:'),
]).transform((value) => value || null);

export const siteSettingsInputSchema = z.object({
  phone: z.string().trim().min(3).max(40),
  phoneDisplay: z.string().trim().min(3).max(60),
  whatsapp: z.string().trim().min(3).max(40),
  secondaryPhone: z.string().trim().min(3).max(40),
  secondaryPhoneDisplay: z.string().trim().min(3).max(60),
  location: z.string().trim().min(3).max(240),
  facebookUrl: httpsUrl,
  instagramUrl: httpsUrl,
  availableLanguages: z.array(z.enum(['sq', 'en'])).min(1).max(2).refine(
    (languages) => new Set(languages).size === languages.length,
    'A language can only be selected once.',
  ),
}).strict();

export type SiteSettingsInput = z.infer<typeof siteSettingsInputSchema>;
