import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterOutlet, Routes } from '@angular/router';
import { BehaviorSubject, combineLatest, map, switchMap } from 'rxjs';
import { emailUrl, load, PortfolioApi, PortfolioLink, webUrl } from './api';

@Component({
  selector: 'app-root', standalone: true, imports: [RouterLink, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip" href="#main">Skip to content</a>
    <header class="site-header"><div class="shell header-inner">
      <a class="brand" routerLink="/" aria-label="Viktoriia Safonova, home">VS<span> / PORTFOLIO</span></a>
      <nav aria-label="Main navigation">
        <a routerLink="/" fragment="about">About</a><a routerLink="/" fragment="skills">Skills</a><a routerLink="/" fragment="projects">Projects</a><a routerLink="/" fragment="contact">Contact</a>
      </nav>
    </div></header>
    <main id="main" tabindex="-1"><router-outlet /></main>
    <footer class="shell footer"><span>Viktoriia Safonova (Piankova)</span><span>Portfolio / 01</span></footer>
  `
})
export class AppComponent {}

@Component({
  standalone: true, imports: [AsyncPipe, NgIf, NgFor, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html'
})
export class HomeComponent {
  private readonly api = inject(PortfolioApi);
  private readonly portfolioRetry = new BehaviorSubject<void>(undefined);
  private readonly projectsRetry = new BehaviorSubject<void>(undefined);
  readonly portfolio$ = this.portfolioRetry.pipe(switchMap(() => load(this.api.portfolio())));
  readonly projects$ = this.projectsRetry.pipe(switchMap(() => load(this.api.projects())));
  readonly webUrl = webUrl;
  readonly emailUrl = emailUrl;
  hasWebLinks(links: PortfolioLink[]): boolean { return links.some(link => webUrl(link.url) !== null); }
  retryPortfolio(): void { this.portfolioRetry.next(); }
  retryProjects(): void { this.projectsRetry.next(); }
}

@Component({
  standalone: true, imports: [AsyncPipe, NgIf, NgFor, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './project.html'
})
export class ProjectComponent {
  private readonly api = inject(PortfolioApi);
  private readonly route = inject(ActivatedRoute);
  private readonly retry = new BehaviorSubject<void>(undefined);
  readonly project$ = combineLatest([this.route.paramMap.pipe(map(params => params.get('slug') ?? '')), this.retry]).pipe(
    switchMap(([slug]) => load(this.api.project(slug)))
  );
  readonly webUrl = webUrl;
  retryProject(): void { this.retry.next(); }
}

@Component({
  standalone: true, imports: [RouterLink], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<section class="shell section"><p class="eyebrow">404 / NOT FOUND</p><h1>Page not found.</h1><p>That page does not exist.</p><a class="button" routerLink="/">Return home <span aria-hidden="true">↗</span></a></section>`
})
export class NotFoundComponent {}

export const routes: Routes = [
  { path: '', component: HomeComponent, pathMatch: 'full' },
  { path: 'projects/:slug', component: ProjectComponent },
  { path: '**', component: NotFoundComponent }
];
