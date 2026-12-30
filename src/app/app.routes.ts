
import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { exigirPerfil, somenteVisitante } from './nucleo/acesso';
import { Sessao } from './nucleo/sessao';

/** Direciona para a página inicial do perfil autenticado. */
const irParaInicio = () => inject(Sessao).paginaInicial();

/**
 * Centraliza as rotas de navegação do IrrigaFácil 2.0.
 *
 * Cada funcionalidade possui sua própria página.
 * O carregamento sob demanda (lazy loading) evita carregar
 * todas as páginas logo na inicialização da aplicação.
 */
export const routes: Routes = [
  {
    path: '',
    redirectTo: irParaInicio,
    pathMatch: 'full'
  },
  {
    path: 'entrar',
    title: 'Entrar | IrrigaFácil',
    canActivate: [somenteVisitante],
    loadComponent: () =>
      import('./funcionalidades/acesso/entrar')
        .then(componente => componente.Entrar)
  },
  {
    path: 'cadastro',
    title: 'Cadastrar horta | IrrigaFácil',
    canActivate: [somenteVisitante],
    loadComponent: () =>
      import('./funcionalidades/acesso/cadastro')
        .then(componente => componente.CadastroHorta)
  },
  {
    // Páginas da horta, disponíveis somente para o produtor.
    path: '',
    canActivateChild: [exigirPerfil('Produtor')],
    children: [
      {
        path: 'painel',
        title: 'Dashboard | IrrigaFácil',
        loadComponent: () =>
          import('./funcionalidades/painel/painel')
            .then(componente => componente.Painel)
      },
      {
        path: 'plantas',
        title: 'Minhas plantas | IrrigaFácil',
        loadComponent: () =>
          import('./funcionalidades/plantas/plantas')
            .then(componente => componente.Plantas)
      },
      {
        path: 'irrigacao',
        title: 'Irrigação | IrrigaFácil',
        loadComponent: () =>
          import('./funcionalidades/irrigacao/irrigacao')
            .then(componente => componente.Irrigacao)
      },
      {
        path: 'sensores',
        title: 'Sensores | IrrigaFácil',
        loadComponent: () =>
          import('./funcionalidades/sensores/sensores')
            .then(componente => componente.Sensores)
      },
      {
        path: 'historico',
        title: 'Histórico | IrrigaFácil',
        loadComponent: () =>
          import('./funcionalidades/historico/historico')
            .then(componente => componente.Historico)
      },
      {
        path: 'configuracoes',
        title: 'Configurações | IrrigaFácil',
        loadComponent: () =>
          import('./funcionalidades/configuracoes/configuracoes')
            .then(componente => componente.Configuracoes)
      }
    ]
  },
  {
    path: 'administracao',
    title: 'Administração | IrrigaFácil',
    canActivate: [exigirPerfil('Administrador')],
    loadComponent: () =>
      import('./funcionalidades/administracao/administracao')
        .then(componente => componente.Administracao)
  },
  {
    // Qualquer endereço não reconhecido retorna à página inicial.
    path: '**',
    redirectTo: irParaInicio
  }
];
