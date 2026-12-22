import { TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute, convertToParamMap } from '@angular/router';
import { Subject, of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { HomeComponent, ProjectDetailComponent } from './app';
import { PortfolioApi } from './api';

const portfolio = { profile: { displayName: 'Synthetic Name', headline: null, bio: '<b>Plain text</b>', contactEmail: null }, links: [{ label: 'Unsafe', url: 'https://user:pass@example.com' }], skills: [], experience: [] };
const project = { slug: 'demo', title: 'Example', summary: 'Summary', isDemo: true, technologies: ['TS'] };

describe('home', () => {
  it('renders supplied text safely, labels demos, and omits unsafe links', async () => {
    await TestBed.configureTestingModule({ imports: [HomeComponent], providers: [provideRouter([]), { provide: PortfolioApi, useValue: { portfolio: () => of(portfolio), projects: () => of([project]) } }] }).compileComponents();
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Synthetic Name');
    expect(el.textContent).toContain('<b>Plain text</b>');
    expect(el.querySelector('b')).toBeNull();
    expect(el.textContent).toContain('Fictional demo');
    expect(el.querySelector('a[href^="https:"]')).toBeNull();
    expect(el.querySelector('a[href^="mailto:"]')).toBeNull();
  });
  it('offers retry after errors and displays empty results', async () => {
    let calls = 0;
    const api = { portfolio: () => of(portfolio), projects: () => ++calls === 1 ? throwError(() => new HttpErrorResponse({ status: 503 })) : of([]) };
    await TestBed.configureTestingModule({ imports: [HomeComponent], providers: [provideRouter([]), { provide: PortfolioApi, useValue: api }] }).compileComponents();
    const fixture = TestBed.createComponent(HomeComponent); fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Projects is unavailable');
    fixture.componentInstance.loadProjects(); fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No projects available');
  });
  it('shows loading while requests are pending', async () => {
    const pending = new Subject<never>();
    await TestBed.configureTestingModule({ imports: [HomeComponent], providers: [provideRouter([]), { provide: PortfolioApi, useValue: { portfolio: () => pending, projects: () => pending } }] }).compileComponents();
    const fixture = TestBed.createComponent(HomeComponent); fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Loading projects');
  });
});

describe('project detail', () => {
  it('distinguishes a 404 and retries to render a demo', async () => {
    let calls = 0;
    const api = { project: () => ++calls === 1 ? throwError(() => new HttpErrorResponse({ status: 404 })) : of({ ...project, description: '<script>bad</script>', liveUrl: 'http://example.com', sourceUrl: null }) };
    await TestBed.configureTestingModule({ imports: [ProjectDetailComponent], providers: [provideRouter([]), { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ slug: 'demo' })) } }, { provide: PortfolioApi, useValue: api }] }).compileComponents();
    const fixture = TestBed.createComponent(ProjectDetailComponent); fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Project not found');
    fixture.componentInstance.retry(); fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Fictional demo');
    expect(fixture.nativeElement.textContent).toContain('<script>bad</script>');
    expect(fixture.nativeElement.querySelector('script')).toBeNull();
    expect(fixture.nativeElement.querySelector('a[href^="http:"]')).toBeNull();
  });
});
