
import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Mensagens } from '../../compartilhado/mensagens';
import { Api } from '../../nucleo/api';
import { usarDados } from '../../nucleo/operacao';
import { Sessao } from '../../nucleo/sessao';
import { ICONES_EVENTO, MedidaPipe } from '../../utils/formatos';

/**
 * Componente responsável pela exibição do painel principal
 * do IrrigaFácil 2.0.
 *
 * Apresenta os indicadores gerais, monitoramento dos sensores,
 * situação da irrigação e atividades recentes.
 */
@Component({
  selector: 'app-painel',
  imports: [
    RouterLink,
    DatePipe,
    MedidaPipe,
    Mensagens
  ],
  templateUrl: './painel.html',
  styleUrl: './painel.scss',
})
export class Painel {
  private readonly api = inject(Api);
  private readonly sessao = inject(Sessao);

  readonly dados = usarDados(() => this.api.obterPainel());
  readonly usuario = this.sessao.usuario;
  readonly unidade = this.sessao.unidade;
  readonly icones = ICONES_EVENTO;

  /** Compara a umidade média com a faixa ideal média das plantas. */
  readonly nivelUmidade = computed(() => {
    const painel = this.dados.valor();
    if (!painel || painel.umidadeMedia === null) return 'Sem leituras atuais';
    if (painel.umidadeIdealMinima === null || painel.umidadeIdealMaxima === null)
      return 'Cadastre plantas para comparar';
    if (painel.umidadeMedia < painel.umidadeIdealMinima) return 'Abaixo do ideal';
    if (painel.umidadeMedia > painel.umidadeIdealMaxima) return 'Acima do ideal';
    return 'Nível adequado';
  });
}
