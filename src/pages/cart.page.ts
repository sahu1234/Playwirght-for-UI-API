import { type Locator, type Page } from '@playwright/test';
import { BasePage } from '@pages/base.page';

export class CartPage extends BasePage {
  readonly lineItems: Locator;
  readonly productTitles: Locator;
  readonly productQuantities: Locator;
  readonly linePrices: Locator;
  readonly cartTotal: Locator;
  readonly proceedButton: Locator;

  constructor(page: Page) {
    super(page);
    this.lineItems = page.locator('tbody tr');
    this.productTitles = page.getByTestId('product-title');
    this.productQuantities = page.getByTestId('product-quantity');
    this.linePrices = page.getByTestId('line-price');
    this.cartTotal = page.getByTestId('cart-total');
    this.proceedButton = page.getByTestId('proceed-1');
  }

  override async goto(): Promise<void> {
    await super.goto('/checkout');
    await this.cartTotal.waitFor({ state: 'visible' });
  }

  getItemRow(productName: string): Locator {
    return this.lineItems.filter({ hasText: productName });
  }

  async updateItemQuantity(productName: string, quantity: number): Promise<void> {
    const row = this.getItemRow(productName);
    const quantityInput = row.getByTestId('product-quantity');
    const updateResponse = this.page.waitForResponse(
      (res) => res.url().includes('/carts/') && res.request().method() === 'PUT' && res.ok(),
    );

    await quantityInput.fill(String(quantity));
    await quantityInput.press('Enter');
    await updateResponse;
  }

  async removeItem(productName: string): Promise<void> {
    const row = this.getItemRow(productName);
    await row.locator('a.btn-danger').click();
  }

  async getCartTotal(): Promise<number> {
    const raw = (await this.cartTotal.textContent()) ?? '0';
    return Number.parseFloat(raw.replace(/[^0-9.]/g, ''));
  }

  async proceedToSignIn(): Promise<void> {
    await this.proceedButton.click();
  }
}
