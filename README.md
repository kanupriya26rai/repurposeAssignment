# The Great Banana Mystery 🍌

A CLI tool to reconcile food deliveries, usage logs, and current inventory for Willowbrook Zoo.

## How to Run

1.  **Install Dependencies**
    ```bash
    npm install
    ```

2.  **Build**
    ```bash
    npm run build
    ```

3.  **Run with Default Files**
    ```bash
    npm start
    ```
    This expects `delivery.txt`, `usage.csv`, and `inventory.json` in the current directory.

4.  **Run with Custom Files**
    You can specify file paths as arguments:
    ```bash
    npm start -- [delivery-file] [usage-file] [inventory-file]
    ```
    Example:
    ```bash
    npm start -- data/week1/delivery.txt data/week1/usage.csv data/week1/inventory.json
    ```

5.  **Run Tests**
    ```bash
    npm test
    ```

## Design Decisions

-   **Separation of Concerns**:
    -   `src/parsers.ts`: Handles parsing logic for different file formats.
    -   `src/reconciler.ts`: Contains the core business logic for reconciliation.
    -   `src/types.ts`: Defines shared interfaces.
    -   `src/index.ts`: Orchestrates file I/O and execution.
-   **Robustness**:
    -   **File Checks**: Verifies file existence before reading.
    -   **Error Handling**: Catches errors at each step (reading, parsing) and prints user-friendly messages.
    -   **Resilience**:
        -   `parseDelivery`: Handles quoted values, empty values (as `null`), and extra `=` signs.
        -   `parseUsage`: Automatically detects and skips headers.
        -   `parseInventory`: Throws errors on invalid JSON for early detection.
-   **Extensibility**:
    -   New parsers can be added easily.
    -   `reconcile` function is pure and testable.
-   **Testing**:
    -   Jest is used for testing.
    -   **Unit Tests**: Located in `test/parsers.test.ts` and `test/reconciler.test.ts`.
    -   **Integration Tests**: Located in `test/integration.test.ts`, using fixtures in `test/fixtures/`.

## Approach

-   **Tech Stack**: TypeScript, Node.js, Jest.
-   **Process**:
    1.  Defined types to model the domain.
    2.  Implemented parsers for each file format.
    3.  Implemented reconciliation logic with edge case handling (missing data).
    4.  Added unit tests with Jest.
    5.  Restructured tests into a dedicated `test` directory with integration tests and fixtures.
    6.  Refactored `index.ts` to support CLI arguments and improve error handling.
    7.  Refined parsers for strictness and robustness.
    8.  Verified against sample data and edge cases.
-   **Tools**
    1. Node.js + npm — runtime and package manager (runs scripts: build, start, test)
    2. TypeScript (devDependency: typescript ^5.9.3) — language + compiler (tsc)
    3. Jest (devDependency: jest ^30.2.0) — test runner
    4. ts-jest (devDependency: ^29.4.5) — runs TypeScript in Jest
    5. @types/node / @types/jest — TypeScript type definitions
    6.  Tools used during development: Claude (AI assistant) and the Anti Gravity IDE.

## Feedback

Fun assignment! The "missing data" edge case for `lettuce` was a nice touch that required careful handling of `null` vs `undefined` vs `0`.

## Sample Output

```
Zoo Food Audit Report
=====================

banana: DISCREPANCY -7 (expected: 25, actual: 18)
fish: OK
hay: OK
meat: OK
lettuce: UNKNOWN (missing data)
carrots: OK

Summary: 1 discrepancy found
```
