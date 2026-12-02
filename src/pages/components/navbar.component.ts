import { type Locator, type Page } from '@playwright/test';

export class NavbarComponent {
  readonly root: Locator;
  readonly homeLink: Locator;
  readonly categoriesMenu: Locator;
  readonly contactLink: Locator;
  readonly signInLink: Locator;
  readonly userMenu: Locator;
  readonly signOutLink: Locator;
  readonly cartLink: Locator;
  readonly cartQuantityBadge: Locator;

  constructor(private readonly page: Page) {
    this.root = page.getByRole('navigation');
    this.homeLink = page.getByTestId('nav-home');
    this.categoriesMenu = page.getByTestId('nav-categories');
    this.contactLink = page.getByTestId('nav-contact');
    this.signInLink = page.getByTestId('nav-sign-in');
    this.userMenu = page.getByTestId('nav-menu');
    this.signOutLink = page.getByTestId('nav-sign-out');
    this.cartLink = page.getByTestId('nav-cart');
    this.cartQuantityBadge = page.getByTestId('cart-quantity');
  }

  async openHome(): Promise<void> {
    await this.homeLink.click();
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }

  async openCategory(categoryName: string): Promise<void> {
    await this.categoriesMenu.click();
    await this.page.getByRole('link', { name: categoryName }).click();
  }

  async signOut(): Promise<void> {
    await this.userMenu.click();
    await this.signOutLink.click();
  }

  async getCartCount(): Promise<number> {
    const isVisible = await this.cartQuantityBadge.isVisible();
    if (!isVisible) {
      return 0;
    }
    const text = (await this.cartQuantityBadge.textContent())?.trim() ?? '0';
    return Number.parseInt(text, 10) || 0;
  }
}
