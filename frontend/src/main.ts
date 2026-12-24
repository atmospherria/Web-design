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
          let offsetHeight = FALLBACK_HEIGHT;

          if (typeof document !== 'undefined') {
            const headerElement = document.querySelector('.site-header') as HTMLElement;
            if (headerElement) {
              const measuredHeight = headerElement.offsetHeight;
              if (measuredHeight > 0) {
                offsetHeight = measuredHeight + GAP;
              }
            }
          }

          viewportScroller.setOffset([0, offsetHeight]);
        };
      },
      deps: [ViewportScroller],
      multi: true
    }
  ]
}).catch((error: unknown) => console.error('Application failed to start', error));