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
    api.project('demo').subscribe(value => expect(value.isDemo).toBe(true));
    http.expectOne('/api/v1/projects/demo').flush({ slug: 'demo', title: 'Demo', summary: '', isDemo: true, technologies: [], description: '', liveUrl: null, sourceUrl: null });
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
  it('does not create email links for missing or injected values', () => {
    expect(safeEmail(null)).toBeNull();
    expect(safeEmail('a@example.com?subject=hello')).toBeNull();
    expect(safeEmail('a@example.com')).toBe('mailto:a%40example.com');
  });
});
