import { computed, inject, Injectable, signal } from '@angular/core';
import { Api } from './api';
import { Configuracao, DadosSessao } from './modelos';

/** Mantém os dados do usuário autenticado durante o uso da aplicação. */
@Injectable({ providedIn: 'root' })
export class Sessao {
  private readonly api = inject(Api);
  private readonly dados = signal<DadosSessao | null>(null);

  readonly usuario = this.dados.asReadonly();
  readonly configuracao = computed(() => this.dados()?.configuracao ?? null);
  readonly unidade = computed(() => this.configuracao()?.unidadeTemperatura ?? 'Celsius');

  /** Página inicial de acordo com o perfil. */
  readonly paginaInicial = computed(() => {
    const usuario = this.dados();
    if (!usuario) return '/entrar';
    return usuario.perfil === 'Administrador' ? '/administracao' : '/painel';
  });

  /** Recupera a sessão existente. Sem conexão, a aplicação abre na tela de acesso. */
  async carregar(): Promise<void> {
    try {
      this.definir(await this.api.obterSessao());
    } catch {
      this.definir(null);
    }
  }

  definir(dados: DadosSessao | null): void {
    this.dados.set(dados);
  }

  definirConfiguracao(configuracao: Configuracao): void {
    this.dados.update((dados) => dados && { ...dados, configuracao });
  }

  async sair(): Promise<void> {
    await this.api.sair();
    this.definir(null);
  }
}
