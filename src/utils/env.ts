import { z } from 'zod';

const envSchema = z.object({
  BASE_URL: z.string().url().default('https://practicesoftwaretesting.com'),
  API_URL: z.string().url().default('https://api.practicesoftwaretesting.com'),
  TEST_USER_EMAIL: z.string().email().optional(),
  TEST_USER_PASSWORD: z.string().min(1).optional(),
});

export type EnvConfig = z.infer<typeof envSchema>;

export const env: EnvConfig = envSchema.parse({
  BASE_URL: process.env.BASE_URL ?? 'https://practicesoftwaretesting.com',
  API_URL: process.env.API_URL ?? 'https://api.practicesoftwaretesting.com',
  TEST_USER_EMAIL: process.env.TEST_USER_EMAIL || undefined,
  TEST_USER_PASSWORD: process.env.TEST_USER_PASSWORD || undefined,
});
