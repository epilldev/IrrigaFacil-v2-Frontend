import { Component, inject } from '@angular/core';
import {
  Router,
  RouterOutlet,
  RouterLink,
  RouterLinkActive
} from '@angular/router';
import { Mensagens } from './compartilhado/mensagens';
import { Operacao } from './nucleo/operacao';
import { Sessao } from './nucleo/sessao';

/**
 * Componente raiz da aplicação.
 * Mantém o layout compartilhado e disponibiliza
 * a área de renderização das rotas.
 */
@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    Mensagens
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  private readonly sessao = inject(Sessao);
  private readonly router = inject(Router);

  readonly usuario = this.sessao.usuario;
  readonly operacao = new Operacao();

  /** Itens do menu do produtor. */
  readonly menu = [
    { rota: '/painel', icone: '▦', nome: 'Dashboard' },
    { rota: '/plantas', icone: '🌿', nome: 'Minhas plantas' },
    { rota: '/irrigacao', icone: '💧', nome: 'Irrigação' },
    { rota: '/sensores', icone: '◉', nome: 'Sensores' },
    { rota: '/historico', icone: '▤', nome: 'Histórico' }
  ];

  /** Encerra a sessão e volta à tela de acesso. */
  async sair(): Promise<void> {
    if (await this.operacao.executar(() => this.sessao.sair())) {
      await this.router.navigateByUrl('/entrar');
    }
  }
}
