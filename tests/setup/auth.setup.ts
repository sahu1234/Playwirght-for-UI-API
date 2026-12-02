import fs from 'node:fs/promises';
import path from 'node:path';
import { test as setup, expect, request as playwrightRequest } from '@playwright/test';
import { ApiClient } from '@api/api.client';
import { env } from '@utils/env';
import { TestDataFactory } from '@utils/test-data.factory';
import { STORAGE_STATE_PATH } from '../../playwright.config';

setup('authenticate default user via API and persist storageState', async () => {
  const apiContext = await playwrightRequest.newContext({
    baseURL: env.API_URL,
    extraHTTPHeaders: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  });

  try {
    const api = new ApiClient(apiContext);
    const user = TestDataFactory.createUser({ uniqueTag: `setup-${Date.now()}` });

    const registerRes = await api.users.register(user);
    expect(registerRes.status).toBe(201);

    const loginRes = await api.users.login({
      email: user.email,
      password: user.password,
    });
    expect(loginRes.status).toBe(200);

    const origin = new URL(env.BASE_URL).origin;
    const storageState = {
      cookies: [],
      origins: [
        {
          origin,
          localStorage: [{ name: 'auth-token', value: loginRes.data.access_token }],
        },
      ],
    };

    await fs.mkdir(path.dirname(STORAGE_STATE_PATH), { recursive: true });
    await fs.writeFile(STORAGE_STATE_PATH, JSON.stringify(storageState, null, 2), 'utf-8');
  } finally {
    await apiContext.dispose();
  }
});
