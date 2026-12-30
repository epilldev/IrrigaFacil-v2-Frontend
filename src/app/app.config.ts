
import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import localePt from '@angular/common/locales/pt';
import {
  ApplicationConfig,
  inject,
  LOCALE_ID,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners
} from '@angular/core';

import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { interceptadorSessao } from './nucleo/acesso';
import { Sessao } from './nucleo/sessao';

registerLocaleData(localePt);

/**
 * Configuração global da aplicação IrrigaFácil 2.0.
 *
 * Centraliza os provedores necessários para o funcionamento
 * da aplicação, incluindo navegação, API e sessão.
 */
export const appConfig: ApplicationConfig = {
  providers: [

    // Captura erros globais ocorridos durante a execução da aplicação.
    provideBrowserGlobalErrorListeners(),

    // Apresenta datas e números no padrão brasileiro.
    { provide: LOCALE_ID, useValue: 'pt-BR' },

    provideHttpClient(withInterceptors([interceptadorSessao])),

    // Recupera a sessão antes da primeira navegação.
    provideAppInitializer(() => inject(Sessao).carregar()),

    // Registra as rotas para permitir a navegação entre as funcionalidades.
    provideRouter(routes)

  ]
};
