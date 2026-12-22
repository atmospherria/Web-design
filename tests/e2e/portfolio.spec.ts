import { expect, test, type Page } from '@playwright/test';

// Synthetic fixtures only. API requests are fulfilled in the browser, not sent to a database.
const portfolio = {
  profile: { displayName: 'Sample Portfolio Owner', headline: 'Synthetic headline', bio: 'Synthetic biography.', contactEmail: null },
  links: [], skills: [], experience: [],
};
const project = { slug: 'example-demo', title: 'Synthetic Demo Project', summary: 'Synthetic summary.', isDemo: true, technologies: ['TypeScript'] };
const detail = { ...project, description: 'Synthetic project description.', liveUrl: null, sourceUrl: null };

type Overrides = {
  portfolio?: unknown;
  portfolioStatus?: number;
  projects?: unknown;
  projectsStatus?: number;
  details?: Record<string, { status: number; body: unknown }>;
  detailGate?: Promise<void>;
  onDetailRequest?: () => void;
};

function problem(status: number) {
  const titles: Record<number, string> = {
    404: 'Not found',
    405: 'Method not allowed',
    500: 'Internal server error',
    503: 'Service unavailable',
  };
  return { type: 'about:blank', title: titles[status] ?? 'Error', status, traceId: 'synthetic-trace-id' };
}

async function stubApi(page: Page, options: Overrides = {}) {
  const origin = new URL(test.info().project.use.baseURL as string).origin;
  await page.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      const json = (status: number, body?: unknown) => route.fulfill({
        status,
        contentType: status >= 400 ? 'application/problem+json' : 'application/json',
        headers: {
          'access-control-allow-origin': '*',
          'cache-control': 'no-store',
          ...(status === 405 ? { allow: 'GET' } : {}),
        },
        body: JSON.stringify(status >= 400 ? problem(status) : body),
      });
      if (request.method() !== 'GET') return json(405);
      if (url.pathname === '/api/v1/portfolio') return json(options.portfolioStatus ?? 200, options.portfolio ?? portfolio);
      if (url.pathname === '/api/v1/projects') return json(options.projectsStatus ?? 200, options.projects ?? [project]);
      if (url.pathname.startsWith('/api/v1/projects/')) {
        const slug = url.pathname.slice('/api/v1/projects/'.length);
        const result = options.details?.[slug] ?? (slug === project.slug ? { status: 200, body: detail } : { status: 404, body: problem(404) });
        options.onDetailRequest?.();
        await options.detailGate;
        if (options.detailGate && !new URL(page.url()).pathname.startsWith('/projects/')) {
          try {
            await route.abort();
          } catch {
            // The request may already have been cancelled.
          }
          return;
        }
        return json(result.status, result.body);
      }
      return json(503);
    }
    // Do not allow requests to outside services. The local origin is only the frontend server.
    if (url.origin !== origin) return route.abort('blockedbyclient');
    return route.continue();
  });
}

const errorMessage = /not found|does not exist|unavailable|try again|error|unable|could not|failed|something went wrong/i;

test('renders supplied content and navigates from demo list to details', async ({ page }) => {
  await stubApi(page);
  await page.goto('/');
  await expect(page.getByText(portfolio.profile.displayName, { exact: true })).toBeVisible();
  await expect(page.getByText(portfolio.profile.headline, { exact: true })).toBeVisible();
  await expect(page.getByText(project.title, { exact: true }).first()).toBeVisible();
  await expect(page.getByText('Fictional demo', { exact: true }).first()).toBeVisible();
  const link = page.locator(`a[href="/projects/${project.slug}"]`).first();
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/\/projects\/example-demo\/?$/);
  await expect(page.getByText(detail.title, { exact: true }).first()).toBeVisible();
  await expect(page.getByText(detail.description, { exact: true })).toBeVisible();
  await expect(page.getByText('Fictional demo', { exact: true }).first()).toBeVisible();
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  await expect(page.locator('a[href^="http://"], a[href^="https://"]')).toHaveCount(0);
});

test('handles empty collections and nullable contact without invented contact details', async ({ page }) => {
  await stubApi(page, { projects: [] });
  await page.goto('/');
  await expect(page.getByText(portfolio.profile.displayName, { exact: true })).toBeVisible();
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  await expect(page.locator('a[href^="http://"], a[href^="https://"]')).toHaveCount(0);
  await expect(page.getByText(project.title, { exact: true })).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/);
});

for (const slug of ['missing-project', 'unpublished-project', 'INVALID!']) {
  test(`shows an error for a 404 detail response: ${slug}`, async ({ page }) => {
    await stubApi(page);
    await page.goto(`/projects/${slug}`);
    await expect(page.getByText(errorMessage).first()).toBeVisible();
    await expect(page.getByText(project.title, { exact: true })).toHaveCount(0);
  });
}

test('shows an error instead of fabricated content when portfolio is unavailable', async ({ page }) => {
  await stubApi(page, { portfolioStatus: 503, projects: [] });
  await page.goto('/');
  await expect(page.getByText(errorMessage).first()).toBeVisible();
  await expect(page.getByText(portfolio.profile.displayName, { exact: true })).toHaveCount(0);
});

test('shows an error when project details are unavailable', async ({ page }) => {
  await stubApi(page, { details: { [project.slug]: { status: 503, body: problem(503) } } });
  await page.goto(`/projects/${project.slug}`);
  await expect(page.getByText(errorMessage).first()).toBeVisible();
  await expect(page.getByText(detail.description, { exact: true })).toHaveCount(0);
});

test('renders untrusted project text as text, not HTML', async ({ page }) => {
  const payload = '<img src=x onerror="window.__portfolioXss=1">';
  await stubApi(page, { details: { [project.slug]: { status: 200, body: { ...detail, description: payload } } } });
  await page.goto(`/projects/${project.slug}`);
  await expect(page.getByText(payload, { exact: true })).toBeVisible();
  await expect(page.locator('img[onerror]')).toHaveCount(0);
  expect(await page.evaluate(() => (window as unknown as { __portfolioXss?: number }).__portfolioXss)).toBeUndefined();
});

test('project link is keyboard reachable with a focus indicator', async ({ page }) => {
  await stubApi(page);
  await page.goto('/');
  const link = page.locator(`a[href="/projects/${project.slug}"]`).first();
  await expect(link).toBeVisible();
  let focused = false;
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab');
    if (await link.evaluate(el => el === document.activeElement)) { focused = true; break; }
  }
  expect(focused, 'Project link should be reachable by keyboard').toBe(true);
  const indicator = await link.evaluate(el => {
    const style = getComputedStyle(el);
    return { outlineStyle: style.outlineStyle, outlineWidth: parseFloat(style.outlineWidth), shadow: style.boxShadow };
  });
  expect((indicator.outlineStyle !== 'none' && indicator.outlineWidth > 0) || indicator.shadow !== 'none', 'Expected an outline or box-shadow focus indicator').toBe(true);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/projects\/example-demo\/?$/);
});

for (const section of ['about', 'skills', 'projects', 'contact'] as const) {
  test(`primary navigation opens ${section} from project details`, async ({ page }) => {
    await stubApi(page);
    await page.goto(`/projects/${project.slug}`);
    await expect(page.getByText(detail.description, { exact: true })).toBeVisible();
    await page.locator('header').getByRole('navigation').getByRole('link', { name: section[0].toUpperCase() + section.slice(1), exact: true }).click();
    await expect(page).toHaveURL(url => url.pathname === '/' && url.hash === `#${section}`);
    await expect(page.locator(`#${section}`)).toBeInViewport();
    await expect(page.getByText(portfolio.profile.displayName, { exact: true })).toBeVisible();
    await expect(page.getByText(project.title, { exact: true }).first()).toBeVisible();
  });
}

test('returns to projects while detail is loading', async ({ page }) => {
  let releaseDetail!: () => void;
  const detailGate = new Promise<void>(resolve => { releaseDetail = resolve; });
  let markDetailRequested!: () => void;
  const detailRequested = new Promise<void>(resolve => { markDetailRequested = resolve; });
  try {
    await stubApi(page, { detailGate, onDetailRequest: markDetailRequested });
    await page.goto(`/projects/${project.slug}`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByText('Loading project…', { exact: true })).toBeVisible();
    await detailRequested;
    await page.locator('main a[href="/#projects"]').first().click();
    await expect(page).toHaveURL(url => url.pathname === '/' && url.hash === '#projects');
    await expect(page.locator('#projects')).toBeInViewport();
  } finally {
    releaseDetail();
  }
  await expect(page.getByText(portfolio.profile.displayName, { exact: true })).toBeVisible();
  await expect(page.getByText(project.title, { exact: true }).first()).toBeVisible();
});

test('returns to projects from a detail error', async ({ page }) => {
  await stubApi(page);
  await page.goto('/projects/missing-project');
  await expect(page.getByRole('alert')).toBeVisible();
  await page.locator('main a[href="/#projects"]').first().click();
  await expect(page).toHaveURL(url => url.pathname === '/' && url.hash === '#projects');
  await expect(page.locator('#projects')).toBeInViewport();
  await expect(page.getByText(portfolio.profile.displayName, { exact: true })).toBeVisible();
  await expect(page.getByText(project.title, { exact: true }).first()).toBeVisible();
});

// This checks only the browser route stub; it does not validate backend responses.
test('stubbed API errors expose the configured problem response fixtures', async ({ page }) => {
  await stubApi(page, { portfolioStatus: 503 });
  await page.goto('/');
  const responses = await page.evaluate(async () => {
    const requests = [
      { url: '/api/v1/projects/nonexistent', method: 'GET' },
      { url: '/api/v1/portfolio', method: 'GET' },
      { url: '/api/v1/projects', method: 'POST' },
    ];
    return Promise.all(requests.map(async ({ url, method }) => {
      const response = await fetch(url, { method });
      return {
        status: response.status,
        contentType: response.headers.get('content-type'),
        cacheControl: response.headers.get('cache-control'),
        allow: response.headers.get('allow'),
        body: await response.json(),
      };
    }));
  });

  for (const [index, status] of [404, 503, 405].entries()) {
    const response = responses[index];
    expect(response.status).toBe(status);
    expect(response.contentType).toMatch(/^application\/problem\+json(?:\s*;|$)/i);
    expect(response.cacheControl).toBe('no-store');
    expect(response.body).toEqual(problem(status));
    expect(response.body.traceId).toBeTruthy();
    if (status === 405) expect(response.allow).toBe('GET');
  }
});

test('does not run substantial animations when reduced motion is requested', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await stubApi(page);
  await page.goto('/');
  await expect(page.getByText(project.title, { exact: true }).first()).toBeVisible();
  const active = await page.evaluate(() => document.getAnimations().filter(animation => {
    if (animation.playState !== 'running') return false;
    const timing = animation.effect?.getComputedTiming();
    return timing !== undefined && (timing.duration === 'auto' || timing.duration > 100 || timing.iterations > 1);
  }).length);
  expect(active).toBe(0);
});
