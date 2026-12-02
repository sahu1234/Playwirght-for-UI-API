import { test, expect } from '@fixtures/index';
import { TestDataFactory } from '@utils/test-data.factory';

test.describe('Toolshop Hybrid E2E — Catalog, Product Details, Cart & Checkout', () => {
  test('1. Catalog search, price sorting, and reset reflect live API products', async ({
    api,
    catalogPage,
  }) => {
    const productsRes = await api.products.list({ page: 1 });
    expect(productsRes.status).toBe(200);
    const targetProduct = productsRes.data.data[0];
    expect(targetProduct).toBeDefined();

    await catalogPage.goto();
    await catalogPage.search(targetProduct!.name);

    const searchResults = await catalogPage.getVisibleProductNames();
    expect(searchResults).toContain(targetProduct!.name);

    await catalogPage.resetSearch();
    await catalogPage.sortBy('price,asc');

    await expect
      .poll(async () => {
        const prices = await catalogPage.getVisibleProductPrices();
        if (prices.length < 2) return false;
        const sortedPrices = [...prices].sort((a, b) => a - b);
        return JSON.stringify(prices) === JSON.stringify(sortedPrices);
      })
      .toBe(true);
  });

  test('2. Product Details — adjusts quantity, adds to cart, and updates navbar badge', async ({
    api,
    productDetailPage,
  }) => {
    const productsRes = await api.products.list({ page: 1 });
    const inStockProduct = productsRes.data.data.find((item) => item.in_stock);
    expect(inStockProduct, 'Expected at least one in-stock product').toBeDefined();

    await productDetailPage.gotoProduct(inStockProduct!.id);
    await expect(productDetailPage.productName).toHaveText(inStockProduct!.name);

    await productDetailPage.increaseQuantity(1);
    await expect(productDetailPage.quantityInput).toHaveValue('2');

    await productDetailPage.addToCart();
    await expect(productDetailPage.toastAlert).toContainText(/added to shopping cart/i);
    await expect(productDetailPage.navbar.cartQuantityBadge).toHaveText('2');
  });

  test('3. Hybrid API-seeded cart — verifies item in Cart UI and recalculates total on quantity update', async ({
    seedCart,
    cartPage,
  }) => {
    const { product } = await seedCart({ quantity: 1 });

    await cartPage.goto();

    const itemRow = cartPage.getItemRow(product.name);
    await expect(itemRow).toBeVisible();
    await expect(itemRow.getByTestId('product-quantity')).toHaveValue('1');

    const initialTotal = await cartPage.getCartTotal();
    expect(initialTotal).toBeCloseTo(product.price, 2);

    await cartPage.updateItemQuantity(product.name, 2);

    await expect(itemRow.getByTestId('product-quantity')).toHaveValue('2');
    await expect.poll(async () => cartPage.getCartTotal()).toBeCloseTo(product.price * 2, 2);
  });

  test('4. Hybrid E2E checkout — completes Cash on Delivery order using API-seeded user and cart', async ({
    seedCart,
    cartPage,
    checkoutPage,
    authenticatedUser,
  }) => {
    await seedCart({ quantity: 1 });
    const checkoutPayload = TestDataFactory.createCheckoutPayload({
      seed: 20261202,
      paymentMethod: 'cash-on-delivery',
    });

    await cartPage.goto();
    await cartPage.proceedToSignIn();

    await expect(checkoutPage.signedInMessage).toContainText(
      authenticatedUser.credentials.first_name,
    );
    await checkoutPage.proceedPastSignIn();

    await checkoutPage.fillBillingAddress(checkoutPayload.billing_address);
    await checkoutPage.completePayment(checkoutPayload);

    await expect(checkoutPage.orderConfirmation).toContainText(/thanks for your order/i);
  });
});
