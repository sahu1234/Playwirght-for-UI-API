import { BaseApiClient, type TypedApiResponse } from '@api/base.api';
import {
  paginatedProductsSchema,
  productSchema,
  type PaginatedProducts,
  type Product,
} from '@schemas/product.schema';

export interface ProductQueryParams {
  page?: number;
  between?: string;
  sort?: string;
  q?: string;
}

export class ProductsService extends BaseApiClient {
  async list(params?: ProductQueryParams): Promise<TypedApiResponse<PaginatedProducts>> {
    const query: Record<string, string | number> = {};
    if (params?.page !== undefined) query.page = params.page;
    if (params?.between !== undefined) query.between = params.between;
    if (params?.sort !== undefined) query.sort = params.sort;
    if (params?.q !== undefined) query.q = params.q;

    return this.get('/products', { params: query }, paginatedProductsSchema);
  }

  async getById(productId: string, validate = true): Promise<TypedApiResponse<Product>> {
    return this.get(`/products/${productId}`, undefined, validate ? productSchema : undefined);
  }
}
