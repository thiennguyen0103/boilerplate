import { z } from 'zod';

export const loginSchema = z.object({
  email: z.email('Enter a valid email address.'),
  password: z
    .string()
    .min(8, 'Use at least 8 characters.')
    .max(72, 'Use at most 72 characters.'),
});

export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z
      .string()
      .min(2, 'Use at least 2 characters.')
      .max(100, 'Use at most 100 characters.'),
    email: z.email('Enter a valid email address.'),
    password: z
      .string()
      .min(8, 'Use at least 8 characters.')
      .max(72, 'Use at most 72 characters.'),
    confirmation: z
      .string()
      .min(8, 'Use at least 8 characters.')
      .max(72, 'Use at most 72 characters.'),
  })
  .refine((values) => values.password === values.confirmation, {
    message: 'Passwords do not match.',
    path: ['confirmation'],
  });

export type RegisterValues = z.infer<typeof registerSchema>;

export const emailSchema = z.object({
  email: z.email('Enter a valid email address.'),
});

export type EmailValues = z.infer<typeof emailSchema>;

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Use at least 8 characters.')
      .max(72, 'Use at most 72 characters.'),
    confirmation: z
      .string()
      .min(8, 'Use at least 8 characters.')
      .max(72, 'Use at most 72 characters.'),
  })
  .refine((values) => values.password === values.confirmation, {
    message: 'Passwords do not match.',
    path: ['confirmation'],
  });

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
