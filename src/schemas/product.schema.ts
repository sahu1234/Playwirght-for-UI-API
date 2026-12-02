import { z } from 'zod';

export const brandSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
});

export const categorySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1),
});

export const productSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().nullable().optional(),
  price: z.number().nonnegative(),
  in_stock: z.boolean(),
  brand: brandSchema.optional(),
  category: categorySchema.optional(),
});

export const paginatedProductsSchema = z.object({
  current_page: z.number().int().positive(),
  last_page: z.number().int().positive(),
  per_page: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  data: z.array(productSchema),
});

export type Product = z.infer<typeof productSchema>;
export type PaginatedProducts = z.infer<typeof paginatedProductsSchema>;
