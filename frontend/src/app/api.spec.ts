import { TestBed } from '@angular/core/testing';
import { provideHttpClient, HttpErrorResponse } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { PortfolioApi, errorMessage, safeEmail, safeHttpsUrl } from './api';

describe('portfolio API', () => {
  let api: PortfolioApi;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(PortfolioApi);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it('uses the relative API endpoints and returns their data', () => {
    api.portfolio().subscribe(value => expect(value.profile.displayName).toBe('Test'));
    const portfolio = http.expectOne('/api/v1/portfolio');
    expect(portfolio.request.method).toBe('GET');
    portfolio.flush({ profile: { displayName: 'Test', headline: null, bio: null, contactEmail: null }, links: [], skills: [], experience: [] });
    api.projects().subscribe(value => expect(value).toEqual([]));
    http.expectOne('/api/v1/projects').flush([]);
    api.project('demo').subscribe(value => {
      expect(value.isDemo).toBe(true);
      expect(value.description).toBeNull();
    });
    http.expectOne('/api/v1/projects/demo').flush({ slug: 'demo', title: 'Demo', summary: '', isDemo: true, technologies: [], description: null, liveUrl: null, sourceUrl: null });
  });
  it('encodes route parameters', () => {
    api.project('a/b').subscribe();
    http.expectOne('/api/v1/projects/a%2Fb').flush({});
  });
  it('distinguishes not found and unavailable', () => {
    expect(errorMessage(new HttpErrorResponse({ status: 404 }), 'Project')).toContain('not found');
    expect(errorMessage(new HttpErrorResponse({ status: 503 }), 'Project')).toContain('unavailable');
    expect(errorMessage(new HttpErrorResponse({ status: 0 }), 'Project')).toContain('unavailable');
  });
});

describe('outbound destinations', () => {
  it('accepts only absolute HTTPS URLs without credentials', () => {
    expect(safeHttpsUrl('https://example.com/path')).toBe('https://example.com/path');
    for (const value of ['http://example.com', 'javascript:alert(1)', '//example.com', 'https://user:pass@example.com', 'https://user@example.com', ' https://example.com', 'not a URL', '']) expect(safeHttpsUrl(value)).toBeNull();
    expect(safeHttpsUrl(null)).toBeNull();
  });
  it('rejects raw backslashes before URL normalization', () => {
    for (const value of [
      'https:\\example.com',
      'https://example.com\\path',
      'https://example.com/path?next=\\other',
      'https://example.com/path#\\fragment'
    ]) expect(safeHttpsUrl(value)).toBeNull();
  });
  it('rejects all raw C0, DEL and C1 controls, including inside URLs', () => {
    for (let code = 0; code <= 0x9f; code++) {
      if (code > 0x1f && code < 0x7f) continue;
      const control = String.fromCharCode(code);
      for (const value of [
        control + 'https://example.com/path',
        'https://exa' + control + 'mple.com/path',
        'https://example.com/pa' + control + 'th',
        'https://example.com/path?query=' + control + 'value',
        'https://example.com/path#fragment' + control
      ]) expect(safeHttpsUrl(value)).toBeNull();
    }
  });
  it('keeps valid HTTPS normalization and percent-encoded characters', () => {
    expect(safeHttpsUrl('HTTPS://EXAMPLE.COM:443/path?query=value#fragment')).toBe('https://example.com/path?query=value#fragment');
    expect(safeHttpsUrl('https://example.com/%5C%00%7F%9F')).toBe('https://example.com/%5C%00%7F%9F');
    expect(safeHttpsUrl(undefined)).toBeNull();
  });
  it('does not create email links for missing or injected values', () => {
    expect(safeEmail(null)).toBeNull();
    expect(safeEmail('a@example.com?subject=hello')).toBeNull();
    expect(safeEmail('a@example.com')).toBe('mailto:a%40example.com');
  });
  it('creates email links for backend-accepted fixtures from ContentValidationTests.cs', () => {
    const local = 'a'.repeat(64);
    const domain = 'b'.repeat(63) + '.' + 'c'.repeat(63) + '.' + 'd'.repeat(57) + '.org';
    const fixtures = ['name+tag@example.org', 'USER@example.COM', local + '@' + domain];
    expect(fixtures[2].length).toBe(254);
    for (const value of fixtures) {
      expect(safeEmail(value)).toBe('mailto:' + encodeURIComponent(value));
    }
  });
  it('rejects overlong, whitespace, and injected email values', () => {
    const overlong = 'a'.repeat(64) + '@' + 'b'.repeat(63) + '.' + 'c'.repeat(63) + '.' + 'd'.repeat(58) + '.org';
    expect(overlong.length).toBe(255);
    for (const value of [overlong, 'name@example.org\n', ' name@example.org', 'name@example.org?subject=hello']) {
      expect(safeEmail(value)).toBeNull();
    }
  });
  it('encodes local-part special characters as frontend guard behavior', () => {
    expect(safeEmail('tag?x#y%z@example.org')).toBe('mailto:tag%3Fx%23y%25z%40example.org');
  });
});
