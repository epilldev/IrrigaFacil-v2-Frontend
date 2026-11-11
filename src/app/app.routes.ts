
import { Routes } from '@angular/router';

/**
 * Centraliza as rotas de navegação do IrrigaFácil 2.0.
 *
 * Cada funcionalidade possui sua própria página.
 * O carregamento sob demanda (lazy loading) evita carregar
 * todas as páginas logo na inicialização da aplicação.
 */
export const routes: Routes = [
  {
    // Redireciona a rota inicial para o painel principal.
    path: '',
    redirectTo: 'painel',
    pathMatch: 'full'
  },
  {
    path: 'painel',
    loadComponent: () =>
      import('./funcionalidades/painel/painel')
        .then(componente => componente.Painel)
  },
  {
    path: 'plantas',
    loadComponent: () =>
      import('./funcionalidades/plantas/plantas')
        .then(componente => componente.Plantas)
  },
  {
    path: 'irrigacao',
    loadComponent: () =>
      import('./funcionalidades/irrigacao/irrigacao')
        .then(componente => componente.Irrigacao)
  },
  {
    path: 'sensores',
    loadComponent: () =>
      import('./funcionalidades/sensores/sensores')
        .then(componente => componente.Sensores)
  },
  {
    path: 'historico',
    loadComponent: () =>
      import('./funcionalidades/historico/historico')
        .then(componente => componente.Historico)
  },
  {
    path: 'configuracoes',
    loadComponent: () =>
      import('./funcionalidades/configuracoes/configuracoes')
        .then(componente => componente.Configuracoes)
  },
  {
    // Qualquer endereço não reconhecido retorna ao painel.
    path: '**',
    redirectTo: 'painel'
  }
];
