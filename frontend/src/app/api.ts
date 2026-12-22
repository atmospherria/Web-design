import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of, startWith } from 'rxjs';

export interface Profile { displayName: string; headline: string | null; bio: string | null; contactEmail: string | null; }
export interface PortfolioLink { label: string; url: string; }
export interface Skill { id: string; name: string; category: string; }
export interface Experience { id: string; company: string; roleTitle: string; summary: string; startDate: string; endDate: string | null; }
export interface Portfolio { profile: Profile; links: PortfolioLink[]; skills: Skill[]; experience: Experience[]; }
export interface Project { slug: string; title: string; summary: string; isDemo: boolean; technologies: string[]; }
export interface ProjectDetail extends Project { description: string; liveUrl: string | null; sourceUrl: string | null; }
export type LoadState<T> = { status: 'loading' } | { status: 'error'; notFound: boolean } | { status: 'success'; data: T };

@Injectable({ providedIn: 'root' })
export class PortfolioApi {
  private readonly http = inject(HttpClient);
  portfolio(): Observable<Portfolio> { return this.http.get<Portfolio>('/api/v1/portfolio'); }
  projects(): Observable<Project[]> { return this.http.get<Project[]>('/api/v1/projects'); }
  project(slug: string): Observable<ProjectDetail> { return this.http.get<ProjectDetail>(`/api/v1/projects/${encodeURIComponent(slug)}`); }
}

export function load<T>(request: Observable<T>): Observable<LoadState<T>> {
  return request.pipe(
    map(data => ({ status: 'success', data }) as LoadState<T>),
    catchError((error: unknown) => of<LoadState<T>>({ status: 'error', notFound: typeof error === 'object' && error !== null && 'status' in error && error.status === 404 })),
    startWith({ status: 'loading' } as LoadState<T>)
  );
}

// Only absolute HTTP(S) links are rendered. Angular also sanitizes bound URLs.
export function webUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return (url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

export function emailUrl(value: string | null): string | null {
  return value && /^[a-zA-Z0-9.!$'*+\/=_`{|}~-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value) ? `mailto:${encodeURIComponent(value).replace('%40', '@')}` : null;
}
