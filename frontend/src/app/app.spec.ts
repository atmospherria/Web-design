import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { HomeComponent, ProjectComponent, NotFoundComponent, routes } from './app';
import { emailUrl, webUrl } from './api';

const portfolio = { profile: { displayName: 'Viktoriia Safonova (Piankova)', headline: null, bio: null, contactEmail: null }, links: [], skills: [], experience: [] };
const demo = { slug: 'demo', title: 'Demo', summary: 'Summary', isDemo: true, technologies: ['Angular'], description: 'Description', liveUrl: null, sourceUrl: null };

describe('portfolio routes and API states', () => {
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter(routes)] });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('loads independent sections, renders empty states and retries failures', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/', HomeComponent);
    expect(harness.routeNativeElement?.textContent).toContain('Loading portfolio');
    expect(harness.routeNativeElement?.textContent).toContain('Loading projects');
    http.expectOne('/api/v1/portfolio').flush(portfolio);
    http.expectOne('/api/v1/projects').flush('failed', { status: 500, statusText: 'Error' });
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('No skills available yet');
    expect(harness.routeNativeElement?.textContent).toContain('Could not load projects');
    const button = harness.routeNativeElement?.querySelector('button') as HTMLButtonElement;
    button.click();
    http.expectOne('/api/v1/projects').flush([]);
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('No projects available yet');
  });

  it('marks fictional demos on cards and details and encodes slugs', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/', HomeComponent);
    http.expectOne('/api/v1/portfolio').flush(portfolio);
    http.expectOne('/api/v1/projects').flush([demo]);
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('Fictional demo');
    await harness.navigateByUrl('/projects/demo', ProjectComponent);
    http.expectOne('/api/v1/projects/demo').flush(demo);
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('Fictional demo');
    expect(harness.routeNativeElement?.textContent).toContain('Description');
    await harness.navigateByUrl('/projects/a%20b', ProjectComponent);
    http.expectOne('/api/v1/projects/a%20b').flush(demo);
  });

  it('shows detail not found, retries, and handles unknown routes', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/projects/missing', ProjectComponent);
    http.expectOne('/api/v1/projects/missing').flush(null, { status: 404, statusText: 'Not Found' });
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('Project not found');
    (harness.routeNativeElement?.querySelector('button') as HTMLButtonElement).click();
    http.expectOne('/api/v1/projects/missing').flush(demo);
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('Demo');
    await TestBed.inject(Router).navigateByUrl('/unknown');
    harness.detectChanges();
    expect(harness.routeDebugElement?.componentInstance).toBeInstanceOf(NotFoundComponent);
  });
});

describe('link safety', () => {
  it('rejects script, relative, credentialed and malformed URLs', () => {
    expect(webUrl('javascript:alert(1)')).toBeNull();
    expect(webUrl('/relative')).toBeNull();
    expect(webUrl('https://user:pass@example.com')).toBeNull();
    expect(webUrl('https://example.com')).toBe('https://example.com/');
    expect(emailUrl('person@example.com?subject=x')).toBeNull();
    expect(emailUrl('person@example.com')).toBe('mailto:person@example.com');
  });
});
