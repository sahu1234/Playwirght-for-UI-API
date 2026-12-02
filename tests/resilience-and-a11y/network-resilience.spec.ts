import { test, expect } from '@fixtures/index';

test.describe('Network Resilience — /products Interception', () => {
  test('1. Handles 500 Internal Server Error on /products gracefully without uncaught crashes', async ({
    authenticatedPage,
    catalogPage,
  }) => {
    const uncaughtErrors: string[] = [];
    authenticatedPage.on('pageerror', (err) => uncaughtErrors.push(err.message));

    await authenticatedPage.route('**/products**', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Internal Server Error (simulated)' }),
      });
    });

    await authenticatedPage.goto('/', { waitUntil: 'domcontentloaded' });

    // Navbar and search shell remain rendered and interactive despite backend failure
    await expect(catalogPage.navbar.root).toBeVisible();
    await expect(catalogPage.searchInput).toBeVisible();
    await expect(catalogPage.productCards).toHaveCount(0);
    expect(uncaughtErrors).toEqual([]);
  });

  test('2. Recovers cleanly under simulated slow latency on /products', async ({
    authenticatedPage,
    catalogPage,
  }) => {
    const simulatedDelayMs = 1_500;

    await authenticatedPage.route('**/products**', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, simulatedDelayMs));
      await route.continue();
    });

    const startTime = Date.now();
    await catalogPage.goto();
    const elapsedMs = Date.now() - startTime;

    expect(elapsedMs).toBeGreaterThanOrEqual(simulatedDelayMs);
    expect(await catalogPage.productCards.count()).toBeGreaterThan(0);
  });
});
