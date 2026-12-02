import { z } from 'zod';

export const apiErrorSchema = z.object({
  error: z.string().optional(),
  message: z.string().optional(),
});

export type ApiError = z.infer<typeof apiErrorSchema>;

export * from '@schemas/user.schema';
export * from '@schemas/product.schema';
export * from '@schemas/cart.schema';
