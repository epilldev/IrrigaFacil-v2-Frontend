
import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Mensagens } from '../../compartilhado/mensagens';
import { Api } from '../../nucleo/api';
import { StatusEvento, TipoEvento } from '../../nucleo/modelos';
import { usarDados } from '../../nucleo/operacao';
import { ICONES_EVENTO } from '../../utils/formatos';

const TAMANHO_PAGINA = 20;
const ESPERA_PESQUISA_MS = 300;

/**
 * Componente responsável pela consulta do histórico.
 *
 * Apresenta os eventos registrados pelo sistema,
 * permitindo pesquisar e filtrar as atividades.
 */
@Component({
  selector: 'app-historico',
  imports: [DatePipe, Mensagens],
  templateUrl: './historico.html',
  styleUrl: './historico.scss'
})
export class Historico {
  private readonly api = inject(Api);
  private temporizador?: ReturnType<typeof setTimeout>;

  /** Texto utilizado para pesquisar eventos. */
  readonly termoPesquisa = signal('');

  /** Categoria selecionada no filtro. Vazio apresenta todas. */
  readonly tipoSelecionado = signal<TipoEvento | ''>('');

  readonly pagina = signal(1);

  readonly dados = usarDados(() => this.api.obterHistorico({
    tipo: this.tipoSelecionado(),
    busca: this.termoPesquisa().trim(),
    pagina: this.pagina(),
    tamanho: TAMANHO_PAGINA
  }));

  readonly totalPaginas = computed(() =>
    Math.max(1, Math.ceil((this.dados.valor()?.totalFiltrado ?? 0) / TAMANHO_PAGINA))
  );

  readonly icones = ICONES_EVENTO;
  readonly tipos: Record<TipoEvento, { nome: string; cor: string }> = {
    Irrigacao: { nome: 'Irrigação', cor: 'green' },
    Sensor: { nome: 'Sensor', cor: 'blue' },
    Sistema: { nome: 'Sistema', cor: 'yellow' }
  };
  readonly status: Record<StatusEvento, { nome: string; cor: string }> = {
    Concluido: { nome: 'Concluído', cor: 'green' },
    Alerta: { nome: 'Alerta', cor: 'red' },
    Informativo: { nome: 'Informativo', cor: 'blue' }
  };

  /** Pesquisa após uma pausa na digitação. */
  pesquisar(termo: string): void {
    this.termoPesquisa.set(termo);
    this.pagina.set(1);
    clearTimeout(this.temporizador);
    this.temporizador = setTimeout(() => void this.dados.carregar(), ESPERA_PESQUISA_MS);
  }

  filtrar(tipo: TipoEvento | ''): void {
    this.tipoSelecionado.set(tipo);
    this.irPara(1);
  }

  irPara(pagina: number): void {
    this.pagina.set(pagina);
    void this.dados.carregar();
  }

  /** Remove os filtros aplicados à consulta. */
  limparFiltros(): void {
    clearTimeout(this.temporizador);
    this.termoPesquisa.set('');
    this.filtrar('');
  }
}
