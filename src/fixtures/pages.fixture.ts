import { expect } from '@playwright/test';
import { authTest } from '@fixtures/auth.fixture';
import { CartPage, CatalogPage, CheckoutPage, ProductDetailPage } from '@pages/index';
import { type Product } from '@schemas/product.schema';

export interface SeededCartResult {
  cartId: string;
  product: Product;
  quantity: number;
}

export interface PageFixtures {
  catalogPage: CatalogPage;
  productDetailPage: ProductDetailPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  seedCart: (options?: { product?: Product; quantity?: number }) => Promise<SeededCartResult>;
}

export const pagesTest = authTest.extend<PageFixtures>({
  catalogPage: async ({ authenticatedPage }, use) => {
    await use(new CatalogPage(authenticatedPage));
  },

  productDetailPage: async ({ authenticatedPage }, use) => {
    await use(new ProductDetailPage(authenticatedPage));
  },

  cartPage: async ({ authenticatedPage }, use) => {
    await use(new CartPage(authenticatedPage));
  },

  checkoutPage: async ({ authenticatedPage }, use) => {
    await use(new CheckoutPage(authenticatedPage));
  },

  seedCart: async ({ api, authenticatedUser, authenticatedPage }, use) => {
    await use(async (options = {}) => {
      const quantity = options.quantity ?? 1;
      let product = options.product;

      if (!product) {
        const productsRes = await api.products.list({ page: 1 });
        expect(productsRes.status).toBe(200);
        product = productsRes.data.data.find((item) => item.in_stock);
        expect(product, 'Expected at least one in-stock product to seed cart').toBeDefined();
      }

      const createCartRes = await api.carts.create(authenticatedUser.token);
      expect(createCartRes.status).toBe(201);
      const cartId = createCartRes.data.id;

      const addItemRes = await api.carts.addItem(
        cartId,
        { product_id: product!.id, quantity },
        authenticatedUser.token,
      );
      expect(addItemRes.status).toBe(200);

      // Toolshop Angular frontend reads cart_id from sessionStorage
      await authenticatedPage.addInitScript((id: string) => {
        window.sessionStorage.setItem('cart_id', id);
      }, cartId);

      return {
        cartId,
        product: product!,
        quantity,
      };
    });
  },
});
