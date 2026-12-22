import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink, RouterOutlet, type Routes } from '@angular/router';
import { Subscription } from 'rxjs';
import { PortfolioApi, errorMessage, safeEmail, safeHttpsUrl, type Portfolio, type Project, type ProjectDetail } from './api';

type State<T> = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: T };

@Component({
  selector: 'app-root', standalone: true, imports: [RouterLink, RouterOutlet],
  template: `
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header"><div class="header-inner">
      <a class="brand" routerLink="/" aria-label="Portfolio home"><span aria-hidden="true">&lt;/&gt;</span> PORTFOLIO<span class="brand-dot">.</span></a>
      <button class="menu-toggle" type="button" [attr.aria-expanded]="menuOpen()" aria-controls="primary-nav" (click)="menuOpen.set(!menuOpen())">{{ menuOpen() ? 'Close menu' : 'Menu' }} <span aria-hidden="true">{{ menuOpen() ? '×' : '☰' }}</span></button>
      <nav id="primary-nav" aria-label="Primary" [class.open]="menuOpen()">
        <a routerLink="/" fragment="about" (click)="menuOpen.set(false)">About</a>
        <a routerLink="/" fragment="skills" (click)="menuOpen.set(false)">Skills</a>
        <a routerLink="/" fragment="projects" (click)="menuOpen.set(false)">Projects</a>
        <a routerLink="/" fragment="contact" (click)="menuOpen.set(false)">Contact</a>
      </nav>
    </div></header>
    <main id="main" tabindex="-1"><router-outlet /></main>
    <footer class="site-footer"><div class="wrap"><span>PORTFOLIO <span class="brand-dot">/</span> SELECTED WORK</span><a routerLink="/" fragment="projects">Back to projects ↑</a></div></footer>
  `
})
export class AppComponent { readonly menuOpen = signal(false); }

@Component({
  standalone: true, imports: [RouterLink],
  template: `
  <div class="wrap">
    <section class="hero" id="about" aria-labelledby="hero-title">
      @if (portfolioState(); as state) {
        @if (state.status === 'loading') { <div class="hero-copy"><h1 id="hero-title">Portfolio</h1><p role="status">Loading portfolio…</p></div> }
        @else if (state.status === 'error') { <div class="hero-copy"><p class="eyebrow">// PORTFOLIO</p><h1 id="hero-title">Portfolio</h1><p role="alert">{{ state.message }}</p><button class="button secondary" type="button" (click)="loadPortfolio()">Retry portfolio</button></div> }
        @else {
          <div class="hero-copy"><p class="eyebrow"><span aria-hidden="true">●</span> DIGITAL PORTFOLIO / 01</p>
            <h1 id="hero-title"><span>{{ state.data.profile.displayName }}</span><span class="accent">.</span></h1>
            @if (state.data.profile.headline) { <p class="hero-headline">{{ state.data.profile.headline }}</p> }
            @if (state.data.profile.bio) { <p class="intro">{{ state.data.profile.bio }}</p> }
            <div class="actions"><a class="button primary" routerLink="/" fragment="projects">Explore projects <span aria-hidden="true">↗</span></a><a class="button secondary" routerLink="/" fragment="contact">Get in touch <span aria-hidden="true">↗</span></a></div>
          </div><div class="hero-art" aria-hidden="true"><div class="art-top"><span>PORTFOLIO.EXE</span><span>↗</span></div><div class="art-center"><span>&lt;</span><strong>/</strong><span>&gt;</span></div><div class="art-bottom"><span>CREATIVE SYSTEMS</span><span>● ONLINE</span></div></div>
        }
      }
    </section>
    <section class="section" id="skills" aria-labelledby="skills-title"><div class="section-heading"><div><p class="eyebrow">// 02 — TOOLKIT</p><h2 id="skills-title">Skills<span class="accent">.</span></h2></div><p>Tools &amp; technologies</p></div>
      @if (portfolioState(); as state) {
        @if (state.status === 'loading') { <p>Loading skills…</p> }
        @else if (state.status === 'error') { <p>Skills unavailable. Please retry portfolio above.</p> }
        @else {
          @if (state.data.skills.length) { <ul class="skill-list">@for (skill of state.data.skills; track skill.id) { <li><span>{{ skill.name }}</span><small>{{ skill.category }}</small></li> }</ul> } @else { <p class="muted">No skills available yet.</p> }
        }
      }
    </section>
    @if (portfolioState(); as state) {
      @if (state.status === 'ready') {
        <section class="section" id="experience" aria-labelledby="experience-title"><div class="section-heading"><div><p class="eyebrow">// 03 — BACKGROUND</p><h2 id="experience-title">Experience<span class="accent">.</span></h2></div></div>
          @if (state.data.experience.length) { <ul class="experience-list">@for (item of state.data.experience; track item.id) { <li><div><h3>{{ item.roleTitle }}</h3><p class="accent">{{ item.company }}</p></div><div><p>{{ item.summary }}</p><p class="muted">{{ item.startDate }} — {{ item.endDate || 'Present' }}</p></div></li> }</ul> } @else { <p class="muted">No experience available yet.</p> }
        </section>
      }
    }
    <section class="section" id="projects" aria-labelledby="projects-title"><div class="section-heading"><div><p class="eyebrow">// 04 — SELECTED WORK</p><h2 id="projects-title">Projects<span class="accent">.</span></h2></div><p>A closer look at the work</p></div>
      @if (projectsState(); as state) {
        @if (state.status === 'loading') { <p role="status">Loading projects…</p> }
        @else if (state.status === 'error') { <div><p role="alert">{{ state.message }}</p><button class="button secondary" type="button" (click)="loadProjects()">Retry projects</button></div> }
        @else if (!state.data.length) { <p class="muted">No projects available yet.</p> }
        @else { <ul class="project-grid">@for (project of state.data; track project.slug) { <li><article class="project-card"><div class="editor-bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span>{{ project.slug }}.project</span><span aria-hidden="true">↗</span></div><div class="card-body"><p class="card-index">// PROJECT</p>@if (project.isDemo) { <p class="demo-badge">Fictional demo</p> }<h3>{{ project.title }}</h3><p class="card-summary">{{ project.summary }}</p>@if (project.technologies.length) { <ul class="tags" aria-label="Technologies">@for (tech of project.technologies; track $index) { <li>{{ tech }}</li> }</ul> }<a class="project-link" [routerLink]="['/projects', project.slug]">View project <span class="sr-only">: {{ project.title }}</span><span aria-hidden="true"> ↗</span></a></div></article></li> }</ul> }
      }
    </section>
    <section class="section contact" id="contact" aria-labelledby="contact-title"><p class="eyebrow">// 05 — CONTACT</p><h2 id="contact-title">Get in touch<span class="accent">.</span></h2>
      @if (portfolioState(); as state) { @if (state.status === 'ready') {
        @if (email(state.data.profile.contactEmail); as address) { <a class="button primary" [href]="address">Email {{ state.data.profile.displayName }} <span aria-hidden="true">↗</span></a> } @else { <p class="muted">Email contact is not available.</p> }
        <ul class="social-links">@for (link of state.data.links; track $index) { @if (safeUrl(link.url); as url) { <li><a [href]="url" target="_blank" rel="noopener noreferrer">{{ link.label }} <span aria-hidden="true">↗</span></a></li> } }</ul>
      } @else { <p class="muted">Contact information is unavailable.</p> } }
    </section>
  </div>`
})
export class HomeComponent {
  private readonly api = inject(PortfolioApi);
  private readonly destroyRef = inject(DestroyRef);
  readonly portfolioState = signal<State<Portfolio>>({ status: 'loading' });
  readonly projectsState = signal<State<Project[]>>({ status: 'loading' });
  readonly safeUrl = safeHttpsUrl;
  readonly email = safeEmail;
  constructor() { this.loadPortfolio(); this.loadProjects(); }
  loadPortfolio(): void {
    this.portfolioState.set({ status: 'loading' });
    this.api.portfolio().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: data => this.portfolioState.set({ status: 'ready', data }), error: err => this.portfolioState.set({ status: 'error', message: errorMessage(err, 'Portfolio') }) });
  }
  loadProjects(): void {
    this.projectsState.set({ status: 'loading' });
    this.api.projects().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: data => this.projectsState.set({ status: 'ready', data }), error: err => this.projectsState.set({ status: 'error', message: errorMessage(err, 'Projects') }) });
  }
}

@Component({
  standalone: true, imports: [RouterLink],
  template: `<div class="wrap detail"><a class="back-link" routerLink="/" fragment="projects">← Back to projects</a>
    @if (state(); as current) {
      @if (current.status === 'loading') { <p role="status">Loading project…</p> }
      @else if (current.status === 'error') { <h1>Project</h1><p role="alert">{{ current.message }}</p><button class="button secondary" type="button" (click)="retry()">Retry project</button> }
      @else { <article><p class="eyebrow">// PROJECT DETAILS</p>@if (current.data.isDemo) { <p class="demo-badge">Fictional demo</p> }<h1><span>{{ current.data.title }}</span><span class="accent">.</span></h1><p class="hero-headline">{{ current.data.summary }}</p><div class="detail-panel"><div class="editor-bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span>{{ current.data.slug }}.project</span></div><div class="detail-content">@if (current.data.description !== null) { <h2>About this project</h2><p class="description">{{ current.data.description }}</p> }@if (current.data.technologies.length) { <h2>Technologies</h2><ul class="tags">@for (tech of current.data.technologies; track $index) { <li>{{ tech }}</li> }</ul> }<div class="actions">@if (safeUrl(current.data.liveUrl); as url) { <a class="button primary" [href]="url" target="_blank" rel="noopener noreferrer">Live project ↗</a> }@if (safeUrl(current.data.sourceUrl); as url) { <a class="button secondary" [href]="url" target="_blank" rel="noopener noreferrer">Source code ↗</a> }</div></div></div></article> }
    }</div>`
})
export class ProjectDetailComponent {
  private readonly api = inject(PortfolioApi);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private request?: Subscription;
  private slug = '';
  readonly state = signal<State<ProjectDetail>>({ status: 'loading' });
  readonly safeUrl = safeHttpsUrl;
  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => { this.slug = params.get('slug') ?? ''; this.load(); });
  }
  retry(): void { this.load(); }
  private load(): void {
    this.request?.unsubscribe();
    this.state.set({ status: 'loading' });
    this.request = this.api.project(this.slug).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: data => this.state.set({ status: 'ready', data }), error: err => this.state.set({ status: 'error', message: errorMessage(err, 'Project') }) });
  }
}

@Component({ standalone: true, imports: [RouterLink], template: `<div class="wrap detail"><p class="eyebrow">// 404</p><h1>Page not found<span class="accent">.</span></h1><p>The requested page does not exist.</p><a class="button secondary" routerLink="/">Back to home</a></div>` })
export class NotFoundComponent {}
export const routes: Routes = [{ path: '', component: HomeComponent }, { path: 'projects/:slug', component: ProjectDetailComponent }, { path: '**', component: NotFoundComponent }];
