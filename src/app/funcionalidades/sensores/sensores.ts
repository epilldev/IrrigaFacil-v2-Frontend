
import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Mensagens } from '../../compartilhado/mensagens';
import { Api } from '../../nucleo/api';
import { Leitura, Sensor, Setor, SituacaoSensor, TipoSensor } from '../../nucleo/modelos';
import { Operacao, usarDados } from '../../nucleo/operacao';
import { Sessao } from '../../nucleo/sessao';
import { formatarMedida, MedidaPipe, paraCelsius, simboloTemperatura } from '../../utils/formatos';
import { normalizarTexto } from '../../utils/texto';

const TIPOS: Record<TipoSensor, { nome: string; icone: string }> = {
  UmidadeSolo: { nome: 'Umidade do solo', icone: '💧' },
  TemperaturaAmbiente: { nome: 'Temperatura ambiente', icone: '🌡️' },
  Luminosidade: { nome: 'Luminosidade', icone: '☀️' }
};

const SITUACOES: Record<SituacaoSensor, { nome: string; cor: string }> = {
  Online: { nome: 'Online', cor: 'green' },
  Offline: { nome: 'Offline', cor: 'red' },
  SemLeitura: { nome: 'Sem leitura', cor: '' },
  Manual: { nome: 'Manual', cor: 'blue' }
};

/**
 * Componente responsável pelo monitoramento dos sensores.
 *
 * Apresenta os sensores cadastrados e suas leituras. Quando a origem
 * escolhida em Configurações é manual, permite digitar os valores.
 */
@Component({
  selector: 'app-sensores',
  imports: [ReactiveFormsModule, RouterLink, DatePipe, MedidaPipe, Mensagens],
  templateUrl: './sensores.html',
  styleUrl: './sensores.scss'
})
export class Sensores {
  private readonly api = inject(Api);
  private readonly sessao = inject(Sessao);

  readonly unidade = this.sessao.unidade;
  readonly manual = computed(() => this.sessao.configuracao()?.origemLeituras === 'Manual');
  readonly tipos = TIPOS;
  readonly listaTipos = Object.keys(TIPOS) as TipoSensor[];
  readonly situacoes = SITUACOES;
  readonly operacao = new Operacao();
  readonly dados = usarDados(() => this.api.listarSensores());
  readonly setores = signal<Setor[] | null>(null);

  /** Texto utilizado para pesquisar sensores. */
  readonly termoPesquisa = signal('');

  /** Sensor em edição, 'novo' durante um cadastro ou nulo com o formulário fechado. */
  readonly emEdicao = signal<Sensor | 'novo' | null>(null);

  /** Sensor que está recebendo uma leitura manual. */
  readonly emLeitura = signal<Sensor | null>(null);

  /** Últimas leituras do sensor consultado. */
  readonly historico = signal<{ sensor: Sensor; leituras: Leitura[] } | null>(null);

  private readonly construtor = inject(FormBuilder);
  readonly formulario = this.construtor.nonNullable.group({
    nome: ['', [Validators.required, Validators.maxLength(100)]],
    codigo: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9_-]{1,50}$/)]],
    tipo: ['UmidadeSolo' as TipoSensor, Validators.required],
    setorId: ['', Validators.required]
  });
  readonly formularioLeitura = this.construtor.group({
    valor: [null as number | null, Validators.required]
  });

  readonly sensores = computed(() => this.dados.valor() ?? []);

  /** Filtra os sensores por nome, código, tipo ou localização. */
  readonly sensoresFiltrados = computed(() => {
    const termo = normalizarTexto(this.termoPesquisa().trim());
    return this.sensores().filter(sensor =>
      [sensor.nome, sensor.codigo, TIPOS[sensor.tipo].nome, sensor.localizacao]
        .some(texto => normalizarTexto(texto).includes(termo))
    );
  });

  /** Quantidade de sensores enviando leituras. */
  readonly sensoresOnline = computed(() => this.contar('Online'));

  /** Quantidade de sensores que deixaram de se comunicar. */
  readonly sensoresOffline = computed(() => this.contar('Offline'));

  /** Quantidade de sensores que nunca registraram valores. */
  readonly sensoresSemLeitura = computed(() => this.contar('SemLeitura'));

  constructor() {
    void this.operacao.executar(async () => this.setores.set(await this.api.listarSetores()));
  }

  /** Unidade em que o valor manual deve ser digitado. */
  unidadeDe(tipo: TipoSensor): string {
    if (tipo === 'UmidadeSolo') return '%';
    return tipo === 'Luminosidade' ? 'lux' : simboloTemperatura(this.unidade());
  }

  abrir(sensor?: Sensor): void {
    this.fechar();
    this.operacao.limpar();
    this.formulario.reset({ setorId: this.setores()?.[0]?.id ?? '', ...sensor });

    // O tipo é definido no cadastro, para não misturar grandezas no histórico.
    if (sensor) this.formulario.controls.tipo.disable();
    else this.formulario.controls.tipo.enable();
    this.emEdicao.set(sensor ?? 'novo');
  }

  abrirLeitura(sensor: Sensor): void {
    this.fechar();
    this.operacao.limpar();
    this.formularioLeitura.reset();
    this.emLeitura.set(sensor);
  }

  async abrirHistorico(sensor: Sensor): Promise<void> {
    this.fechar();
    await this.operacao.executar(async () =>
      this.historico.set({ sensor, leituras: await this.api.listarLeituras(sensor.id) })
    );
  }

  /** Fecha o formulário, a leitura manual e o histórico. */
  fechar(): void {
    this.emEdicao.set(null);
    this.emLeitura.set(null);
    this.historico.set(null);
  }

  async salvar(): Promise<void> {
    this.formulario.markAllAsTouched();
    const sensor = this.emEdicao();
    if (this.formulario.invalid || !sensor) return;

    await this.concluir(
      () => this.api.salvarSensor(
        this.formulario.getRawValue(), sensor === 'novo' ? undefined : sensor.id
      ),
      'Sensor salvo.'
    );
  }

  async registrarLeitura(): Promise<void> {
    this.formularioLeitura.markAllAsTouched();
    const sensor = this.emLeitura();
    const valor = this.formularioLeitura.getRawValue().valor;
    if (!sensor || valor === null) return;

    const convertido = sensor.tipo === 'TemperaturaAmbiente'
      ? paraCelsius(valor, this.unidade())
      : valor;
    await this.concluir(
      () => this.api.registrarLeitura(sensor.id, convertido),
      `Leitura de ${formatarMedida(convertido, sensor.tipo, this.unidade())} registrada.`
    );
  }

  async excluir(sensor: Sensor): Promise<void> {
    if (!confirm(`Excluir o sensor "${sensor.nome}" e todas as suas leituras?`)) return;
    await this.concluir(() => this.api.excluirSensor(sensor.id), 'Sensor excluído.');
  }

  private async concluir(acao: () => Promise<unknown>, sucesso: string): Promise<void> {
    if (await this.operacao.executar(acao, sucesso)) {
      this.fechar();
      await this.dados.carregar();
    }
  }

  private contar(situacao: SituacaoSensor): number {
    return this.sensores().filter(sensor => sensor.situacao === situacao).length;
  }
}
