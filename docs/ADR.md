# Architecture Decision Records (ADR)

This document captures the key technical decisions made in this Playwright + TypeScript automation framework, along with the context, alternatives considered, and engineering trade-offs.

---

## ADR-001: Playwright + TypeScript over Cypress

**Status:** Accepted

### Context

The framework needs to validate a full-stack e-commerce application ([Practice Software Testing](https://practicesoftwaretesting.com/)) across UI journeys, REST API contracts, network fault conditions, WCAG accessibility, and visual regression — all within a single codebase and CI pipeline.

### Decision

Adopt **Playwright Test** with **strict TypeScript** instead of Cypress.

### Rationale

- **First-class API testing**: Playwright ships with `APIRequestContext`, enabling typed API services (`src/api/`) and hybrid UI+API tests without bolting on separate HTTP libraries.
- **True browser context isolation**: Each test receives an isolated `BrowserContext` with independent `localStorage`, `sessionStorage`, and cookies — making parallel execution and multi-user scenarios safe out of the box.
- **Native CI sharding & report merging**: Built-in `--shard=x/y`, `blob` reporting, and `npx playwright merge-reports` eliminate the need for paid orchestration dashboards to run parallel CI shards.
- **Debugging ergonomics**: Trace Viewer captures DOM snapshots, console logs, and both browser and API network traffic on retry/failure.
- **Strict TypeScript alignment**: Native TypeScript execution pairs cleanly with Zod schema inference (`z.infer`) and path aliases (`@pages/*`, `@api/*`, `@fixtures/*`, `@schemas/*`, `@utils/*`).

### Trade-offs

- Slightly steeper initial fixture composition learning curve (`test.extend()`) compared to Cypress custom commands, mitigated by clearly layered fixtures in `src/fixtures/`.

---

## ADR-002: Hybrid API State Seeding & Per-Test User Isolation

**Status:** Accepted

### Context

Logging in through the UI and clicking through product listings before every cart or checkout test is slow, brittle, and causes cross-test state pollution when tests share a single static account on a public demo database.

### Decision

Use **API-first state seeding** combined with **deterministic Faker payloads**:

1. `TestDataFactory` (`src/utils/test-data.factory.ts`) generates reproducible user and checkout payloads using a seeded `@faker-js/faker` instance, appending a worker/timestamp tag to emails to prevent `422` duplicate-email collisions.
2. `auth.fixture.ts` registers a fresh user via `POST /users/register`, logs in via `POST /users/login`, and injects the JWT into `localStorage` (`auth-token`) via `browser.newContext({ storageState })`.
3. `pages.fixture.ts` provides a `seedCart()` helper that calls `POST /carts` + `POST /carts/{id}` and injects `cart_id` into `sessionStorage` via `addInitScript`.

### Rationale

- **Speed**: Eliminates 5–10 seconds of repetitive UI login and catalog navigation per test.
- **Isolation**: Parallel workers never invalidate each other's JWT sessions (e.g., during logout tests) or mutate each other's shopping carts.
- **Why `storageState` over `addInitScript` for `auth-token`?** `storageState` populates `localStorage` once at context creation; if a test logs out and reloads, `auth-token` stays cleared instead of being re-injected on navigation.

### Trade-offs

- Assumes the API contract for registration, login, and carts stays healthy; mitigated by dedicated API contract tests in `tests/api/toolshop.api.spec.ts` using Zod schemas.

---

## ADR-003: Resilient Locator & Page Component Strategy

**Status:** Accepted

### Context

UI tests frequently fail due to cosmetic CSS refactors, DOM wrapper changes, or translated button copy when selectors rely on brittle class chains or XPath expressions.

### Decision

Standardize on **semantic role locators** and **`data-test` attributes** organized into modular Page Objects and shared Components:

- Set `testIdAttribute: 'data-test'` in `playwright.config.ts` so `page.getByTestId(...)` targets Toolshop's native `data-test` hooks cleanly.
- Compose shared UI chrome (`NavbarComponent`) inside `BasePage` instead of duplicating header locators across every page class.
- Use ARIA role locators (`getByRole('navigation')`, `getByRole('checkbox', { name })`, `getByRole('alert')`) where semantic roles are stronger than test IDs.
- Synchronize dynamic actions (sorting, filtering, cart quantity updates) against real network responses (`page.waitForResponse`) and web-first assertions (`expect(locator).toBeVisible()`) rather than fixed sleeps (`waitForTimeout` is banned by ESLint).

### Trade-offs

- Requires maintaining `src/pages/` classes when application routes or `data-test` hooks change, but centralizes every selector change to a single file.

---

## ADR-004: CI Parallel Sharding, Blob Report Merging & Failure Diagnostics

**Status:** Accepted

### Context

Running API, E2E UI, network resilience, accessibility, and visual regression suites sequentially on a single CI runner slows down pull request feedback loops, while splitting jobs naively fragments HTML test reports.

### Decision

Implement a **2-shard GitHub Actions matrix** (`.github/workflows/playwright.yml`) backed by Playwright's **blob reporter** and conditional failure artifact uploads:

- **Parallel execution**: `matrix: shardIndex: [1, 2], shardTotal: [2]` runs `--shard=1/2` and `--shard=2/2` concurrently on `ubuntu-latest` with `fail-fast: false`.
- **Single-pass static gates**: `typecheck`, `lint`, and `format:check` execute once on shard 1 to avoid redundant CI compute.
- **Unified reporting**: `playwright.config.ts` switches to `[['blob'], ['list']]` when `CI=true`; the downstream `merge-reports` job downloads all `blob-report-*` artifacts and merges them via `npx playwright merge-reports --reporter html ./all-blob-reports`.
- **Failure diagnostics**: `test-results/` (traces, screenshots, videos) are uploaded only when a shard fails (`if: failure()`), keeping artifact storage lean on green builds.
- **Self-hosted option**: `docker-compose.yml` provides a containerized [testsmith-io/practice-software-testing](https://github.com/testsmith-io/practice-software-testing) Sprint 5 stack so the suite can run hermetically without depending on the public internet or shared demo state.

### Trade-offs

- Adding a `merge-reports` job adds ~30–45 seconds of overhead for artifact download and merging, which is offset as the test suite grows and shard count scales horizontally (e.g., to 4 or 8 shards).
