import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { providePrimeNG } from 'primeng/config';
import { HubPreset } from './core/theme/hub-theme.preset';

import { routes } from './app.routes';
import { provideHttpClient, withFetch } from '@angular/common/http';

import { registerLocaleData } from '@angular/common';
import localeEsEc from '@angular/common/locales/es-EC';

// 2. Registramos el español de Ecuador en Angular
registerLocaleData(localeEsEc, 'es-EC');

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient( withFetch()),
    { provide: LOCALE_ID, useValue: 'es-EC' },
    providePrimeNG({
      theme: {
        preset: HubPreset
      }
    })
  ]
};
