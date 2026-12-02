import { Faker, en } from '@faker-js/faker';
import { type RegisterUserRequest } from '@schemas/user.schema';

export type PaymentMethod =
  'bank-transfer' | 'cash-on-delivery' | 'credit-card' | 'buy-now-pay-later' | 'gift-card';

export interface BillingAddress {
  house_number: string;
  street: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
}

export interface CreditCardDetails {
  credit_card_number: string;
  expiration_date: string; // MM/YYYY
  cvv: string;
  card_holder_name: string;
}

export interface CheckoutPayload {
  billing_address: BillingAddress;
  payment_method: PaymentMethod;
  payment_details: CreditCardDetails | Record<string, never>;
}

export interface FactoryOptions {
  seed?: number;
  /** Appended to generated emails to prevent duplicate-email 422s on shared public APIs. */
  uniqueTag?: string;
}

const DEFAULT_SEED = 20261202;

function createSeededFaker(seed: number): Faker {
  const instance = new Faker({ locale: [en] });
  instance.seed(seed);
  return instance;
}

export class TestDataFactory {
  static createUser(
    options: FactoryOptions = {},
    overrides: Partial<RegisterUserRequest> = {},
  ): RegisterUserRequest {
    const seed = options.seed ?? DEFAULT_SEED;
    const faker = createSeededFaker(seed);
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const suffix = options.uniqueTag ?? `${Date.now()}-${Math.floor(Math.random() * 10_000)}`;

    const user: RegisterUserRequest = {
      first_name: firstName,
      last_name: lastName,
      dob: faker.date.birthdate({ min: 21, max: 55, mode: 'age' }).toISOString().slice(0, 10),
      phone: faker.string.numeric(10),
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${suffix}@example.com`,
      // Meets Toolshop password rules: uppercase, lowercase, digit, symbol, >= 8 chars
      password: `Qa!${faker.string.alphanumeric({ length: 10, casing: 'mixed' })}9`,
      address: {
        street: faker.location.streetAddress(),
        city: faker.location.city(),
        state: faker.location.state({ abbreviated: true }),
        country: 'US',
        postal_code: faker.location.zipCode('#####'),
      },
      ...overrides,
    };

    return user;
  }

  static createCheckoutPayload(
    options: FactoryOptions & { paymentMethod?: PaymentMethod } = {},
    overrides: Partial<CheckoutPayload> = {},
  ): CheckoutPayload {
    const seed = options.seed ?? DEFAULT_SEED;
    const faker = createSeededFaker(seed);
    const paymentMethod = options.paymentMethod ?? 'cash-on-delivery';

    const futureYear = new Date().getFullYear() + 3;
    const expMonth = String(faker.number.int({ min: 1, max: 12 })).padStart(2, '0');

    const payload: CheckoutPayload = {
      billing_address: {
        house_number: faker.location.buildingNumber(),
        street: faker.location.streetAddress(),
        city: faker.location.city(),
        state: faker.location.state({ abbreviated: true }),
        country: 'US',
        postal_code: faker.location.zipCode('#####'),
      },
      payment_method: paymentMethod,
      payment_details:
        paymentMethod === 'credit-card'
          ? {
              credit_card_number: `${faker.string.numeric(4)}-${faker.string.numeric(4)}-${faker.string.numeric(4)}-${faker.string.numeric(4)}`,
              expiration_date: `${expMonth}/${futureYear}`,
              cvv: faker.string.numeric(3),
              card_holder_name: faker.person.fullName(),
            }
          : {},
      ...overrides,
    };

    return payload;
  }
}
