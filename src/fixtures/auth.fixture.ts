import { type BrowserContext, type Page, expect } from '@playwright/test';
import { apiTest } from '@fixtures/api.fixture';
import { type RegisterUserRequest } from '@schemas/user.schema';
import { env } from '@utils/env';
import { TestDataFactory } from '@utils/test-data.factory';

export interface AuthenticatedUser {
  id: string;
  token: string;
  credentials: RegisterUserRequest;
}

export interface AuthFixtures {
  authenticatedUser: AuthenticatedUser;
  authenticatedContext: BrowserContext;
  authenticatedPage: Page;
}

export const authTest = apiTest.extend<AuthFixtures>({
  authenticatedUser: async ({ api }, use, testInfo) => {
    // Deterministic per-worker/retry seed + unique tag to avoid email collisions
    const seed = 10_000 + testInfo.workerIndex * 100 + testInfo.retry;
    const uniqueTag = `w${testInfo.workerIndex}-${Date.now()}`;
    const credentials = TestDataFactory.createUser({ seed, uniqueTag });

    const registerRes = await api.users.register(credentials);
    expect(registerRes.status, `Register failed for ${credentials.email}`).toBe(201);

    const loginRes = await api.users.login({
      email: credentials.email,
      password: credentials.password,
    });
    expect(loginRes.status, `Login failed for ${credentials.email}`).toBe(200);

    await use({
      id: registerRes.data.id,
      token: loginRes.data.access_token,
      credentials,
    });
  },

  authenticatedContext: async ({ browser, authenticatedUser }, use) => {
    const origin = new URL(env.BASE_URL).origin;

    const context = await browser.newContext({
      baseURL: env.BASE_URL,
      storageState: {
        cookies: [],
        origins: [
          {
            origin,
            localStorage: [
              {
                name: 'auth-token',
                value: authenticatedUser.token,
              },
            ],
          },
        ],
      },
    });

    await use(context);
    await context.close();
  },

  authenticatedPage: async ({ authenticatedContext }, use) => {
    const page = await authenticatedContext.newPage();
    await use(page);
    await page.close();
  },
});
