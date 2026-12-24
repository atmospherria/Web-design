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
          viewportScroller.setOffset([0, 72]);
        };
      },
      deps: [ViewportScroller],
      multi: true
    }
  ]
}).catch((error: unknown) => console.error('Application failed to start', error));