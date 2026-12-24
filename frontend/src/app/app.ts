import { Component, DestroyRef, ElementRef, HostListener, inject, OnDestroy, OnInit, QueryList, signal, ViewChildren } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink, RouterOutlet, type Routes } from '@angular/router';
import { fromEvent, Subscription, throttleTime } from 'rxjs';
import { PortfolioApi, errorMessage, safeEmail, safeHttpsUrl, type Portfolio, type Project, type ProjectDetail } from './api';

type State<T> = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: T };

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  template: `
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header" [class.compact]="isCompact()" [class.menu-open]="menuOpen()">
      <div class="header-inner">
        <div class="logo-badge">
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <rect x="2" y="2" width="36" height="36" rx="8" fill="currentColor" opacity="0.1"/>
            <path d="M12 10 L20 20 L12 30 M20 10 L28 20 L20 30" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        
        <nav class="pill-nav" id="primary-nav" aria-label="Primary navigation">
          <a routerLink="/" fragment="" 
             (click)="menuOpen.set(false)" 
             [attr.aria-current]="activeSection() === 'home' ? 'page' : null"
             class="nav-item">
            <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-home"/></svg>
            <span>Home</span>
          </a>
          <a routerLink="/" fragment="about" 
             (click)="menuOpen.set(false)"
             [attr.aria-current]="activeSection() === 'about' ? 'page' : null"
             class="nav-item">
            <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-user"/></svg>
            <span>About</span>
          </a>
          <a routerLink="/" fragment="skills" 
             (click)="menuOpen.set(false)"
             [attr.aria-current]="activeSection() === 'skills' ? 'page' : null"
             class="nav-item">
            <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-code"/></svg>
            <span>Skills</span>
          </a>
          <a routerLink="/" fragment="projects" 
             (click)="menuOpen.set(false)"
             [attr.aria-current]="activeSection() === 'projects' ? 'page' : null"
             class="nav-item">
            <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-grid"/></svg>
            <span>Projects</span>
          </a>
          <a routerLink="/" fragment="contact" 
             (click)="menuOpen.set(false)"
             [attr.aria-current]="activeSection() === 'contact' ? 'page' : null"
             class="nav-item">
            <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-mail"/></svg>
            <span>Contact</span>
          </a>
        </nav>

        <div class="online-status">
          <span class="status-dot" aria-hidden="true">●</span>
          <span>ONLINE</span>
        </div>

        <button class="menu-toggle" 
                type="button" 
                [attr.aria-expanded]="menuOpen()" 
                aria-controls="primary-nav"
                #menuToggle
                (click)="toggleMenu()">
          <span class="sr-only">{{ menuOpen() ? 'Close menu' : 'Open menu' }}</span>
          <span aria-hidden="true" class="menu-icon">{{ menuOpen() ? '×' : '☰' }}</span>
        </button>
      </div>
    </header>
    
    <main id="main" tabindex="-1"><router-outlet /></main>
    
    <footer class="site-footer">
      <div class="wrap">
        <span>PORTFOLIO <span class="accent">/</span> SELECTED WORK</span>
        <a routerLink="/" fragment="projects">Back to projects ↑</a>
      </div>
    </footer>

    <svg style="display:none">
      <symbol id="icon-home" viewBox="0 0 24 24">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <polyline points="9 22 9 12 15 12 15 22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </symbol>
      <symbol id="icon-user" viewBox="0 0 24 24">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="12" cy="7" r="4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </symbol>
      <symbol id="icon-code" viewBox="0 0 24 24">
        <polyline points="16 18 22 12 16 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <polyline points="8 6 2 12 8 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </symbol>
      <symbol id="icon-grid" viewBox="0 0 24 24">
        <rect x="3" y="3" width="7" height="7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="14" y="3" width="7" height="7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="14" y="14" width="7" height="7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="3" y="14" width="7" height="7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </symbol>
      <symbol id="icon-mail" viewBox="0 0 24 24">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <polyline points="22,6 12,13 2,6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </symbol>
    </svg>
  `
})
export class AppComponent implements OnInit, OnDestroy {
  readonly menuOpen = signal(false);
  readonly isCompact = signal(false);
  readonly activeSection = signal<string>('home');
  
  private scrollSub?: Subscription;
  private observer?: IntersectionObserver;
  private menuToggleRef?: HTMLButtonElement;
  private destroyRef = inject(DestroyRef);

  @ViewChildren('menuToggle') menuToggleQuery!: QueryList<ElementRef<HTMLButtonElement>>;

  ngOnInit(): void {
    this.scrollSub = fromEvent(window, 'scroll')
      .pipe(throttleTime(100), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.isCompact.set(window.scrollY > 100);
      });

    this.setupScrollSpy();
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.menuOpen()) {
      this.menuOpen.set(false);
      this.menuToggleQuery.first?.nativeElement?.focus();
    }
  }

  toggleMenu(): void {
    this.menuOpen.set(!this.menuOpen());
  }

  private setupScrollSpy(): void {
    const options = {
      root: null,
      rootMargin: '-20% 0px -70% 0px',
      threshold: 0
    };

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id || 'home';
          this.activeSection.set(id);
        }
      });
    }, options);

    setTimeout(() => {
      const sections = document.querySelectorAll('section[id], .hero[id]');
      sections.forEach(section => this.observer?.observe(section));
    }, 100);
  }
}

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
  <div class="wrap">
    <section class="hero" id="about" aria-labelledby="hero-title">
      @if (portfolioState(); as state) {
        @if (state.status === 'loading') {
          <div class="hero-copy">
            <h1 id="hero-title">Portfolio</h1>
            <p role="status">Loading portfolio…</p>
          </div>
        }
        @else if (state.status === 'error') {
          <div class="hero-copy">
            <p class="eyebrow">// PORTFOLIO</p>
            <h1 id="hero-title">Portfolio</h1>
            <p role="alert">{{ state.message }}</p>
            <button class="button secondary" type="button" (click)="loadPortfolio()">Retry portfolio</button>
          </div>
        }
        @else {
          <div class="hero-content">
            <div class="hero-copy animate-hero-copy">
              @if (state.data.profile.displayName) {
                <p class="owner-name">{{ state.data.profile.displayName }}</p>
              }
              <h1 id="hero-title" class="hero-headline">
                <span class="line">I TURN</span>
                <span class="line accent-line"><em>IDEAS INTO</em></span>
                <span class="line">INTERFACES</span>
              </h1>
              <p class="hero-subline">Thoughtful software, from the first sketch to the final click.</p>
              
              <div class="actions">
                <a class="button primary" routerLink="/" fragment="projects">
                  Explore projects <span aria-hidden="true">↗</span>
                </a>
                <a class="button secondary" routerLink="/" fragment="contact">
                  Get in touch <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>

            <div class="hero-features animate-hero-features">
              <div class="feature-item">
                <svg class="feature-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill="currentColor"/>
                </svg>
                <span>Fast & Scalable</span>
              </div>
              <div class="feature-item">
                <svg class="feature-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span>Clean & Secure</span>
              </div>
              <div class="feature-item">
                <svg class="feature-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="4" rx="1" fill="currentColor"/>
                  <rect x="3" y="10" width="18" height="4" rx="1" fill="currentColor"/>
                  <rect x="3" y="17" width="18" height="4" rx="1" fill="currentColor"/>
                </svg>
                <span>Modern Stack</span>
              </div>
              <div class="feature-item">
                <svg class="feature-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <circle cx="9" cy="7" r="4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span>Client Focused</span>
              </div>
            </div>

            <div class="hero-visual animate-hero-visual">
              <svg class="devices-combined" viewBox="0 0 600 400" aria-hidden="true">
                <rect x="50" y="50" width="300" height="200" rx="8" fill="currentColor" opacity="0.1" stroke="currentColor" stroke-width="2"/>
                <rect x="60" y="70" width="280" height="160" rx="2" fill="currentColor" opacity="0.05"/>
                <rect x="350" y="100" width="200" height="280" rx="12" fill="currentColor" opacity="0.1" stroke="currentColor" stroke-width="2"/>
                <rect x="360" y="120" width="180" height="240" rx="2" fill="currentColor" opacity="0.05"/>
                <circle cx="450" cy="360" r="8" fill="currentColor" opacity="0.3"/>
              </svg>
              
              <div class="terminal-window floating-element">
                <div class="terminal-header">
                  <span class="terminal-dots" aria-hidden="true">
                    <i></i><i></i><i></i>
                  </span>
                  <span class="terminal-title">~/portfolio</span>
                </div>
                <div class="terminal-body">
                  <p><span class="prompt">$</span> npm run build</p>
                  <p class="output">Building for production...</p>
                  <p class="output accent">✓ Build complete</p>
                </div>
              </div>
            </div>
          </div>

          <div class="stat-tiles animate-stat-tiles">
            <div class="code-card">
              <div class="editor-bar">
                <span class="dots" aria-hidden="true">
                  <i></i><i></i><i></i>
                </span>
                <span>About.tsx</span>
              </div>
              <div class="code-content">
                <pre><code><span class="code-keyword">function</span> <span class="code-function">About</span>() {'{'}
  <span class="code-keyword">return</span> (
    <span class="code-tag">&lt;section&gt;</span>
      <span class="code-tag">&lt;h2&gt;</span>Quick Stats<span class="code-tag">&lt;/h2&gt;</span>
      <span class="code-tag">&lt;ul&gt;</span>
        <span class="code-tag">&lt;li&gt;</span>Skills: <span class="code-number">{{ getSkillsCount(state.data) }}</span><span class="code-tag">&lt;/li&gt;</span>
        <span class="code-tag">&lt;li&gt;</span>Projects: <span class="code-number">{{ getProjectsCount() }}</span><span class="code-tag">&lt;/li&gt;</span>
        <span class="code-tag">&lt;li&gt;</span>Experience: <span class="code-number">{{ getExperienceCount(state.data) }}</span><span class="code-tag">&lt;/li&gt;</span>
      <span class="code-tag">&lt;/ul&gt;</span>
    <span class="code-tag">&lt;/section&gt;</span>
  );
{'}'}</code></pre>
              </div>
            </div>
          </div>

          <div class="cta-build-together reveal-on-scroll">
            <p class="eyebrow">// LET'S COLLABORATE</p>
            <h2>Let's build together<span class="accent">.</span></h2>
            <p>Ready to bring your ideas to life? Let's create something remarkable.</p>
            <a class="button primary" routerLink="/" fragment="contact">
              Start a conversation <span aria-hidden="true">↗</span>
            </a>
          </div>
        }
      }
    </section>

    <section class="section" id="skills" aria-labelledby="skills-title">
      <div class="section-heading reveal-on-scroll">
        <div>
          <p class="eyebrow">// 02 — TOOLKIT</p>
          <h2 id="skills-title">Skills<span class="accent">.</span></h2>
        </div>
        <p>Tools &amp; technologies</p>
      </div>
      
      @if (portfolioState(); as state) {
        @if (state.status === 'loading') {
          <p>Loading skills…</p>
        }
        @else if (state.status === 'error') {
          <p>Skills unavailable. Please retry portfolio above.</p>
        }
        @else {
          @if (state.data.skills.length) {
            <ul class="skill-list reveal-on-scroll">
              @for (skill of state.data.skills; track skill.id) {
                <li>
                  <span>{{ skill.name }}</span>
                  <small>{{ skill.category }}</small>
                </li>
              }
            </ul>
          } @else {
            <p class="muted">No skills available yet.</p>
          }
        }
      }
    </section>

    @if (portfolioState(); as state) {
      @if (state.status === 'ready') {
        <section class="section" id="experience" aria-labelledby="experience-title">
          <div class="section-heading reveal-on-scroll">
            <div>
              <p class="eyebrow">// 03 — BACKGROUND</p>
              <h2 id="experience-title">Experience<span class="accent">.</span></h2>
            </div>
          </div>
          
          @if (state.data.experience.length) {
            <ul class="experience-list reveal-on-scroll">
              @for (item of state.data.experience; track item.id) {
                <li>
                  <div>
                    <h3>{{ item.roleTitle }}</h3>
                    <p class="accent">{{ item.company }}</p>
                  </div>
                  <div>
                    <p>{{ item.summary }}</p>
                    <p class="muted">{{ item.startDate }} — {{ item.endDate || 'Present' }}</p>
                  </div>
                </li>
              }
            </ul>
          } @else {
            <p class="muted">No experience available yet.</p>
          }
        </section>
      }
    }

    <section class="section" id="projects" aria-labelledby="projects-title">
      <div class="section-heading reveal-on-scroll">
        <div>
          <p class="eyebrow">// 04 — SELECTED WORK</p>
          <h2 id="projects-title">Projects that speak<span class="accent">.</span></h2>
        </div>
        <p>A closer look at the work</p>
      </div>
      
      @if (projectsState(); as state) {
        @if (state.status === 'loading') {
          <p role="status">Loading projects…</p>
        }
        @else if (state.status === 'error') {
          <div>
            <p role="alert">{{ state.message }}</p>
            <button class="button secondary" type="button" (click)="loadProjects()">Retry projects</button>
          </div>
        }
        @else if (!state.data.length) {
          <p class="muted">No projects available yet.</p>
        }
        @else {
          <ul class="project-grid">
            @for (project of state.data; track project.slug) {
              <li class="reveal-on-scroll">
                <article class="project-card">
                  <div class="editor-bar">
                    <span class="dots" aria-hidden="true">
                      <i></i><i></i><i></i>
                    </span>
                    <span>{{ project.slug }}.project</span>
                    <span aria-hidden="true">↗</span>
                  </div>
                  <div class="card-body">
                    <p class="card-index">// PROJECT</p>
                    @if (project.isDemo) {
                      <p class="demo-badge">Fictional demo</p>
                    }
                    <h3>{{ project.title }}</h3>
                    <p class="card-summary">{{ project.summary }}</p>
                    @if (project.technologies.length) {
                      <ul class="tags" aria-label="Technologies">
                        @for (tech of project.technologies; track $index) {
                          <li>{{ tech }}</li>
                        }
                      </ul>
                    }
                    <a class="project-link" [routerLink]="['/projects', project.slug]">
                      View project <span class="sr-only">: {{ project.title }}</span>
                      <span aria-hidden="true"> ↗</span>
                    </a>
                  </div>
                </article>
              </li>
            }
          </ul>
        }
      }
    </section>

    <section class="section contact" id="contact" aria-labelledby="contact-title">
      <div class="reveal-on-scroll">
        <p class="eyebrow">// 05 — CONTACT</p>
        <h2 id="contact-title">Get in touch<span class="accent">.</span></h2>
        
        @if (portfolioState(); as state) {
          @if (state.status === 'ready') {
            @if (email(state.data.profile.contactEmail); as address) {
              <a class="button primary" [href]="address">
                Email {{ state.data.profile.displayName }} <span aria-hidden="true">↗</span>
              </a>
            } @else {
              <p class="muted">Email contact is not available.</p>
            }
            <ul class="social-links">
              @for (link of state.data.links; track $index) {
                @if (safeUrl(link.url); as url) {
                  <li>
                    <a [href]="url" target="_blank" rel="noopener noreferrer">
                      {{ link.label }} <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                }
              }
            </ul>
          } @else {
            <p class="muted">Contact information is unavailable.</p>
          }
        }
      </div>
    </section>
  </div>
  `
})
export class HomeComponent implements OnInit, OnDestroy {
  private readonly api = inject(PortfolioApi);
  private readonly destroyRef = inject(DestroyRef);
  private observer?: IntersectionObserver;
  
  readonly portfolioState = signal<State<Portfolio>>({ status: 'loading' });
  readonly projectsState = signal<State<Project[]>>({ status: 'loading' });
  readonly safeUrl = safeHttpsUrl;
  readonly email = safeEmail;

  constructor() {
    this.loadPortfolio();
    this.loadProjects();
  }

  ngOnInit(): void {
    this.setupScrollReveal();
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  loadPortfolio(): void {
    this.portfolioState.set({ status: 'loading' });
    this.api.portfolio().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: data => this.portfolioState.set({ status: 'ready', data }),
      error: err => this.portfolioState.set({ status: 'error', message: errorMessage(err, 'Portfolio') })
    });
  }

  loadProjects(): void {
    this.projectsState.set({ status: 'loading' });
    this.api.projects().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: data => this.projectsState.set({ status: 'ready', data }),
      error: err => this.projectsState.set({ status: 'error', message: errorMessage(err, 'Projects') })
    });
  }

  getSkillsCount(portfolio: Portfolio): string {
    return portfolio.skills.length > 0 ? portfolio.skills.length.toString() : '—';
  }

  getProjectsCount(): string {
    const state = this.projectsState();
    return state.status === 'ready' && state.data.length > 0 ? state.data.length.toString() : '—';
  }

  getExperienceCount(portfolio: Portfolio): string {
    return portfolio.experience.length > 0 ? portfolio.experience.length.toString() : '—';
  }

  private setupScrollReveal(): void {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const options = {
      root: null,
      rootMargin: '0px 0px -100px 0px',
      threshold: 0.1
    };

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          this.observer?.unobserve(entry.target);
        }
      });
    }, options);

    setTimeout(() => {
      const elements = document.querySelectorAll('.reveal-on-scroll');
      elements.forEach(el => this.observer?.observe(el));
    }, 100);
  }
}

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
  <div class="wrap detail">
    <a class="back-link" routerLink="/" fragment="projects">← Back to projects</a>
    
    @if (state(); as current) {
      @if (current.status === 'loading') {
        <p role="status">Loading project…</p>
      }
      @else if (current.status === 'error') {
        <h1>Project</h1>
        <p role="alert">{{ current.message }}</p>
        <button class="button secondary" type="button" (click)="retry()">Retry project</button>
      }
      @else {
        <article>
          <p class="eyebrow">// PROJECT DETAILS</p>
          @if (current.data.isDemo) {
            <p class="demo-badge">Fictional demo</p>
          }
          <h1><span>{{ current.data.title }}</span><span class="accent">.</span></h1>
          <p class="hero-headline">{{ current.data.summary }}</p>
          
          <div class="detail-panel">
            <div class="editor-bar">
              <span class="dots" aria-hidden="true">
                <i></i><i></i><i></i>
              </span>
              <span>{{ current.data.slug }}.project</span>
            </div>
            <div class="detail-content">
              @if (current.data.description !== null) {
                <h2>About this project</h2>
                <p class="description">{{ current.data.description }}</p>
              }
              @if (current.data.technologies.length) {
                <h2>Technologies</h2>
                <ul class="tags">
                  @for (tech of current.data.technologies; track $index) {
                    <li>{{ tech }}</li>
                  }
                </ul>
              }
              <div class="actions">
                @if (safeUrl(current.data.liveUrl); as url) {
                  <a class="button primary" [href]="url" target="_blank" rel="noopener noreferrer">
                    Live project ↗
                  </a>
                }
                @if (safeUrl(current.data.sourceUrl); as url) {
                  <a class="button secondary" [href]="url" target="_blank" rel="noopener noreferrer">
                    Source code ↗
                  </a>
                }
              </div>
            </div>
          </div>
        </article>
      }
    }
  </div>
  `
})
export class ProjectDetailComponent implements OnDestroy {
  private readonly api = inject(PortfolioApi);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private request?: Subscription;
  private slug = '';
  
  readonly state = signal<State<ProjectDetail>>({ status: 'loading' });
  readonly safeUrl = safeHttpsUrl;

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      this.slug = params.get('slug') ?? '';
      this.load();
    });
  }

  ngOnDestroy(): void {
    this.request?.unsubscribe();
  }

  retry(): void {
    this.load();
  }

  private load(): void {
    this.request?.unsubscribe();
    this.state.set({ status: 'loading' });
    this.request = this.api.project(this.slug).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: data => this.state.set({ status: 'ready', data }),
      error: err => this.state.set({ status: 'error', message: errorMessage(err, 'Project') })
    });
  }
}

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
  <div class="wrap detail">
    <p class="eyebrow">// 404</p>
    <h1>Page not found<span class="accent">.</span></h1>
    <p>The requested page does not exist.</p>
    <a class="button secondary" routerLink="/">Back to home</a>
  </div>
  `
})
export class NotFoundComponent {}

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'projects/:slug', component: ProjectDetailComponent },
  { path: '**', component: NotFoundComponent }
];