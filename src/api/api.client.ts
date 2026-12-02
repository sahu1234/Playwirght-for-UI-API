import { type APIRequestContext } from '@playwright/test';
import { CartsService } from '@api/carts.service';
import { ProductsService } from '@api/products.service';
import { UsersService } from '@api/users.service';

export class ApiClient {
  readonly users: UsersService;
  readonly products: ProductsService;
  readonly carts: CartsService;

  constructor(request: APIRequestContext) {
    this.users = new UsersService(request);
    this.products = new ProductsService(request);
    this.carts = new CartsService(request);
  }
}
