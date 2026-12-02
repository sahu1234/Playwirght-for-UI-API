import { test as base, request as playwrightRequest } from '@playwright/test';
import { ApiClient } from '@api/api.client';
import { env } from '@utils/env';

export interface ApiFixtures {
  api: ApiClient;
}

export const apiTest = base.extend<ApiFixtures>({
  // eslint-disable-next-line no-empty-pattern
  api: async ({}, use) => {
    const apiContext = await playwrightRequest.newContext({
      baseURL: env.API_URL,
      extraHTTPHeaders: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    });

    const client = new ApiClient(apiContext);
    await use(client);
    await apiContext.dispose();
  },
});
