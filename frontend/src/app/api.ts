import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';

export interface Portfolio {
  profile: { displayName: string; headline: string | null; bio: string | null; contactEmail: string | null };
  links: { label: string; url: string }[];
  skills: { id: number | string; name: string; category: string }[];
  experience: { id: number | string; company: string; roleTitle: string; summary: string; startDate: string; endDate: string | null }[];
}
export interface Project { slug: string; title: string; summary: string; isDemo: boolean; technologies: string[]; }
export interface ProjectDetail extends Project { description: string | null; liveUrl: string | null; sourceUrl: string | null; }

// Do not render destinations with a non-HTTPS scheme, embedded credentials or malformed syntax.
export function safeHttpsUrl(value: string | null | undefined): string | null {
  // Check the raw value before URL can normalize backslashes or discard controls.
  // .NET char.IsControl includes C0, DEL and C1 controls.
  if (!value || value !== value.trim() || /[\\\x00-\x1f\x7f-\x9f]/.test(value)) return null;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' && !!parsed.hostname && !parsed.username && !parsed.password ? parsed.href : null;
  } catch { return null; }
}

// Safe necessary-condition superset of backend PublicContent.Email, which also checks
// .NET MailAddress; all backend-accepted addresses satisfy this guard.
export function safeEmail(value: string | null | undefined): string | null {
  if (!value || value.length > 254 || !/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,}(?![\s\S])/.test(value)) return null;
  return 'mailto:' + encodeURIComponent(value);
}

export function errorMessage(error: unknown, resource: string): string {
  if (error instanceof HttpErrorResponse && error.status === 404) return `${resource} not found.`;
  return `${resource} is unavailable. Please try again.`;
}

@Injectable({ providedIn: 'root' })
export class PortfolioApi {
  private readonly http = inject(HttpClient);
  portfolio() { return this.http.get<Portfolio>('/api/v1/portfolio'); }
  projects() { return this.http.get<Project[]>('/api/v1/projects'); }
  project(slug: string) { return this.http.get<ProjectDetail>(`/api/v1/projects/${encodeURIComponent(slug)}`); }
}
