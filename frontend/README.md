# Portfolio frontend

Standalone Angular 22 application. No mock data or fallback biography/contact is supplied. The UI requests `/api/v1/portfolio`, `/api/v1/projects` and `/api/v1/projects/{slug}` on the same origin. Only HTTPS external URLs without credentials are rendered; email is shown only when supplied and valid. Project text is interpolated as text, not HTML. Demo labels derive from `isDemo`.

## Local development

Use a Node.js version supported by Angular 22 (check the Angular version compatibility table; Node 24 LTS is recommended), npm and network access to the npm registry. From `frontend/`:

```sh
npm install
npm run build
npm test
npm start
```

The dev server listens on port 4200 by default. `proxy.conf.json` forwards `/api/v1/**` to `http://localhost:5000`; change the target locally if the API is elsewhere. Do not commit credentials. The API must be running and independently configured with authorized data for live integration; this frontend does not provision or access a database directly. A deployed host must serve the Angular index for `/projects/:slug` deep links and proxy `/api/v1` to the API; deployment is outside this task.

For browser tests, with the frontend server running, see `tests/e2e` in the repository. Those tests intercept API requests and need no database. For example, after installing its dependencies and Playwright browsers, run `cd tests/e2e && npx playwright test`.

## Verification status

Implementation was authored via the GitHub API in an environment without a command execution tool. Dependency installation, build, unit tests, browser tests, responsive/keyboard and accessibility checks were **not executed**. Run the commands above in a supported environment before release. No lockfile is included because dependencies could not be installed here.
