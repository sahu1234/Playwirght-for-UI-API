import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from '@pages/base.page';
import { type BillingAddress, type CheckoutPayload } from '@utils/test-data.factory';

export class CheckoutPage extends BasePage {
  // Step 2: Sign in
  readonly signedInMessage: Locator;
  readonly proceedFromSignInButton: Locator;

  // Step 3: Billing address
  readonly houseNumberInput: Locator;
  readonly streetInput: Locator;
  readonly cityInput: Locator;
  readonly stateInput: Locator;
  readonly countrySelect: Locator;
  readonly postalCodeInput: Locator;
  readonly proceedFromAddressButton: Locator;

  // Step 4: Payment & confirmation
  readonly paymentMethodSelect: Locator;
  readonly creditCardNumberInput: Locator;
  readonly expirationDateInput: Locator;
  readonly cvvInput: Locator;
  readonly cardHolderNameInput: Locator;
  readonly confirmButton: Locator;
  readonly paymentSuccessMessage: Locator;
  readonly orderConfirmation: Locator;

  constructor(page: Page) {
    super(page);
    this.signedInMessage = page.locator('app-login p');
    this.proceedFromSignInButton = page.getByTestId('proceed-2');

    this.houseNumberInput = page.getByLabel(/house number/i);
    this.streetInput = page.getByTestId('street');
    this.cityInput = page.getByTestId('city');
    this.stateInput = page.getByTestId('state');
    this.countrySelect = page.getByTestId('country');
    this.postalCodeInput = page.getByTestId('postal_code');
    this.proceedFromAddressButton = page.getByTestId('proceed-3');

    this.paymentMethodSelect = page.getByTestId('payment-method');
    this.creditCardNumberInput = page.getByTestId('credit_card_number');
    this.expirationDateInput = page.getByTestId('expiration_date');
    this.cvvInput = page.getByTestId('cvv');
    this.cardHolderNameInput = page.getByTestId('card_holder_name');
    this.confirmButton = page.getByTestId('finish');
    this.paymentSuccessMessage = page.getByTestId('payment-success-message');
    this.orderConfirmation = page.locator('#order-confirmation');
  }

  async proceedPastSignIn(): Promise<void> {
    await this.proceedFromSignInButton.waitFor({ state: 'visible' });
    await this.proceedFromSignInButton.click();
  }

  async fillBillingAddress(address: BillingAddress): Promise<void> {
    await this.countrySelect.waitFor({ state: 'visible' });
    await this.countrySelect.selectOption(address.country);
    await this.postalCodeInput.fill(address.postal_code);
    if (await this.houseNumberInput.isVisible()) {
      await this.houseNumberInput.fill(address.house_number);
    }
    await this.streetInput.fill(address.street);
    await this.cityInput.fill(address.city);
    await this.stateInput.fill(address.state);
    await this.proceedFromAddressButton.click();
  }

  async completePayment(payload: CheckoutPayload): Promise<void> {
    await this.paymentMethodSelect.waitFor({ state: 'visible' });
    await this.paymentMethodSelect.selectOption(payload.payment_method);

    if (
      payload.payment_method === 'credit-card' &&
      'credit_card_number' in payload.payment_details
    ) {
      await this.creditCardNumberInput.fill(payload.payment_details.credit_card_number);
      await this.expirationDateInput.fill(payload.payment_details.expiration_date);
      await this.cvvInput.fill(payload.payment_details.cvv);
      await this.cardHolderNameInput.fill(payload.payment_details.card_holder_name);
    }

    // First confirm validates payment; second confirm creates the invoice in Toolshop v5.0
    await this.confirmButton.click();
    await this.paymentSuccessMessage.waitFor({ state: 'visible' });

    await expect(async () => {
      if (await this.confirmButton.isVisible()) {
        await this.confirmButton.click();
      }
      await expect(this.orderConfirmation).toBeVisible({ timeout: 5_000 });
    }).toPass({ timeout: 30_000, intervals: [1_000, 2_000, 3_000] });
  }
}
