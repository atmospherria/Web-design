import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { APP_INITIALIZER } from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { AppComponent, routes } from './app/app';

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(), 
    provideRouter(
      routes, 
      withInMemoryScrolling({ 
        anchorScrolling: 'enabled', 
        scrollPositionRestoration: 'enabled' 
      }),
      withViewTransitions({ skipInitialTransition: true })
    ),
    {
      provide: APP_INITIALIZER,
      useFactory: (viewportScroller: ViewportScroller) => {
        return () => {
          const GAP = 8;
          const FALLBACK_HEIGHT = 64;

          viewportScroller.setOffset((): [number, number] => {
            if (typeof document === 'undefined') {
              return [0, FALLBACK_HEIGHT];
            }

            const headerElement = document.querySelector('.site-header') as HTMLElement;
            if (!headerElement) {
              return [0, FALLBACK_HEIGHT];
            }

            const computedStyle = window.getComputedStyle(headerElement);
            const position = computedStyle.position;
            const isSticky = position === 'sticky' || position === 'fixed';

            if (!isSticky) {
              return [0, FALLBACK_HEIGHT];
            }

            const measuredHeight = headerElement.offsetHeight;
            if (measuredHeight > 0) {
              return [0, measuredHeight + GAP];
            }

            return [0, FALLBACK_HEIGHT];
          });
        };
      },
      deps: [ViewportScroller],
      multi: true
    }
  ]
}).catch((error: unknown) => console.error('Application failed to start', error));