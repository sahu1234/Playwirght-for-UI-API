# Playwright Sharding Guide

**Playwright sharding** splits a large test suite into smaller, independent slices so they can run simultaneously across multiple machines or CI jobs. While worker processes parallelize tests on a single machine, sharding scales execution horizontally across separate runners using the `--shard=x/y` CLI flag.

## How the Sharding Process Works

* **Deterministic test splitting.** Playwright sorts your test suite deterministically and assigns each slice to a specific shard index (`x`) out of the total shards (`y`). Every test lands in exactly one shard with zero duplication.
* **File-level vs. test-level balancing.** By default, Playwright distributes tests across shards by file. Setting `fullyParallel: true` in your configuration balances individual tests across shards instead, which helps prevent bottlenecks when a few files are much larger than others.
* **Combining shards with workers.** Each shard operates as a standalone Playwright run on its own machine and uses its own local worker processes. For example, running 4 shards with 4 workers each gives you 16 concurrent browser sessions.
* **Strict test isolation.** Because shards run on separate machines with no shared memory, tests must not depend on shared mutable state, sequential file ordering, or colliding database records.

## Step-by-Step Implementation

### 1. Run Shards Across Machines

Execute the test command on each CI runner with its assigned index:

```bash
# Runner 1
npx playwright test --shard=1/3

# Runner 2
npx playwright test --shard=2/3

# Runner 3
npx playwright test --shard=3/3
```

### 2. Generate Blob Reports

Standard HTML reports only capture results from a single shard. Configure the `blob` reporter in `playwright.config.ts` (or via CLI `--reporter=blob`) so each shard outputs a portable report archive containing traces, screenshots, and results:

```typescript
import { defineConfig } from '@playwright/test';

export default defineConfig({
  fullyParallel: true,
  reporter: process.env.CI ? 'blob' : 'html',
});
```

### 3. Merge Reports into a Final Output

After all shard jobs finish, gather all blob report files into a single folder and run the merge command:

```bash
npx playwright merge-reports --reporter html ./all-blob-reports
```

## Shards vs. Workers

| Feature | Workers (`--workers`) | Shards (`--shard=x/y`) |
| :--- | :--- | :--- |
| **Scaling Type** | Vertical (single machine) | Horizontal (multiple machines or CI jobs) |
| **Resource Usage** | Shares CPU and memory of one runner | Dedicated CPU and memory per shard |
| **Reporting** | Outputs one unified report automatically | Requires `blob` reporter and `merge-reports` step |
| **Best Used When** | Optimizing a single runner's hardware cores | Suite execution exceeds a single machine's capacity |
