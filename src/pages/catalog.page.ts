import { type Locator, type Page } from '@playwright/test';
import { BasePage } from '@pages/base.page';

export type CatalogSortOption = 'name,asc' | 'name,desc' | 'price,desc' | 'price,asc';

export class CatalogPage extends BasePage {
  readonly searchInput: Locator;
  readonly searchSubmitButton: Locator;
  readonly searchResetButton: Locator;
  readonly sortSelect: Locator;
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;
  readonly searchCaption: Locator;
  readonly noResultsMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.getByTestId('search-query');
    this.searchSubmitButton = page.getByTestId('search-submit');
    this.searchResetButton = page.getByTestId('search-reset');
    this.sortSelect = page.getByTestId('sort');
    this.productCards = page.locator('a.card');
    this.productNames = page.getByTestId('product-name');
    this.productPrices = page.getByTestId('product-price');
    this.searchCaption = page.getByTestId('search-caption');
    this.noResultsMessage = page.getByTestId('no-results');
  }

  override async goto(): Promise<void> {
    await super.goto('/');
    await this.productCards.first().waitFor({ state: 'visible' });
  }

  async search(query: string): Promise<void> {
    await this.searchInput.fill(query);
    await this.searchSubmitButton.click();
    await this.searchCaption.waitFor({ state: 'visible' });
  }

  async resetSearch(): Promise<void> {
    const responsePromise = this.page.waitForResponse(
      (res) => res.url().includes('/products') && res.request().method() === 'GET' && res.ok(),
    );
    await this.searchResetButton.click();
    await responsePromise;
    await this.productCards.first().waitFor({ state: 'visible' });
  }

  async sortBy(option: CatalogSortOption): Promise<void> {
    const responsePromise = this.page.waitForResponse(
      (res) => res.url().includes('/products') && res.request().method() === 'GET' && res.ok(),
    );
    await this.sortSelect.selectOption(option);
    await responsePromise;
    await this.productCards.first().waitFor({ state: 'visible' });
  }

  async filterByCheckboxLabel(label: string): Promise<void> {
    const responsePromise = this.page.waitForResponse(
      (res) => res.url().includes('/products') && res.ok(),
    );
    await this.page.getByRole('checkbox', { name: label }).check();
    await responsePromise;
  }

  async openProductByName(name: string): Promise<void> {
    await this.productCards.filter({ hasText: name }).first().click();
  }

  async getVisibleProductNames(): Promise<string[]> {
    const names = await this.productNames.allTextContents();
    return names.map((text) => text.trim()).filter(Boolean);
  }

  async getVisibleProductPrices(): Promise<number[]> {
    const rawPrices = await this.productPrices.allTextContents();
    return rawPrices
      .map((text) => Number.parseFloat(text.replace(/[^0-9.]/g, '')))
      .filter((price) => !Number.isNaN(price));
  }
}
