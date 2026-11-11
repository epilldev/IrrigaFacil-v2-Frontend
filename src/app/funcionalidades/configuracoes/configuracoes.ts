
import { Component } from '@angular/core';

/**
 * Componente responsável pelas configurações do IrrigaFácil.
 *
 * Centraliza as preferências do usuário, notificações
 * e configurações gerais do sistema.
 *
 * Nesta etapa, as alterações são mantidas somente em memória.
 */
@Component({
  selector: 'app-configuracoes',
  standalone: true,
  imports: [],
  templateUrl: './configuracoes.html',
  styleUrl: './configuracoes.scss'
})
export class Configuracoes {

  /** Dados demonstrativos do perfil do usuário. */
  perfil = {
    nome: 'Administrador',
    email: 'admin@irrigafacil.com',
    funcao: 'Administrador do sistema'
  };

  /** Preferências gerais da aplicação. */
  preferencias = {
    idioma: 'Português (Brasil)',
    unidadeTemperatura: 'Celsius (°C)',
    atualizacaoAutomatica: true,
    intervaloAtualizacao: '30'
  };

  /** Preferências de notificações. */
  notificacoes = {
    irrigacao: true,
    sensores: true,
    alertas: true,
    relatorios: false
  };

  /** Configurações de operação. */
  sistema = {
    modoPadrao: 'Automatico',
    confirmarComandos: true
  };

  /** Mensagem apresentada após salvar as configurações. */
  mensagemSucesso = '';

  /** Atualiza uma preferência de idioma. */
  alterarIdioma(valor: string): void {
    this.preferencias.idioma = valor;
    this.mensagemSucesso = '';
  }

  /** Atualiza a unidade de temperatura. */
  alterarTemperatura(valor: string): void {
    this.preferencias.unidadeTemperatura = valor;
    this.mensagemSucesso = '';
  }

  /** Atualiza o intervalo de atualização automática. */
  alterarIntervalo(valor: string): void {
    this.preferencias.intervaloAtualizacao = valor;
    this.mensagemSucesso = '';
  }

  /** Alterna o modo padrão de operação. */
  alterarModoPadrao(valor: string): void {
    this.sistema.modoPadrao = valor;
    this.mensagemSucesso = '';
  }

  /** Salva as configurações simuladamente. */
  salvarConfiguracoes(): void {
    this.mensagemSucesso = 'Configurações salvas com sucesso!';
  }

  /** Restaura as preferências para os valores iniciais. */
  restaurarPadrao(): void {
    this.preferencias = {
      idioma: 'Português (Brasil)',
      unidadeTemperatura: 'Celsius (°C)',
      atualizacaoAutomatica: true,
      intervaloAtualizacao: '30'
    };

    this.notificacoes = {
      irrigacao: true,
      sensores: true,
      alertas: true,
      relatorios: false
    };

    this.sistema = {
      modoPadrao: 'Automatico',
      confirmarComandos: true
    };

    this.mensagemSucesso = '';
  }
}
