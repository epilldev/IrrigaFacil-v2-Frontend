
import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Mensagens } from '../../compartilhado/mensagens';
import { Api } from '../../nucleo/api';
import { EstadoIrrigacao, Programacao, SetorIrrigacao } from '../../nucleo/modelos';
import { Operacao, usarDados } from '../../nucleo/operacao';
import { Sessao } from '../../nucleo/sessao';
import { MedidaPipe } from '../../utils/formatos';

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

/**
 * Componente responsável pelo controle da irrigação.
 *
 * Apresenta o estado do sistema, os setores e as programações,
 * e envia os comandos à API.
 */
@Component({
  selector: 'app-irrigacao',
  imports: [ReactiveFormsModule, DatePipe, DecimalPipe, MedidaPipe, Mensagens],
  templateUrl: './irrigacao.html',
  styleUrl: './irrigacao.scss'
})
export class Irrigacao {
  private readonly api = inject(Api);
  private readonly configuracao = inject(Sessao).configuracao;

  readonly dias = DIAS;
  readonly operacao = new Operacao();
  readonly dados = usarDados(() => this.api.obterIrrigacao());

  /** Registro em edição, 'novo' durante um cadastro ou nulo com o formulário fechado. */
  readonly setorEmEdicao = signal<SetorIrrigacao | 'novo' | null>(null);
  readonly programacaoEmEdicao = signal<Programacao | 'nova' | null>(null);
  readonly diasSelecionados = signal<number[]>([]);

  /** Quantidade de setores em funcionamento. */
  readonly setoresAtivos = computed(() =>
    this.dados.valor()?.setores.filter(setor => setor.ativo).length ?? 0
  );

  /** Quantidade de programações ativas. */
  readonly programacoesAtivas = computed(() =>
    this.dados.valor()?.programacoes.filter(item => item.ativa).length ?? 0
  );

  private readonly construtor = inject(FormBuilder).nonNullable;
  private readonly duracao = [Validators.required, Validators.min(1), Validators.max(240)];

  readonly formularioSetor = this.construtor.group({
    nome: ['', [Validators.required, Validators.maxLength(100)]],
    descricao: ['', Validators.maxLength(200)],
    duracaoMinutos: [15, this.duracao],
    vazaoLitrosPorMinuto: [2, [Validators.required, Validators.min(0.1), Validators.max(1000)]]
  });

  readonly formularioProgramacao = this.construtor.group({
    nome: ['', [Validators.required, Validators.maxLength(100)]],
    setorId: ['', Validators.required],
    horario: ['07:00', Validators.required],
    duracaoMinutos: [15, this.duracao],
    ativa: [true]
  });

  /** Liga ou desliga o sistema de irrigação. */
  async alternarSistema(estado: EstadoIrrigacao): Promise<void> {
    const ligar = !estado.sistemaLigado;
    await this.comandar(
      ligar ? 'Ligar o sistema de irrigação?' : 'Desligar o sistema e todos os setores?',
      () => this.api.definirSistema(ligar)
    );
  }

  /** Alterna entre os modos automático e manual. */
  async definirModo(estado: EstadoIrrigacao, automatico: boolean): Promise<void> {
    if (estado.modoAutomatico === automatico) return;
    await this.comandar(
      `Mudar para o modo ${automatico ? 'automático' : 'manual'}?`,
      () => this.api.definirModo(automatico)
    );
  }

  /**
   * Um setor só pode ser ligado no modo manual, com o sistema ligado.
   * Desligar é sempre permitido.
   */
  podeAcionar(estado: EstadoIrrigacao, setor: SetorIrrigacao): boolean {
    return setor.ativo || (estado.sistemaLigado && !estado.modoAutomatico);
  }

  /** Liga ou desliga um setor. */
  async alternarSetor(setor: SetorIrrigacao): Promise<void> {
    await this.comandar(
      setor.ativo
        ? `Desligar o setor "${setor.nome}"?`
        : `Ligar o setor "${setor.nome}" por ${setor.duracaoMinutos} minutos?`,
      () => this.api.acionarSetor(setor.id, !setor.ativo)
    );
  }

  abrirSetor(setor?: SetorIrrigacao): void {
    this.fechar();
    this.operacao.limpar();
    this.formularioSetor.reset(setor);
    this.setorEmEdicao.set(setor ?? 'novo');
  }

  abrirProgramacao(programacao?: Programacao): void {
    this.fechar();
    this.operacao.limpar();
    this.formularioProgramacao.reset({
      setorId: this.dados.valor()?.setores[0]?.id ?? '',
      ...programacao,
      horario: programacao?.horario.slice(0, 5) ?? '07:00'
    });
    this.diasSelecionados.set(programacao?.dias ?? [0, 1, 2, 3, 4, 5, 6]);
    this.programacaoEmEdicao.set(programacao ?? 'nova');
  }

  fechar(): void {
    this.setorEmEdicao.set(null);
    this.programacaoEmEdicao.set(null);
  }

  alternarDia(dia: number): void {
    this.diasSelecionados.update(dias =>
      dias.includes(dia) ? dias.filter(item => item !== dia) : [...dias, dia].sort()
    );
  }

  /** Descreve os dias em que a programação é executada. */
  descreverDias(dias: number[]): string {
    return dias.length === 7 ? 'Todos os dias' : dias.map(dia => DIAS[dia]).join(', ');
  }

  async salvarSetor(): Promise<void> {
    this.formularioSetor.markAllAsTouched();
    const setor = this.setorEmEdicao();
    if (this.formularioSetor.invalid || !setor) return;
    await this.alterar(
      () => this.api.salvarSetor(
        this.formularioSetor.getRawValue(), setor === 'novo' ? undefined : setor.id
      ),
      'Setor salvo.'
    );
  }

  async excluirSetor(setor: SetorIrrigacao): Promise<void> {
    if (!confirm(`Excluir o setor "${setor.nome}"?`)) return;
    await this.alterar(() => this.api.excluirSetor(setor.id), 'Setor excluído.');
  }

  async salvarProgramacao(): Promise<void> {
    this.formularioProgramacao.markAllAsTouched();
    const programacao = this.programacaoEmEdicao();
    if (this.formularioProgramacao.invalid || !programacao || !this.diasSelecionados().length) return;
    await this.alterar(
      () => this.api.salvarProgramacao(
        { ...this.formularioProgramacao.getRawValue(), dias: this.diasSelecionados() },
        programacao === 'nova' ? undefined : programacao.id
      ),
      'Programação salva.'
    );
  }

  /** Ativa ou desativa uma programação. */
  async alternarProgramacao(programacao: Programacao): Promise<void> {
    const { id, nomeSetor, ...dados } = programacao;
    await this.alterar(
      () => this.api.salvarProgramacao({ ...dados, ativa: !dados.ativa }, id),
      dados.ativa ? 'Programação desativada.' : 'Programação ativada.'
    );
  }

  async excluirProgramacao(programacao: Programacao): Promise<void> {
    if (!confirm(`Excluir a programação "${programacao.nome}"?`)) return;
    await this.alterar(
      () => this.api.excluirProgramacao(programacao.id), 'Programação excluída.'
    );
  }

  /** Envia um comando, com confirmação se ela estiver habilitada em Configurações. */
  private async comandar(pergunta: string, acao: () => Promise<EstadoIrrigacao>): Promise<void> {
    if (this.configuracao()?.confirmarComandos && !confirm(pergunta)) return;

    // Em caso de falha, o estado é consultado novamente para não ficar desatualizado.
    if (!await this.operacao.executar(async () => this.dados.definir(await acao()))) {
      await this.dados.carregar();
    }
  }

  private async alterar(acao: () => Promise<unknown>, sucesso: string): Promise<void> {
    if (await this.operacao.executar(acao, sucesso)) {
      this.fechar();
      await this.dados.carregar();
    }
  }
}
