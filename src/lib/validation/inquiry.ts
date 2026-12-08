import { z } from 'zod';

export const PROJECT_TYPES = [
  'Web App / SaaS',
  'Desktop / Business Software',
  'Mobile App',
  'AI & Automation',
  'Custom Website',
  'Store Customization',
  'Other',
] as const;

export const BUDGET_RANGES = [
  '< ₹25k / $300',
  '₹25k-₹1L / $300-$1.2k',
  '₹1L-₹3L / $1.2k-$3.5k',
  '₹3L+ / $3.5k+',
  'Not sure yet',
] as const;

export const TIMELINES = ['ASAP (< 1 month)', '1-3 months', 'Flexible'] as const;

export const inquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name (at least 2 characters).').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(180),
  phone: z.string().trim().max(40).optional().or(z.literal('')),
  projectType: z.enum(PROJECT_TYPES),
  budgetRange: z.enum(BUDGET_RANGES).optional().default('Not sure yet'),
  timeline: z.enum(TIMELINES),
  brief: z
    .string()
    .trim()
    .min(20, 'Please share a brief overview (at least 20 characters).')
    .max(3000, 'Brief must stay under 3,000 characters.'),
  turnstileToken: z.string().optional().or(z.literal('')),
});

export type InquiryPayload = z.infer<typeof inquirySchema>;
