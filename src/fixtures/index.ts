import { expect } from '@playwright/test';
import { pagesTest } from '@fixtures/pages.fixture';

export const test = pagesTest;
export { expect };
export type { AuthenticatedUser } from '@fixtures/auth.fixture';
export type { SeededCartResult } from '@fixtures/pages.fixture';
