import { type Locator, type Page } from '@playwright/test';
import { BasePage } from '@pages/base.page';

export class ProductDetailPage extends BasePage {
  readonly productName: Locator;
  readonly unitPrice: Locator;
  readonly productDescription: Locator;
  readonly quantityInput: Locator;
  readonly increaseQuantityButton: Locator;
  readonly decreaseQuantityButton: Locator;
  readonly addToCartButton: Locator;
  readonly addToFavoritesButton: Locator;
  readonly outOfStockBadge: Locator;
  readonly toastAlert: Locator;

  constructor(page: Page) {
    super(page);
    this.productName = page.getByTestId('product-name');
    this.unitPrice = page.getByTestId('unit-price');
    this.productDescription = page.getByTestId('product-description');
    this.quantityInput = page.getByTestId('quantity');
    this.increaseQuantityButton = page.getByTestId('increase-quantity');
    this.decreaseQuantityButton = page.getByTestId('decrease-quantity');
    this.addToCartButton = page.getByTestId('add-to-cart');
    this.addToFavoritesButton = page.getByTestId('add-to-favorites');
    this.outOfStockBadge = page.getByTestId('out-of-stock');
    this.toastAlert = page.getByRole('alert');
  }

  async gotoProduct(productId: string): Promise<void> {
    await super.goto(`/product/${productId}`);
    await this.productName.waitFor({ state: 'visible' });
  }

  async setQuantity(quantity: number): Promise<void> {
    await this.quantityInput.fill(String(quantity));
  }

  async increaseQuantity(times = 1): Promise<void> {
    for (let i = 0; i < times; i += 1) {
      await this.increaseQuantityButton.click();
    }
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
    await this.toastAlert.waitFor({ state: 'visible' });
  }

  async getUnitPrice(): Promise<number> {
    const raw = (await this.unitPrice.textContent()) ?? '0';
    return Number.parseFloat(raw.replace(/[^0-9.]/g, ''));
  }
}
