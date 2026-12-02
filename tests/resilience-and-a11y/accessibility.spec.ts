import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@fixtures/index';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

test.describe('Accessibility Audits — WCAG 2.1 A/AA', () => {
  test('1. Home / Catalog page passes WCAG 2.1 A/AA without critical violations', async ({
    authenticatedPage,
    catalogPage,
  }, testInfo) => {
    await catalogPage.goto();

    const axeResults = await new AxeBuilder({ page: authenticatedPage })
      .withTags(WCAG_TAGS)
      .analyze();

    await testInfo.attach('axe-home-violations', {
      body: JSON.stringify(axeResults.violations, null, 2),
      contentType: 'application/json',
    });

    // Gate CI on critical violations while preserving full serious/moderate/minor findings in the report
    // (Toolshop demo has known upstream serious issues on #language and filter <ul>/<fieldset> markup)
    const criticalViolations = axeResults.violations.filter((v) => v.impact === 'critical');
    expect(
      criticalViolations,
      `Found ${criticalViolations.length} critical WCAG violations on Home`,
    ).toEqual([]);
  });

  test('2. Checkout page with seeded cart passes WCAG 2.1 A/AA without critical violations', async ({
    authenticatedPage,
    seedCart,
    cartPage,
  }, testInfo) => {
    await seedCart({ quantity: 1 });
    await cartPage.goto();
    await expect(cartPage.lineItems.first()).toBeVisible();

    const axeResults = await new AxeBuilder({ page: authenticatedPage })
      .withTags(WCAG_TAGS)
      .analyze();

    await testInfo.attach('axe-checkout-violations', {
      body: JSON.stringify(axeResults.violations, null, 2),
      contentType: 'application/json',
    });

    const criticalViolations = axeResults.violations.filter((v) => v.impact === 'critical');
    expect(
      criticalViolations,
      `Found ${criticalViolations.length} critical WCAG violations on Checkout`,
    ).toEqual([]);
  });
});
