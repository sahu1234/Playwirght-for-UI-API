import { type Page } from '@playwright/test';
import { NavbarComponent } from '@pages/components/navbar.component';

export abstract class BasePage {
  protected readonly page: Page;
  readonly navbar: NavbarComponent;

  constructor(page: Page) {
    this.page = page;
    this.navbar = new NavbarComponent(page);
  }

  async goto(path = '/'): Promise<void> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }
}
