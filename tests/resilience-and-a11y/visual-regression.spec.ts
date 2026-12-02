import { test, expect } from '@fixtures/index';

test.describe('Visual Regression — Masked Screenshot Assertions', () => {
  test('1. Catalog page matches baseline with dynamic prices and user menu masked', async ({
    authenticatedPage,
    catalogPage,
  }) => {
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
