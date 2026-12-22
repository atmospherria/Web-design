import { TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute, convertToParamMap } from '@angular/router';
import { Subject, of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { HomeComponent, ProjectDetailComponent } from './app';
import { PortfolioApi } from './api';

const portfolio = { profile: { displayName: 'Synthetic Name', headline: null, bio: '<b>Plain text</b>', contactEmail: null }, links: [{ label: 'Unsafe', url: 'https://user:pass@example.com' }], skills: [], experience: [] };
const project = { slug: 'demo', title: 'Example', summary: 'Summary', isDemo: true, technologies: ['TS'] };

describe('home', () => {
  it('preserves section anchors through portfolio loading, error, and retry', async () => {
    const requests: Subject<unknown>[] = [];
    const api = {
      portfolio: () => {
        const request = new Subject<unknown>();
        requests.push(request);
        return request;
      },
      projects: () => of([])
    };
    await TestBed.configureTestingModule({ imports: [HomeComponent], providers: [provideRouter([]), { provide: PortfolioApi, useValue: api }] }).compileComponents();
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const selectors = ['#about', '#skills', '#hero-title', '#skills-title'];
    const stableSelectors = ['#about', '#skills'];
    const anchors = stableSelectors.map(selector => el.querySelector(selector));
    const expectSameAnchors = () => {
      selectors.forEach(selector => {
        expect(el.querySelectorAll(selector).length).toBe(1);
      });
      stableSelectors.forEach((selector, index) => {
        expect(el.querySelector(selector)).toBe(anchors[index]);
      });
    };
    expectSameAnchors();

    expect(el.querySelector('#about [role="status"]')).not.toBeNull();
    requests[0].error(new HttpErrorResponse({ status: 503 }));
    fixture.detectChanges();
    expectSameAnchors();
    expect(el.querySelector('#about [role="status"]')).toBeNull();
    expect(el.querySelector('#about [role="alert"]')).not.toBeNull();
    expect(Array.from(el.querySelectorAll('#about button')).some(button => /retry/i.test(button.textContent || ''))).toBe(true);
    expect(el.querySelector('#skills')?.textContent).toMatch(/unavailable|error/i);

    fixture.componentInstance.loadPortfolio();
    fixture.detectChanges();
    expect(requests.length).toBe(2);
    expectSameAnchors();
    expect(el.querySelector('#about [role="status"]')).not.toBeNull();
    expect(el.querySelector('#about [role="alert"]')).toBeNull();

    requests[1].next({ ...portfolio, skills: [{ id: 1, name: 'TypeScript', category: 'Languages' }] });
    requests[1].complete();
    fixture.detectChanges();
    expectSameAnchors();
    expect(el.querySelector('#hero-title')?.textContent?.trim()).toBeTruthy();
    expect(el.querySelector('#skills-title')?.textContent?.trim()).toBeTruthy();
    expect(el.querySelector('#skills li')?.textContent).toContain('TypeScript');
    expect(el.querySelector('#about [role="alert"]')).toBeNull();
  });

  it('renders an encoded contact email link', async () => {
    const withEmail = { ...portfolio, profile: { ...portfolio.profile, contactEmail: 'name+tag@example.org' } };
    await TestBed.configureTestingModule({ imports: [HomeComponent], providers: [provideRouter([]), { provide: PortfolioApi, useValue: { portfolio: () => of(withEmail), projects: () => of([]) } }] }).compileComponents();
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const link: HTMLAnchorElement | null = fixture.nativeElement.querySelector('a[href^="mailto:"]');
    expect(link).not.toBeNull();
    expect(link?.getAttribute('href')).toBe('mailto:name%2Btag%40example.org');
    expect(link?.textContent?.trim()).toBeTruthy();
  });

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
  it('omits the description section when the description is null', async () => {
    const api = { project: () => of({ ...project, description: null, liveUrl: 'https://example.com', sourceUrl: null }) };
    await TestBed.configureTestingModule({ imports: [ProjectDetailComponent], providers: [provideRouter([]), { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ slug: 'demo' })) } }, { provide: PortfolioApi, useValue: api }] }).compileComponents();
    const fixture = TestBed.createComponent(ProjectDetailComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).not.toContain('About this project');
    expect(el.querySelector('p.description')).toBeNull();
    expect(el.textContent).toContain(project.title);
    expect(el.textContent).toContain('TS');
    const liveLink = el.querySelector('a[href="https://example.com/"]');
    expect(liveLink).not.toBeNull();
    expect(liveLink?.textContent?.trim()).toBeTruthy();
  });

  it('distinguishes a 404 and retries to render a demo', async () => {
    let calls = 0;
    const api = { project: () => ++calls === 1 ? throwError(() => new HttpErrorResponse({ status: 404 })) : of({ ...project, description: '<script>bad</script>', liveUrl: 'http://example.com', sourceUrl: null }) };
    await TestBed.configureTestingModule({ imports: [ProjectDetailComponent], providers: [provideRouter([]), { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ slug: 'demo' })) } }, { provide: PortfolioApi, useValue: api }] }).compileComponents();
    const fixture = TestBed.createComponent(ProjectDetailComponent); fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Project not found');
    fixture.componentInstance.retry(); fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Fictional demo');
    expect(fixture.nativeElement.textContent).toContain('About this project');
    expect(fixture.nativeElement.querySelector('p.description')?.textContent).toContain('<script>bad</script>');
    expect(fixture.nativeElement.textContent).toContain('<script>bad</script>');
    expect(fixture.nativeElement.querySelector('script')).toBeNull();
    expect(fixture.nativeElement.querySelector('a[href^="http:"]')).toBeNull();
  });
});
