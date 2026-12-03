import { z } from 'zod';

function stripUnsafeControlChars(value: string): string {
  // Remove ASCII control characters (except newlines/tabs in message) and trim
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

const cleanRequiredText = (fieldLabel: string, min: number, max: number) =>
  z
    .string({ required_error: `${fieldLabel} is required.` })
    .transform(stripUnsafeControlChars)
    .pipe(
      z
        .string()
        .min(min, `${fieldLabel} must be at least ${min} characters.`)
        .max(max, `${fieldLabel} must not exceed ${max} characters.`),
    );

export const createEnquirySchema = z.object({
  name: cleanRequiredText('Name', 2, 120),
  phone: z
    .string({ required_error: 'Phone number is required.' })
    .transform((val) => stripUnsafeControlChars(val))
    .refine(
      (val) => {
        if (!/^[+\d\s().-]+$/.test(val)) return false;
        const digits = val.replace(/\D/g, '');
        return digits.length >= 7 && digits.length <= 15;
      },
      { message: 'Please provide a valid phone number.' },
    ),
  email: z
    .union([z.string(), z.null(), z.undefined()])
    .transform((val) => {
      if (typeof val !== 'string') return undefined;
      const trimmed = stripUnsafeControlChars(val);
      return trimmed.length === 0 ? undefined : trimmed;
    })
    .refine(
      (val) => val !== undefined && z.string().email().max(160).safeParse(val).success,
      { message: 'Please provide a valid email address.' },
    ),
  service: cleanRequiredText('Service', 2, 120),
  quantity: z
    .union([z.number(), z.string(), z.null(), z.undefined()])
    .transform((val) => {
      if (val === null || val === undefined || val === '') return undefined;
      return typeof val === 'string' ? Number(val) : val;
    })
    .refine(
      (val) =>
        val !== undefined &&
        typeof val === 'number' &&
        Number.isInteger(val) &&
        val >= 1 &&
        val <= 10_000_000,
      { message: 'Quantity must be a positive whole number.' },
    ),
  message: cleanRequiredText('Message', 5, 2000),
  artworkFileId: z.string().uuid().optional(),
  source: z
    .union([z.string(), z.null(), z.undefined()])
    .transform((val) => {
      if (typeof val !== 'string') return 'Shree Computers & Printers Website';
      const trimmed = stripUnsafeControlChars(val);
      return trimmed.length === 0 ? 'Shree Computers & Printers Website' : trimmed.slice(0, 120);
    }),
});

export type CreateEnquiryInput = z.infer<typeof createEnquirySchema>;
