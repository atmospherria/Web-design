# Portfolio test plan

## Scope and status

The agreed contract is Angular routes `/` and `/projects/:slug` and read-only `/api/v1/portfolio`, `/api/v1/projects`, and `/api/v1/projects/{slug}` endpoints. Verify rendering, navigation, missing/unpublished/invalid details, 503 handling, null values, fictional-demo labelling, safe text, keyboard focus and reduced motion. No SQL connections or execution, database deployment, destructive operations or deployment are authorized. Use synthetic fixtures only.

At initial discovery no runnable frontend or API endpoint implementation was available to QA. Playwright tests are **not executed** and are client-integration tests using stubbed HTTP, not backend integration tests. A stubbed 404/503 is not proof that the API itself emits those statuses or excludes unpublished data.

Subsequently, `backend/Program.cs`, `backend/PortfolioReader.cs`, `tests/backend/ApiTests.cs`, and `tests/backend/Portfolio.Tests.csproj` appeared on the branch. `ApiTests.cs` uses WebApplicationFactory with EF Core InMemory and contains portfolio, publication filtering/detail, sanitized error, URL and slug tests. None has been run or reviewed for SQL-provider behavior.

## Execution prerequisites

- Node.js compatible with Playwright 1.51.1 and npm; browser and operating-system prerequisites for the selected engine.
- A locally running frontend configured for client-side HTTP requests to `/api/v1/...` with history fallback for direct routes. Use the frontend project's documented start command once available. Do not run a backend, attach a SQL connection or configure a real database for these tests.
- The suite blocks service workers, fulfills browser requests under `/api` irrespective of host, and blocks browser requests to non-frontend origins. It cannot intercept server-side requests (including SSR), WebSockets, or frontend-server proxy requests not initiated by the page. Use a client-rendered frontend and isolated test configuration without server-side API calls or database access. Interception is not a substitute for network isolation.
- Project links are expected to be anchors to `/projects/:slug`; error copy must contain a recognizable English error phrase. Align selectors with the agreed UI once implemented, without weakening behavioral assertions.

From the repository root, with the frontend already running at `http://127.0.0.1:4200`:

```sh
cd tests/e2e
npm install
npx playwright install chromium
npm run test:chromium
```

For all configured browsers: `npx playwright install chromium firefox webkit` then `npm test`. Install platform browser dependencies per Playwright documentation if needed. To use another local frontend origin, set `E2E_BASE_URL`, for example `E2E_BASE_URL=http://127.0.0.1:4300 npm run test:chromium`. The configuration rejects non-local origins. No frontend is started automatically. Failure traces may contain rendered synthetic data; never upload secrets or production data.

## Risk-based coverage

| Priority | Contract/risk | Expected outcome | Level / status |
| --- | --- | --- | --- |
| P0 | Profile and projects | Supplied synthetic display name, headline and project render; list navigates to detail; demo is labelled `Fictional demo` in both views | Playwright stubbed client integration / not run |
| P0 | Missing or unpublished detail | Simulated 404 for missing, unpublished and invalid slugs produces a visible error and no demo content | Stubbed client / not run; API filtering unverified |
| P0 | Service failure | Simulated portfolio and detail 503 show a visible error and do not show missing fixture content | Stubbed client / not run; list 503 still needs coverage |
| P0 | Safe text | HTML-looking description appears literally, without injected image or script side effect | Stubbed client / not run; URL safety separately needed |
| P1 | Unknown personal data | Empty arrays and null email produce no made-up email or external link | Stubbed client / not run; manual review of all content required |
| P1 | Nullable project fields | Null live/source URLs produce no external link | Stubbed client / not run; null description case still needed |
| P1 | Keyboard | Project link is tabbable, visibly outlined or shadowed, and Enter navigates | Stubbed client / not run; actual indicator contrast requires manual review |
| P1 | Reduced motion | No substantial animations running immediately after load with reduced motion | Stubbed client / not run; interaction-triggered motion needs manual review |
| P1 | API contract | JSON fields and types, list/detail parity, unpublished/missing/invalid 404 and dependency 503 | Existing backend integration tests / not run; coverage and provider-specific behavior incomplete |
| P1 | Data safety | Publication rules, malformed slugs, response data leakage | Backend integration/security review / not implemented |
| P2 | Compatibility | Chromium, Firefox, WebKit, narrow/wide viewport, direct refresh and navigation history | Browser / configured engines not run; responsive and history cases pending |
| P2 | Accessibility | Screen-reader names, headings, contrast, focus visibility, reduced-motion interactions | Manual and accessibility tooling / not run |

## Additional test design

1. Expand and run the existing API HTTP pipeline tests with the in-memory provider, and review remaining gaps: published demo, published non-demo, unpublished project, missing slug, invalid slug, and repository exceptions. Check status and JSON property types including nulls and arrays, no unpublished fields in list or detail, and no internal errors leaked on 503. Do not claim SQL behavior is verified by an in-memory substitute.
2. Add client cases for non-demo without the fictional label, null description, supplied contact and safe URLs, empty lists, projects-list 503, recovery/retry if supported, unsafe URL schemes, malformed data and profile safe-text rendering. Agree empty/error copy with the frontend team.
3. Perform manual keyboard focus contrast/visibility and reduced-motion checks across interactive elements; an outline or box shadow alone does not prove visibility. Check motion after interaction as well as load. Inspect responsive layout and accessible names at mobile and desktop sizes.
4. Real database constraints, transactions and provider-specific querying remain out of scope unless separately authorized in an isolated environment. No load, endurance or penetration measurements have been made.

## Completion gates and evidence

- Required browser tests pass on agreed browsers; record commit, environment, command, counts, failures and traces.
- Actual API integration tests demonstrate contract and publication behavior using controlled dependencies without SQL; review safe output and 404/503 behavior.
- Complete agreed manual accessibility and content checks; critical defects are fixed, and high defects fixed or explicitly accepted by an authorized owner.
- Document remaining risks and excluded scenarios. A stubbed-browser pass alone is not release readiness.
