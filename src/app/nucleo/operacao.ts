import { HttpErrorResponse } from '@angular/common/http';
import { effect, inject, signal, untracked } from '@angular/core';
import { Sessao } from './sessao';

/** Converte uma falha da API em uma mensagem para o usuário. */
export function mensagemDeErro(erro: unknown): string {
  if (!(erro instanceof HttpErrorResponse)) return 'Ocorreu um erro inesperado.';
  if (erro.status === 0 || erro.status === 502 || erro.status === 504)
    return 'Não foi possível conectar ao servidor.';
  if (erro.status === 401 && !erro.error?.detail) return 'Sua sessão expirou. Entre novamente.';
  if (erro.status === 429) return 'Muitas tentativas. Aguarde um minuto e tente novamente.';

  const validacoes = Object.values((erro.error?.errors ?? {}) as Record<string, string[]>).flat();
  return validacoes[0] ?? erro.error?.detail ?? 'Não foi possível concluir a operação.';
}

/** Acompanha uma ação do usuário: andamento, erro e confirmação. */
export class Operacao {
  readonly ocupado = signal(false);
  readonly erro = signal('');
  readonly sucesso = signal('');

  /** Executa a ação e informa se ela foi concluída. Ignora cliques repetidos. */
  async executar(acao: () => Promise<unknown>, sucesso = ''): Promise<boolean> {
    if (this.ocupado()) return false;
    this.ocupado.set(true);
    this.limpar();
    try {
      await acao();
      this.sucesso.set(sucesso);
      return true;
    } catch (erro) {
      this.erro.set(mensagemDeErro(erro));
      return false;
    } finally {
      this.ocupado.set(false);
    }
  }

  limpar(): void {
    this.erro.set('');
    this.sucesso.set('');
  }
}

/** Dados de uma página, com descarte de respostas que chegam fora de ordem. */
export class Dados<T> {
  readonly valor = signal<T | null>(null);
  readonly erro = signal('');
  private versao = 0;

  constructor(private readonly buscar: () => Promise<T>) {}

  async carregar(): Promise<void> {
    const versao = ++this.versao;
    try {
      const valor = await this.buscar();
      if (versao !== this.versao) return;
      this.valor.set(valor);
      this.erro.set('');
    } catch (erro) {
      if (versao === this.versao) this.erro.set(mensagemDeErro(erro));
    }
  }

  /** Aplica um valor já conhecido, cancelando buscas em andamento. */
  definir(valor: T): void {
    this.versao++;
    this.valor.set(valor);
    this.erro.set('');
  }
}

/**
 * Carrega os dados e os atualiza no intervalo escolhido em Configurações.
 * Deve ser chamada na criação de um componente.
 */
export function usarDados<T>(buscar: () => Promise<T>): Dados<T> {
  const sessao = inject(Sessao);
  const dados = new Dados(buscar);

  effect((aoLimpar) => {
    const configuracao = sessao.configuracao();
    untracked(() => void dados.carregar());

    if (configuracao && !configuracao.atualizacaoAutomatica) return;
    const segundos = configuracao?.intervaloAtualizacaoSegundos ?? 30;
    const temporizador = setInterval(() => {
      if (!document.hidden) void dados.carregar();
    }, segundos * 1000);
    aoLimpar(() => clearInterval(temporizador));
  });

  return dados;
}
