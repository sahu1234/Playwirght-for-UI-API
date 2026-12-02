import { test, expect } from '@fixtures/index';
import { TestDataFactory } from '@utils/test-data.factory';

test('opens My Account already authenticated via API JWT injection', async ({
  authenticatedPage,
  authenticatedUser,
}) => {
  await authenticatedPage.goto('/account');

  await expect(authenticatedPage.getByTestId('page-title')).toHaveText('My account');
  await expect(authenticatedPage.getByTestId('nav-menu')).toContainText(
    `${authenticatedUser.credentials.first_name} ${authenticatedUser.credentials.last_name}`,
  );
});

test('generates deterministic checkout payloads for the same seed', () => {
  const first = TestDataFactory.createCheckoutPayload({
    seed: 42,
    paymentMethod: 'credit-card',
  });
  const second = TestDataFactory.createCheckoutPayload({
    seed: 42,
    paymentMethod: 'credit-card',
  });

  expect(first).toEqual(second);
});
