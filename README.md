# Playwright + TypeScript UI, API & Accessibility Automation Framework

`Playwright` · `TypeScript (Strict)` · `Zod` · `@axe-core/playwright` · `@faker-js/faker` · `GitHub Actions (Sharded CI)` · `Docker Compose`

A senior-level, production-grade **Playwright + TypeScript** test automation framework targeting [Practice Software Testing (Toolshop v5.0)](https://practicesoftwaretesting.com/) and its companion [Toolshop REST API](https://api.practicesoftwaretesting.com/api/documentation).

Designed to demonstrate modern QA engineering practices: **API-first state seeding**, **runtime Zod contract validation**, **deterministic Faker test data**, **modular Page Objects & Components**, **network fault injection**, **WCAG 2.1 A/AA accessibility audits**, **masked visual regression**, and **sharded GitHub Actions CI with merged HTML reporting**.

## Key Engineering Highlights

- **Strict TypeScript + Path Aliases**: Enforces `strict`, `noUncheckedIndexedAccess`, and clean imports via `@pages/*`, `@api/*`, `@fixtures/*`, `@schemas/*`, and `@utils/*`.
- **Typed API Client & Runtime Contracts**: Wraps Playwright's `APIRequestContext` with domain services (`UsersService`, `ProductsService`, `CartsService`) and validates every positive response against [Zod](https://zod.dev/) schemas.
- **Zero-UI-Login Test Isolation**: Custom Playwright fixtures register a fresh user via API, obtain a JWT, inject `auth-token` into `localStorage` via `storageState`, and optionally seed a cart via `POST /carts` + `sessionStorage`.
- **Resilient Page Objects & Components**: Uses `testIdAttribute: 'data-test'` and ARIA role locators across `NavbarComponent`, `CatalogPage`, `ProductDetailPage`, `CartPage`, and `CheckoutPage`.
- **Non-Functional Quality Gates**: Includes `page.route()` 500-error and latency simulations, `@axe-core/playwright` WCAG 2.1 A/AA audits, and masked screenshot comparisons.
- **CI/CD & Self-Hosted Docker Support**: Runs 2 parallel GitHub Actions shards (`--shard=1/2`, `--shard=2/2`), merges `blob-report` artifacts into a single HTML report, uploads traces/videos on failure, and includes `docker-compose.yml` for a self-hosted [testsmith-io/practice-software-testing](https://github.com/testsmith-io/practice-software-testing) stack.

## Framework Architecture

```mermaid
flowchart TB
    subgraph Suites["Test Suites (tests/)"]
        API["tests/api/<br/>CRUD, Contracts, 401/422"]
        E2E["tests/ui/<br/>Hybrid E2E Journeys"]
        A11Y["tests/resilience-and-a11y/<br/>500/Latency, Axe WCAG, Visual"]
        SETUP["tests/setup/<br/>API Auth Setup"]
    end

    subgraph Fixtures["Custom Fixture Layer (src/fixtures/)"]
        F_API["api.fixture.ts<br/>APIRequestContext (API_URL)"]
        F_AUTH["auth.fixture.ts<br/>Fresh User + JWT storageState"]
        F_PAGES["pages.fixture.ts<br/>Page Objects + seedCart()"]
        F_API --> F_AUTH --> F_PAGES
    end

    subgraph Core["Domain & Utility Layers (src/)"]
        PAGES["src/pages/<br/>BasePage, NavbarComponent,<br/>Catalog, Product, Cart, Checkout"]
        CLIENT["src/api/<br/>BaseApiClient + Users,<br/>Products, Carts Services"]
        SCHEMAS["src/schemas/<br/>Zod Runtime Schemas<br/>+ Inferred TS Types"]
        UTILS["src/utils/<br/>Zod Env Config &<br/>Seeded Faker Data Factory"]
    end

    subgraph SUT["System Under Test"]
        UI_APP["Toolshop Angular UI<br/>https://practicesoftwaretesting.com"]
        API_APP["Toolshop REST API v5.0<br/>https://api.practicesoftwaretesting.com"]
    end

    API --> CLIENT
    E2E --> F_PAGES
    A11Y --> F_PAGES
    SETUP --> CLIENT

    F_PAGES --> PAGES
    F_AUTH --> CLIENT
    F_AUTH --> UTILS
    CLIENT --> SCHEMAS

    PAGES --> UI_APP
    CLIENT --> API_APP
```

## CI Sharding & Report Merging Pipeline

```mermaid
flowchart LR
    TRIGGER["Push / Pull Request<br/>(main, master)"] --> S1["Shard 1/2<br/>Typecheck, Lint, Format<br/>+ Playwright Tests"]
    TRIGGER --> S2["Shard 2/2<br/>Playwright Tests"]
    S1 --> B1["blob-report-1"]
    S2 --> B2["blob-report-2"]
    S1 -.->|on failure| T1["Traces, Videos,<br/>Screenshots"]
    S2 -.->|on failure| T2["Traces, Videos,<br/>Screenshots"]
    B1 --> MERGE["merge-reports Job<br/>npx playwright merge-reports"]
    B2 --> MERGE
    MERGE --> HTML["Unified Playwright<br/>HTML Report Artifact"]
```

## Test Pyramid Breakdown

| Layer                         | Project         | Spec Location                                               | What It Verifies                                                                                                                    | Command                                                     |
| :---------------------------- | :-------------- | :---------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------- |
| **API & Contract**            | `api`           | `tests/api/toolshop.api.spec.ts`                            | User register/login/me lifecycle, Zod schema contracts on `/products`, full `/carts` CRUD, and negative `401` / `422` handling      | `npm run test:api`                                          |
| **Hybrid E2E UI**             | `chromium`      | `tests/ui/toolshop.e2e.spec.ts`, `tests/ui/account.spec.ts` | Catalog search & price sorting, product detail quantity & cart badge, API-seeded cart recalculation, full Cash on Delivery checkout | `npm run test:ui`                                           |
| **Resilience, A11y & Visual** | `accessibility` | `tests/resilience-and-a11y/*.spec.ts`                       | `page.route()` 500 error & latency handling, WCAG 2.1 A/AA audits via `@axe-core/playwright`, masked visual screenshot diffs        | `npm run test:a11y`                                         |
| **Static Quality Gates**      | —               | Whole repo                                                  | Strict `tsc --noEmit`, ESLint v9 (`typescript-eslint` + `eslint-plugin-playwright`), Prettier formatting                            | `npm run typecheck && npm run lint && npm run format:check` |

## Project Structure

```text
.
├── .github/workflows/
│   └── playwright.yml                # 2-shard CI, blob merge, failure artifacts
├── docs/
│   └── ADR.md                        # Architecture Decision Records
├── src/
│   ├── api/                          # Typed APIRequestContext wrapper & domain services
│   │   ├── api.client.ts
│   │   ├── base.api.ts
│   │   ├── carts.service.ts
│   │   ├── products.service.ts
│   │   └── users.service.ts
│   ├── fixtures/                     # Composed Playwright fixtures (API, Auth, Pages, seedCart)
│   │   ├── api.fixture.ts
│   │   ├── auth.fixture.ts
│   │   ├── index.ts
│   │   └── pages.fixture.ts
│   ├── pages/                        # Page Objects & reusable UI components
│   │   ├── components/navbar.component.ts
│   │   ├── base.page.ts
│   │   ├── cart.page.ts
│   │   ├── catalog.page.ts
│   │   ├── checkout.page.ts
│   │   ├── index.ts
│   │   └── product-detail.page.ts
│   ├── schemas/                      # Zod schemas & inferred TypeScript types
│   │   ├── cart.schema.ts
│   │   ├── index.ts
│   │   ├── product.schema.ts
│   │   └── user.schema.ts
│   └── utils/                        # Typed env loader & seeded Faker data factory
│       ├── env.ts
│       └── test-data.factory.ts
├── tests/
│   ├── api/toolshop.api.spec.ts
│   ├── resilience-and-a11y/
│   │   ├── accessibility.spec.ts
│   │   ├── network-resilience.spec.ts
│   │   └── visual-regression.spec.ts
│   ├── setup/auth.setup.ts
│   └── ui/
│       ├── account.spec.ts
│       └── toolshop.e2e.spec.ts
├── .env.example
├── docker-compose.yml                # Self-hosted Toolshop Sprint 5 + Playwright runner
├── eslint.config.mjs
├── package.json
├── playwright.config.ts
└── tsconfig.json
```

## Quick Start

### Prerequisites

- **Node.js 20+** (tested on Node 22 / 24) and **npm**
- **Docker** (optional, only for running against a self-hosted Toolshop instance)

### 1. Install Dependencies & Browser

```bash
npm ci
cp .env.example .env
npx playwright install --with-deps chromium
```

### 2. Run Test Suites

```bash
# Run all projects (setup, chromium, api, accessibility)
npm test

# Run individual layers
npm run test:api
npm run test:ui
npm run test:a11y

# Generate visual regression baselines on first run
npx playwright test --project=accessibility --update-snapshots

# Open interactive HTML report
npm run test:report
```

### 3. Run Static Quality Checks

```bash
npm run typecheck
npm run lint
npm run format:check
```

### 4. Run Against Self-Hosted Toolshop (Docker Compose)

```bash
# Start local Toolshop Sprint 5 stack (UI: http://localhost:4200 | API: http://localhost:8091)
docker compose up -d mariadb laravel-api web ui

# Option A: Run Playwright inside Docker
docker compose --profile test run --rm playwright-tests

# Option B: Run from your host machine against the local stack
BASE_URL=http://localhost:4200 API_URL=http://localhost:8091 npm test
```

## Architecture Decision Records

See [docs/ADR.md](docs/ADR.md) for the rationale and trade-offs behind our core engineering decisions:

- **ADR-001**: Selecting Playwright + TypeScript over Cypress
- **ADR-002**: Hybrid API State Seeding & Per-Test User Isolation
- **ADR-003**: Resilient Locator & Page Component Strategy
- **ADR-004**: CI Parallel Sharding, Blob Report Merging & Failure Diagnostics
