import { Component, DestroyRef, ElementRef, HostListener, inject, OnDestroy, OnInit, QueryList, signal, ViewChildren } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterOutlet, type Routes } from '@angular/router';
import { ViewportScroller } from '@angular/common';
import { filter, fromEvent, Subscription, throttleTime } from 'rxjs';
import { PortfolioApi, errorMessage, safeEmail, safeHttpsUrl, type Portfolio, type Project, type ProjectDetail } from './api';

type State<T> = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: T };

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  template: `
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header" [class.scrolled]="isCompact()" [class.menu-open]="menuOpen()">
      <div class="header-inner">
        <div class="brand">
          <div class="logo-badge">
            <img src="assets/portfolio/svg/logo-badge.svg" alt="Portfolio logo" />
          </div>
        </div>
        
        <nav class="nav" id="primary-nav" aria-label="Primary navigation">
          <a routerLink="/" fragment="" 
             (click)="navigateToSection(''); menuOpen.set(false)" 
             [attr.aria-current]="activeSection() === 'home' ? 'page' : null"
             class="nav-item">
            <svg class="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <polyline points="9 22 9 12 15 12 15 22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>Home</span>
          </a>
          <a routerLink="/" fragment="about" 
             (click)="navigateToSection('about'); menuOpen.set(false)"
             [attr.aria-current]="activeSection() === 'about' ? 'page' : null"
             class="nav-item">
            <svg class="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="12" cy="7" r="4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>About</span>
          </a>
          <a routerLink="/" fragment="skills" 
             (click)="navigateToSection('skills'); menuOpen.set(false)"
             [attr.aria-current]="activeSection() === 'skills' ? 'page' : null"
             class="nav-item">
            <svg class="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
              <polyline points="16 18 22 12 16 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <polyline points="8 6 2 12 8 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>Skills</span>
          </a>
          <a routerLink="/" fragment="projects" 
             (click)="navigateToSection('projects'); menuOpen.set(false)"
             [attr.aria-current]="activeSection() === 'projects' ? 'page' : null"
             class="nav-item">
            <svg class="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <rect x="14" y="3" width="7" height="7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <rect x="14" y="14" width="7" height="7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <rect x="3" y="14" width="7" height="7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>Projects</span>
          </a>
          <a routerLink="/" fragment="contact" 
             (click)="navigateToSection('contact'); menuOpen.set(false)"
             [attr.aria-current]="activeSection() === 'contact' ? 'page' : null"
             class="nav-item">
            <svg class="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <polyline points="22,6 12,13 2,6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>Contact</span>
          </a>
        </nav>

        <div class="online-status">
          <span class="status-dot" aria-hidden="true"></span>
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
        <a routerLink="/" fragment="projects" (click)="navigateToSection('projects')">Back to projects ↑</a>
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
  private routerSub?: Subscription;
  private observer?: IntersectionObserver;
  private menuToggleRef?: HTMLButtonElement;
  private destroyRef = inject(DestroyRef);
  private router = inject(Router);
  private viewportScroller = inject(ViewportScroller);
  private prefersReducedMotion = false;

  @ViewChildren('menuToggle') menuToggleQuery!: QueryList<ElementRef<HTMLButtonElement>>;

  ngOnInit(): void {
    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.scrollSub = fromEvent(window, 'scroll')
      .pipe(throttleTime(100), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.isCompact.set(window.scrollY > 100);
      });

    this.routerSub = this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        const url = this.router.url;
        if (url.startsWith('/projects/')) {
          this.activeSection.set('projects');
        } else {
          this.setupScrollSpy();
        }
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

  navigateToSection(fragment: string): void {
    if (!fragment) {
      if (this.prefersReducedMotion) {
        window.scrollTo({ top: 0 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      setTimeout(() => {
        this.viewportScroller.scrollToAnchor(fragment);
      }, 0);
    }
  }

  private setupScrollSpy(): void {
    this.observer?.disconnect();

    const options = {
      root: null,
      rootMargin: '-80px 0px -60% 0px',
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

    const checkAndObserve = () => {
      const sections = document.querySelectorAll('section[id], .hero[id]');
      if (sections.length > 0) {
        sections.forEach(section => this.observer?.observe(section));
      } else {
        setTimeout(checkAndObserve, 200);
      }
    };

    setTimeout(checkAndObserve, 100);
  }
}

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
  <section class="hero" id="home" aria-labelledby="hero-title">
    <div class="wrap">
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
          <div class="hero-copy animate-hero-copy">
            <p class="owner-name">{{ state.data.profile.displayName || '—' }}</p>
            <h1 id="hero-title" class="hero-headline">
              <span class="line">FROM BLUEPRINT</span>
              <span class="line accent-line"><em>TO BROWSER</em></span>
              <span class="line">WITH PURPOSE<span class="accent">.</span></span>
            </h1>
            <p class="hero-subline">Clear interfaces, careful engineering, and attention to the details people use.</p>
            
            <p class="hero-bio">{{ state.data.profile.bio || 'Bio coming soon.' }}</p>
            
            <div class="actions">
              <a class="button primary" routerLink="/" fragment="projects" (click)="scrollToSection('projects')">
                Explore projects <span aria-hidden="true">↗</span>
              </a>
              <a class="button secondary" routerLink="/" fragment="contact" (click)="scrollToSection('contact')">
                Get in touch <span aria-hidden="true">↗</span>
              </a>
            </div>

            <div class="hero-features">
              <div class="feature-item">
                <svg class="feature-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <use href="assets/portfolio/svg/feature-icons.svg#icon-lightning"/>
                </svg>
                <span>Fast & Scalable</span>
              </div>
              <div class="feature-item">
                <svg class="feature-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <use href="assets/portfolio/svg/feature-icons.svg#icon-shield"/>
                </svg>
                <span>Clean & Secure</span>
              </div>
              <div class="feature-item">
                <svg class="feature-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <use href="assets/portfolio/svg/feature-icons.svg#icon-stack"/>
                </svg>
                <span>Modern Stack</span>
              </div>
              <div class="feature-item">
                <svg class="feature-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <use href="assets/portfolio/svg/feature-icons.svg#icon-people"/>
                </svg>
                <span>Client Focused</span>
              </div>
            </div>
          </div>

          <div class="hero-visual animate-hero-visual">
            <img src="assets/portfolio/svg/devices-combined.svg" alt="Responsive device mockups" class="devices-combined" />
            
            <div class="terminal-window floating-element">
              <div class="terminal-overlay" aria-label="Terminal preview">
                <div class="terminal-header">
                  <span class="terminal-dots" aria-hidden="true">
                    <i></i><i></i><i></i>
                  </span>
                  <span class="terminal-title">~/portfolio</span>
                </div>
                <div class="terminal-body">
                  <p><span class="prompt">$</span> cat preview.txt</p>
                  <p class="output terminal-text">Modern web applications with clean architecture</p>
                  <p class="output accent">◆</p>
                </div>
              </div>
            </div>
          </div>
        }
      }
    </div>
  </section>

  <div class="wrap">
    <section class="section about-section" id="about" aria-labelledby="about-title">
      <div class="section-heading revealed">
        <div>
          <p class="eyebrow">// 01 — OVERVIEW</p>
          <h2 id="about-title">About<span class="accent">.</span></h2>
        </div>
        <p>Quick stats at a glance</p>
      </div>
      
      @if (portfolioState(); as state) {
        <div class="stat-tiles revealed">
          <div class="stat-tile">
            <div class="stat-value">{{ getSkillsCount(state) }}</div>
            <div class="stat-label">Skills</div>
          </div>
          <div class="stat-tile">
            <div class="stat-value">{{ getProjectsCount() }}</div>
            <div class="stat-label">Projects</div>
          </div>
          <div class="stat-tile">
            <div class="stat-value">{{ getExperienceCount(state) }}</div>
            <div class="stat-label">Experience</div>
          </div>
          <div class="stat-tile">
            <div class="stat-value">{{ getLinksCount(state) }}</div>
            <div class="stat-label">Links</div>
          </div>
        </div>

        @if (state.status === 'ready') {
          <div class="detail-panel reveal-on-scroll">
            <div class="editor-bar">
              <span class="dots" aria-hidden="true">
                <i></i><i></i><i></i>
              </span>
              <span>profile.json</span>
            </div>
            <div class="detail-content code-pane">
              <pre><code>{{'{'}}"displayName": "{{ state.data.profile.displayName || 'Not set' }}",
"headline": "{{ state.data.profile.headline || 'Not set' }}",
"bio": "{{ state.data.profile.bio || 'Not set' }}",
"contactEmail": "{{ state.data.profile.contactEmail || 'Not set' }}"{{'}'}}</code></pre>
            </div>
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
            <div class="empty-state reveal-on-scroll">
              <p class="muted">No skills added yet. Check back soon.</p>
            </div>
          }
        }
      }
    </section>

    <section class="section" id="experience" aria-labelledby="experience-title">
      <div class="section-heading reveal-on-scroll">
        <div>
          <p class="eyebrow">// 03 — BACKGROUND</p>
          <h2 id="experience-title">Experience<span class="accent">.</span></h2>
        </div>
      </div>
      
      @if (portfolioState(); as state) {
        @if (state.status === 'loading') {
          <p>Loading experience…</p>
        }
        @else if (state.status === 'error') {
          <p>Experience unavailable. Please retry portfolio above.</p>
        }
        @else {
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
            <div class="empty-state reveal-on-scroll">
              <p class="muted">No experience entries added yet. Check back soon.</p>
            </div>
          }
        }
      }
    </section>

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
          <div class="project-grid">
            <div class="project-card-skeleton">
              <div class="editor-bar">
                <span class="dots" aria-hidden="true">
                  <i></i><i></i><i></i>
                </span>
                <span>Loading…</span>
              </div>
              <div class="card-body">
                <p role="status">Loading projects…</p>
              </div>
            </div>
          </div>
        }
        @else if (state.status === 'error') {
          <div class="project-grid">
            <div class="project-card-skeleton">
              <div class="editor-bar">
                <span class="dots" aria-hidden="true">
                  <i></i><i></i><i></i>
                </span>
                <span>Error</span>
              </div>
              <div class="card-body">
                <p role="alert">{{ state.message }}</p>
                <button class="button secondary" type="button" (click)="loadProjects()">Retry projects</button>
              </div>
            </div>
          </div>
        }
        @else if (!state.data.length) {
          <div class="project-grid">
            <div class="project-card-skeleton empty-state">
              <div class="editor-bar">
                <span class="dots" aria-hidden="true">
                  <i></i><i></i><i></i>
                </span>
                <span>projects.json</span>
              </div>
              <div class="card-body">
                <p class="muted">No projects available yet. Check back soon.</p>
              </div>
            </div>
          </div>
        }
        @else {
          <ul class="project-grid">
            @for (project of state.data; track project.slug; let idx = $index) {
              <li class="reveal-on-scroll">
                <article class="project-card">
                  <img 
                    [src]="'assets/portfolio/svg/project-abstract-' + ((idx % 2) + 1) + '.svg'" 
                    alt="" 
                    class="project-artwork" 
                    aria-hidden="true" />
                  <div class="editor-bar">
                    <span class="dots" aria-hidden="true">
                      <i></i><i></i><i></i>
                    </span>
                    <span>{{ project.slug }}.project</span>
                    <span aria-hidden="true">↗</span>
                  </div>
                  <div class="code-snippet-metadata">
                    <code>slug: "{{ project.slug }}"</code>
                    @if (project.technologies.length) {
                      <code>tags: [{{ project.technologies.join(', ') }}]</code>
                    }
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

    <section class="section cta-section" id="cta" aria-labelledby="cta-title">
      <div class="reveal-on-scroll">
        <p class="eyebrow">// 05 — COLLABORATION</p>
        <h2 id="cta-title">Let's build together<span class="accent">.</span></h2>
        <p class="hero-subline">Have a project in mind? Let's discuss how we can bring your vision to life with modern, scalable solutions.</p>
        <div class="actions">
          <a class="button primary" routerLink="/" fragment="contact" (click)="scrollToSection('contact')">
            Start a conversation <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>

    <section class="section contact" id="contact" aria-labelledby="contact-title">
      <div class="reveal-on-scroll">
        <p class="eyebrow">// 06 — CONTACT</p>
        <h2 id="contact-title">Get in touch<span class="accent">.</span></h2>
        
        @if (portfolioState(); as state) {
          @if (state.status === 'ready') {
            @if (email(state.data.profile.contactEmail); as address) {
              <a class="button primary" [href]="address">
                Email {{ state.data.profile.displayName || 'me' }} <span aria-hidden="true">↗</span>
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
  private readonly viewportScroller = inject(ViewportScroller);
  private observer?: IntersectionObserver;
  private prefersReducedMotion = false;
  
  readonly portfolioState = signal<State<Portfolio>>({ status: 'loading' });
  readonly projectsState = signal<State<Project[]>>({ status: 'loading' });
  readonly safeUrl = safeHttpsUrl;
  readonly email = safeEmail;

  constructor() {
    this.loadPortfolio();
    this.loadProjects();
  }

  ngOnInit(): void {
    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

  scrollToSection(fragment: string): void {
    setTimeout(() => {
      this.viewportScroller.scrollToAnchor(fragment);
    }, 0);
  }

  getSkillsCount(state: State<Portfolio>): string {
    if (state.status === 'ready') {
      return state.data.skills.length > 0 ? state.data.skills.length.toString() : '—';
    }
    return '—';
  }

  getProjectsCount(): string {
    const state = this.projectsState();
    return state.status === 'ready' && state.data.length > 0 ? state.data.length.toString() : '—';
  }

  getExperienceCount(state: State<Portfolio>): string {
    if (state.status === 'ready') {
      return state.data.experience.length > 0 ? state.data.experience.length.toString() : '—';
    }
    return '—';
  }

  getLinksCount(state: State<Portfolio>): string {
    if (state.status === 'ready') {
      return state.data.links.length > 0 ? state.data.links.length.toString() : '—';
    }
    return '—';
  }

  private setupScrollReveal(): void {
    if (this.prefersReducedMotion) {
      const elements = document.querySelectorAll('.reveal-on-scroll');
      elements.forEach(el => el.classList.add('revealed'));
      return;
    }

    const options = {
      root: null,
      rootMargin: '0px 0px -100px 0px',
      threshold: 0.1
    };

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
        }
      });
    }, options);

    const observeElements = () => {
      const elements = document.querySelectorAll('.reveal-on-scroll');
      if (elements.length > 0) {
        elements.forEach(el => {
          el.classList.add('revealed');
          if (!this.prefersReducedMotion) {
            el.classList.remove('revealed');
            this.observer?.observe(el);
          }
        });
      } else {
        setTimeout(observeElements, 200);
      }
    };

    setTimeout(observeElements, 100);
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