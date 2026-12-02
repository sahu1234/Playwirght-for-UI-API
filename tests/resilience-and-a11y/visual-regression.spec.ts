import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@fixtures/index';

const SNAPSHOTS_DIR = path.resolve(import.meta.dirname, 'visual-regression.spec.ts-snapshots');

function hasBaselineForCurrentPlatform(baseName: string): boolean {
  const filename = `${baseName}-accessibility-${process.platform}.png`;
  return fs.existsSync(path.join(SNAPSHOTS_DIR, filename));
}

test.describe('Visual Regression — Masked Screenshot Assertions', () => {
  test('1. Catalog page matches baseline with dynamic prices and user menu masked', async ({
    authenticatedPage,
    catalogPage,
  }) => {
    test.skip(
      Boolean(process.env.CI) && !hasBaselineForCurrentPlatform('catalog-page-masked'),
      `No ${process.platform} baseline committed yet — generate via Docker (--update-snapshots) to enable on CI`,
    );

    await catalogPage.goto();
    await expect(catalogPage.productCards.first()).toBeVisible();

    await expect(authenticatedPage).toHaveScreenshot('catalog-page-masked.png', {
      animations: 'disabled',
      fullPage: false,
      maxDiffPixelRatio: 0.02,
      mask: [
        catalogPage.productPrices,
        catalogPage.navbar.userMenu,
        catalogPage.navbar.cartQuantityBadge,
      ],
    });
  });

  test('2. Checkout cart summary matches baseline with dynamic product titles and totals masked', async ({
    authenticatedPage,
    seedCart,
    cartPage,
  }) => {
    test.skip(
      Boolean(process.env.CI) && !hasBaselineForCurrentPlatform('checkout-cart-masked'),
      `No ${process.platform} baseline committed yet — generate via Docker (--update-snapshots) to enable on CI`,
    );

    await seedCart({ quantity: 1 });
    await cartPage.goto();
    await expect(cartPage.lineItems.first()).toBeVisible();

    await expect(authenticatedPage).toHaveScreenshot('checkout-cart-masked.png', {
      animations: 'disabled',
      fullPage: false,
      maxDiffPixelRatio: 0.02,
      mask: [
        cartPage.productTitles,
        cartPage.linePrices,
        cartPage.cartTotal,
        cartPage.navbar.userMenu,
      ],
    });
  });
});
