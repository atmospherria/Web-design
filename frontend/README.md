# Portfolio frontend

Standalone Angular application; no fixture data or direct database access. Requires Node.js supported by Angular 19.2 (for example 20.11.1 or newer within Node 20) and npm.

```sh
cd frontend
npm install
npm start
npm run build
npm test
```

The test command requires Chrome/Chromium available as ChromeHeadless (set CHROME_BIN if necessary). No lockfile is included; resolve and review dependencies and commit a lockfile after installation. The application requests `/api/v1/portfolio`, `/api/v1/projects`, and `/api/v1/projects/:slug` from the same origin. Serve/proxy these API paths to the backend and configure the host to return the application index for direct `/projects/:slug` and other client-side routes. No server or deployment configuration is included here.

External links are restricted to absolute HTTP(S); contact email is rendered only if syntactically usable. API content is displayed with Angular interpolation, never as HTML. API responses must conform to the agreed contract. Portfolio and project-list requests have independent loading, empty and retry states; a missing project is reported separately.
