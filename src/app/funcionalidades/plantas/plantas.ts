
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Mensagens } from '../../compartilhado/mensagens';
import { Api } from '../../nucleo/api';
import { CondicaoPlanta, Planta, Setor } from '../../nucleo/modelos';
import { Operacao, usarDados } from '../../nucleo/operacao';
import { Sessao } from '../../nucleo/sessao';
import { deCelsius, MedidaPipe, paraCelsius, simboloTemperatura } from '../../utils/formatos';
import { normalizarTexto } from '../../utils/texto';

/** Texto e cor de cada condição. */
const CONDICOES: Record<CondicaoPlanta, { nome: string; cor: string }> = {
  Saudavel: { nome: 'Saudável', cor: 'green' },
  Atencao: { nome: 'Atenção', cor: 'yellow' },
  Critico: { nome: 'Crítico', cor: 'red' },
  SemDados: { nome: 'Sem leituras', cor: '' }
};

/**
 * Componente responsável pelo gerenciamento das plantas.
 *
 * Apresenta as plantas cadastradas com as leituras de seus
 * setores e permite pesquisar, cadastrar, editar e excluir.
 */
@Component({
  selector: 'app-plantas',
  imports: [ReactiveFormsModule, RouterLink, MedidaPipe, Mensagens],
  templateUrl: './plantas.html',
  styleUrl: './plantas.scss'
})
export class Plantas {
  private readonly api = inject(Api);

  readonly unidade = inject(Sessao).unidade;
  readonly simbolo = computed(() => simboloTemperatura(this.unidade()));
  readonly condicoes = CONDICOES;
  readonly operacao = new Operacao();
  readonly dados = usarDados(() => this.api.listarPlantas());
  readonly setores = signal<Setor[] | null>(null);

  /** Texto utilizado para pesquisar plantas pelo nome, espécie ou localização. */
  readonly termoPesquisa = signal('');

  /** Planta em edição, 'nova' durante um cadastro ou nulo com o formulário fechado. */
  readonly emEdicao = signal<Planta | 'nova' | null>(null);

  readonly formulario = inject(FormBuilder).nonNullable.group({
    nome: ['', [Validators.required, Validators.maxLength(100)]],
    especie: ['', [Validators.required, Validators.maxLength(150)]],
    setorId: ['', Validators.required],
    umidadeMinima: [40, [Validators.required, Validators.min(0), Validators.max(100)]],
    umidadeMaxima: [70, [Validators.required, Validators.min(0), Validators.max(100)]],
    temperaturaMinima: [18, Validators.required],
    temperaturaMaxima: [30, Validators.required],
    ativa: [true]
  });

  readonly plantas = computed(() => this.dados.valor() ?? []);

  /** Plantas de acordo com o texto pesquisado. */
  readonly plantasFiltradas = computed(() => {
    const termo = normalizarTexto(this.termoPesquisa().trim());
    return this.plantas().filter(planta =>
      [planta.nome, planta.especie, planta.localizacao]
        .some(texto => normalizarTexto(texto).includes(termo))
    );
  });

  /** Quantidade de plantas ativas em situação saudável. */
  readonly plantasSaudaveis = computed(() =>
    this.plantas().filter(planta => planta.ativa && planta.condicao === 'Saudavel').length
  );

  /** Quantidade de plantas ativas que precisam de atenção. */
  readonly plantasComAtencao = computed(() =>
    this.plantas().filter(planta =>
      planta.ativa && (planta.condicao === 'Atencao' || planta.condicao === 'Critico')
    ).length
  );

  constructor() {
    void this.operacao.executar(async () => this.setores.set(await this.api.listarSetores()));
  }

  /** Abre o formulário vazio ou com os dados de uma planta. */
  abrir(planta?: Planta): void {
    const converter = (valor: number) => deCelsius(valor, this.unidade());
    this.operacao.limpar();
    this.formulario.reset({
      setorId: this.setores()?.[0]?.id ?? '',
      ...planta,
      temperaturaMinima: converter(planta?.temperaturaMinima ?? 18),
      temperaturaMaxima: converter(planta?.temperaturaMaxima ?? 30)
    });
    this.emEdicao.set(planta ?? 'nova');
  }

  fechar(): void {
    this.emEdicao.set(null);
  }

  async salvar(): Promise<void> {
    this.formulario.markAllAsTouched();
    const planta = this.emEdicao();
    if (this.formulario.invalid || !planta) return;

    const valores = this.formulario.getRawValue();
    const concluida = await this.operacao.executar(
      () => this.api.salvarPlanta(
        {
          ...valores,
          temperaturaMinima: paraCelsius(valores.temperaturaMinima, this.unidade()),
          temperaturaMaxima: paraCelsius(valores.temperaturaMaxima, this.unidade())
        },
        planta === 'nova' ? undefined : planta.id
      ),
      'Planta salva.'
    );
    if (concluida) {
      this.fechar();
      await this.dados.carregar();
    }
  }

  async excluir(planta: Planta): Promise<void> {
    if (!confirm(`Excluir a planta "${planta.nome}"?`)) return;
    if (await this.operacao.executar(() => this.api.excluirPlanta(planta.id), 'Planta excluída.')) {
      await this.dados.carregar();
    }
  }
}
