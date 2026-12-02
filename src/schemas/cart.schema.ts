import { z } from 'zod';
import { productSchema } from '@schemas/product.schema';

export const createCartResponseSchema = z.object({
  id: z.string().min(1),
});

export const cartMutationResponseSchema = z.object({
  result: z.string().min(1),
});

export const cartItemSchema = z.object({
  id: z.string().min(1),
  quantity: z.number().int().positive(),
  product_id: z.string().min(1),
  product: productSchema.optional(),
});

export const cartDetailsSchema = z.object({
  id: z.string().min(1),
  cart_items: z.array(cartItemSchema),
});

export type CreateCartResponse = z.infer<typeof createCartResponseSchema>;
export type CartMutationResponse = z.infer<typeof cartMutationResponseSchema>;
export type CartDetails = z.infer<typeof cartDetailsSchema>;
