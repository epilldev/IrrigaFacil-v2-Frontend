import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Mensagens } from '../../compartilhado/mensagens';
import { Api } from '../../nucleo/api';
import { DetalheHortaAdmin, HortaAdmin } from '../../nucleo/modelos';
import { Operacao, usarDados } from '../../nucleo/operacao';
import { ICONES_EVENTO } from '../../utils/formatos';
import { normalizarTexto } from '../../utils/texto';

/**
 * Painel do administrador.
 *
 * Apresenta todas as hortas cadastradas, permite consultar
 * suas atividades, bloquear o acesso e redefinir senhas.
 */
@Component({
  selector: 'app-administracao',
  imports: [DatePipe, Mensagens],
  templateUrl: './administracao.html',
})
export class Administracao {
  private readonly api = inject(Api);

  readonly icones = ICONES_EVENTO;
  readonly operacao = new Operacao();
  readonly dados = usarDados(() => this.api.obterPainelAdmin());
  readonly termoPesquisa = signal('');
  readonly detalhe = signal<DetalheHortaAdmin | null>(null);

  /** Senha temporária recém-gerada. Não pode ser consultada novamente. */
  readonly senhaTemporaria = signal<{ horta: HortaAdmin; senha: string } | null>(null);

  /** Filtra as hortas por nome, localização, responsável ou e-mail. */
  readonly hortasFiltradas = computed(() => {
    const termo = normalizarTexto(this.termoPesquisa().trim());
    return (this.dados.valor()?.hortas ?? []).filter((horta) =>
      [horta.nome, horta.localizacao, horta.responsavel, horta.email].some((texto) =>
        normalizarTexto(texto).includes(termo),
      ),
    );
  });

  async abrir(horta: HortaAdmin): Promise<void> {
    await this.operacao.executar(async () =>
      this.detalhe.set(await this.api.obterHortaAdmin(horta.id)),
    );
  }

  async alternarSituacao(horta: HortaAdmin): Promise<void> {
    const pergunta = horta.ativa
      ? `Desativar a horta "${horta.nome}"? O acesso será bloqueado e a irrigação, encerrada.`
      : `Reativar a horta "${horta.nome}"?`;
    if (!confirm(pergunta)) return;

    const concluida = await this.operacao.executar(
      () => this.api.definirSituacaoHorta(horta.id, !horta.ativa),
      horta.ativa ? 'Horta desativada.' : 'Horta reativada.',
    );
    if (concluida) await this.dados.carregar();
  }

  async redefinirSenha(horta: HortaAdmin): Promise<void> {
    if (!confirm(`Gerar uma nova senha para ${horta.responsavel}? A atual deixará de funcionar.`))
      return;
    this.senhaTemporaria.set(null);
    await this.operacao.executar(async () => {
      const { senha } = await this.api.redefinirSenha(horta.id);
      this.senhaTemporaria.set({ horta, senha });
    });
  }
}
