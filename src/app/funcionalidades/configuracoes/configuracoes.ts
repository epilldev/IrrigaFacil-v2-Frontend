
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Mensagens } from '../../compartilhado/mensagens';
import { Api } from '../../nucleo/api';
import { Configuracao } from '../../nucleo/modelos';
import { Operacao } from '../../nucleo/operacao';
import { Sessao } from '../../nucleo/sessao';

/** Preferências iniciais de uma horta. */
const PADRAO: Omit<Configuracao, 'possuiChaveDispositivo'> = {
  origemLeituras: 'Sensores',
  unidadeTemperatura: 'Celsius',
  atualizacaoAutomatica: true,
  intervaloAtualizacaoSegundos: 30,
  notificarIrrigacao: true,
  notificarSensores: true,
  notificarSistema: true,
  confirmarComandos: true
};

/**
 * Componente responsável pelas configurações do IrrigaFácil.
 *
 * Centraliza o perfil, a senha, a origem das leituras,
 * as preferências e a chave dos dispositivos.
 */
@Component({
  selector: 'app-configuracoes',
  imports: [ReactiveFormsModule, Mensagens],
  templateUrl: './configuracoes.html',
  styleUrl: './configuracoes.scss'
})
export class Configuracoes {
  private readonly api = inject(Api);
  private readonly sessao = inject(Sessao);
  private readonly construtor = inject(FormBuilder).nonNullable;

  readonly usuario = this.sessao.usuario;
  readonly configuracao = this.sessao.configuracao;

  readonly operacaoPerfil = new Operacao();
  readonly operacaoSenha = new Operacao();
  readonly operacaoPreferencias = new Operacao();
  readonly operacaoChave = new Operacao();

  /** Chave recém-gerada. Não pode ser consultada novamente. */
  readonly chave = signal('');

  readonly perfil = this.construtor.group({
    nome: [this.usuario()?.nome ?? '', [Validators.required, Validators.maxLength(100)]],
    nomeHorta: [this.usuario()?.nomeHorta ?? '', [Validators.required, Validators.maxLength(100)]],
    localizacao: [
      this.usuario()?.localizacao ?? '', [Validators.required, Validators.maxLength(150)]
    ]
  });

  readonly senha = this.construtor.group({
    senhaAtual: ['', Validators.required],
    novaSenha: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]]
  });

  readonly preferencias = this.construtor.group({
    ...PADRAO,
    origemLeituras: this.construtor.control(PADRAO.origemLeituras),
    unidadeTemperatura: this.construtor.control(PADRAO.unidadeTemperatura)
  });

  /** Opções apresentadas como interruptores na seção de notificações. */
  readonly notificacoes: {
    controle: FormControl<boolean>; icone: string; nome: string; descricao: string;
  }[] = [
    {
      controle: this.preferencias.controls.notificarIrrigacao,
      icone: '💧', nome: 'Eventos de irrigação', descricao: 'Início e fim das irrigações.'
    },
    {
      controle: this.preferencias.controls.notificarSensores,
      icone: '📡', nome: 'Sensores', descricao: 'Desconexões e plantas fora da faixa ideal.'
    },
    {
      controle: this.preferencias.controls.notificarSistema,
      icone: '⚙️', nome: 'Sistema', descricao: 'Mudanças de modo e de configurações.'
    }
  ];

  constructor() {
    this.preferencias.patchValue(this.configuracao() ?? {});
  }

  async salvarPerfil(): Promise<void> {
    this.perfil.markAllAsTouched();
    if (this.perfil.invalid) return;
    await this.operacaoPerfil.executar(
      async () => this.sessao.definir(await this.api.atualizarPerfil(this.perfil.getRawValue())),
      'Perfil salvo.'
    );
  }

  async alterarSenha(): Promise<void> {
    this.senha.markAllAsTouched();
    if (this.senha.invalid) return;
    const { senhaAtual, novaSenha } = this.senha.getRawValue();
    if (await this.operacaoSenha.executar(
      () => this.api.alterarSenha(senhaAtual, novaSenha),
      'Senha alterada. As outras sessões foram encerradas.'
    )) this.senha.reset();
  }

  async salvarPreferencias(): Promise<void> {
    await this.operacaoPreferencias.executar(async () => {
      const { intervaloAtualizacaoSegundos, ...demais } = this.preferencias.getRawValue();
      this.sessao.definirConfiguracao(await this.api.salvarConfiguracao({
        ...demais,
        // O campo de seleção devolve texto.
        intervaloAtualizacaoSegundos: Number(intervaloAtualizacaoSegundos),
        possuiChaveDispositivo: this.configuracao()?.possuiChaveDispositivo ?? false
      }));
    }, 'Configurações salvas.');
  }

  /** Volta aos valores iniciais. A alteração só vale após salvar. */
  restaurarPadrao(): void {
    this.operacaoPreferencias.limpar();
    this.preferencias.reset(PADRAO);
  }

  async gerarChave(): Promise<void> {
    const configuracao = this.configuracao();
    if (configuracao?.possuiChaveDispositivo
      && !confirm('A chave atual deixará de funcionar nos dispositivos. Gerar outra?')) return;

    await this.operacaoChave.executar(async () => {
      this.chave.set((await this.api.gerarChaveDispositivo()).chave);
      if (configuracao)
        this.sessao.definirConfiguracao({ ...configuracao, possuiChaveDispositivo: true });
    });
  }
}
