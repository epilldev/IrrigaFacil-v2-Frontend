
import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners
} from '@angular/core';

import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

/**
 * Configuração global da aplicação IrrigaFácil 2.0.
 *
 * Centraliza os provedores necessários para o funcionamento
 * da aplicação, incluindo o sistema de navegação do Angular.
 */
export const appConfig: ApplicationConfig = {
  providers: [

    // Captura erros globais ocorridos durante a execução da aplicação.
    provideBrowserGlobalErrorListeners(),

    // Registra as rotas para permitir a navegação entre as funcionalidades.
    provideRouter(routes)

  ]
};
