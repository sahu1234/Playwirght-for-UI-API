import { z } from 'zod';

export const addressSchema = z.object({
  street: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  country: z.string().length(2), // ISO 2-letter country code, e.g. "US" or "IN"
  postal_code: z.string().min(1),
});

export const registerUserRequestSchema = z.object({
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  phone: z.string().min(5),
  email: z.string().email(),
  password: z.string().min(8),
  address: addressSchema,
});

export const registeredUserResponseSchema = z.object({
  id: z.string().min(1),
  first_name: z.string(),
  last_name: z.string(),
  email: z.string().email(),
  created_at: z.string().optional(),
});

export const loginResponseSchema = z.object({
  access_token: z.string().min(1),
  token_type: z.string().min(1),
  expires_in: z.number().positive(),
});

export const userProfileSchema = z.object({
  id: z.string().min(1),
  first_name: z.string(),
  last_name: z.string(),
  email: z.string().email(),
});

export type RegisterUserRequest = z.infer<typeof registerUserRequestSchema>;
export type RegisteredUserResponse = z.infer<typeof registeredUserResponseSchema>;
export type LoginResponse = z.infer<typeof loginResponseSchema>;
export type UserProfile = z.infer<typeof userProfileSchema>;
