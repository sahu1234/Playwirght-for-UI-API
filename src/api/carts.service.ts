import { type APIResponse } from '@playwright/test';
import { BaseApiClient, type TypedApiResponse } from '@api/base.api';
import {
  cartDetailsSchema,
  cartMutationResponseSchema,
  createCartResponseSchema,
  type CartDetails,
  type CartMutationResponse,
  type CreateCartResponse,
} from '@schemas/cart.schema';

export class CartsService extends BaseApiClient {
  async create(token?: string): Promise<TypedApiResponse<CreateCartResponse>> {
    return this.post('/carts', { token }, createCartResponseSchema);
  }

  async getById(cartId: string, token?: string): Promise<TypedApiResponse<CartDetails>> {
    return this.get(`/carts/${cartId}`, { token }, cartDetailsSchema);
  }

  async addItem(
    cartId: string,
    payload: { product_id: string; quantity: number },
    token?: string,
  ): Promise<TypedApiResponse<CartMutationResponse>> {
    return this.post(`/carts/${cartId}`, { data: payload, token }, cartMutationResponseSchema);
  }

  async updateItemQuantity(
    cartId: string,
    payload: { product_id: string; quantity: number },
    token?: string,
  ): Promise<TypedApiResponse<CartMutationResponse>> {
    return this.put(
      `/carts/${cartId}/product/quantity`,
      { data: payload, token },
      cartMutationResponseSchema,
    );
  }

  async removeItem(cartId: string, productId: string, token?: string): Promise<APIResponse> {
    return this.delete(`/carts/${cartId}/product/${productId}`, { token });
  }

  async removeCart(cartId: string, token?: string): Promise<APIResponse> {
    return this.delete(`/carts/${cartId}`, { token });
  }
}
