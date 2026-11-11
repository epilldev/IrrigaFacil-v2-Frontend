
import { Component } from '@angular/core';

/**
 * Representa um setor de irrigação do sistema.
 */
interface SetorIrrigacao {
  id: number;
  nome: string;
  descricao: string;
  planta: string;
  umidade: number;
  duracao: number;
  ativo: boolean;
}

/**
 * Representa uma programação de irrigação.
 */
interface ProgramacaoIrrigacao {
  id: number;
  nome: string;
  horario: string;
  dias: string;
  duracao: number;
  ativa: boolean;
}

/**
 * Componente responsável pelo controle da irrigação.
 *
 * Apresenta o estado do sistema, os setores disponíveis
 * e as programações de irrigação.
 *
 * Os dados e comandos são simulados nesta etapa.
 */
@Component({
  selector: 'app-irrigacao',
  standalone: true,
  imports: [],
  templateUrl: './irrigacao.html',
  styleUrl: './irrigacao.scss'
})
export class Irrigacao {

  /** Define se o sistema está ligado. */
  sistemaLigado = false;

  /** Define se o sistema está no modo automático. */
  modoAutomatico = true;

  /** Tempo simulado de funcionamento em minutos. */
  tempoFuncionamento = 25;

  /** Consumo simulado de água em litros. */
  consumoAgua = 48;

  /** Setores disponíveis para irrigação. */
  setores: SetorIrrigacao[] = [
    {
      id: 1,
      nome: 'Jardim principal',
      descricao: 'Área externa',
      planta: 'Samambaias e folhagens',
      umidade: 68,
      duracao: 15,
      ativo: false
    },
    {
      id: 2,
      nome: 'Horta',
      descricao: 'Área de cultivo',
      planta: 'Hortaliças e temperos',
      umidade: 42,
      duracao: 20,
      ativo: false
    },
    {
      id: 3,
      nome: 'Varanda',
      descricao: 'Área residencial',
      planta: 'Suculentas e ornamentais',
      umidade: 75,
      duracao: 10,
      ativo: false
    }
  ];

  /** Programações simuladas do sistema. */
  programacoes: ProgramacaoIrrigacao[] = [
    {
      id: 1,
      nome: 'Irrigação matinal',
      horario: '07:00',
      dias: 'Todos os dias',
      duracao: 15,
      ativa: true
    },
    {
      id: 2,
      nome: 'Irrigação da tarde',
      horario: '17:30',
      dias: 'Segunda a sexta',
      duracao: 20,
      ativa: true
    },
    {
      id: 3,
      nome: 'Reforço da horta',
      horario: '12:00',
      dias: 'Terça e quinta',
      duracao: 10,
      ativa: false
    }
  ];

  /** Liga ou desliga o sistema de irrigação. */
  alternarSistema(): void {
    this.sistemaLigado = !this.sistemaLigado;

    if (!this.sistemaLigado) {
      this.setores.forEach(setor => setor.ativo = false);
    }
  }

  /** Alterna entre os modos automático e manual. */
  alternarModo(): void {
    this.modoAutomatico = !this.modoAutomatico;
  }

  /**
   * Controla individualmente um setor.
   * O controle manual não fica disponível no modo automático.
   */
  alternarSetor(setor: SetorIrrigacao): void {
    if (this.modoAutomatico) {
      return;
    }

    setor.ativo = !setor.ativo;
    this.sistemaLigado = this.setores.some(item => item.ativo);
  }

  /** Ativa ou desativa uma programação. */
  alternarProgramacao(programacao: ProgramacaoIrrigacao): void {
    programacao.ativa = !programacao.ativa;
  }

  /** Retorna a quantidade de programações ativas. */
  get programacoesAtivas(): number {
    return this.programacoes.filter(item => item.ativa).length;
  }

  /** Retorna a quantidade de setores em funcionamento. */
  get setoresAtivos(): number {
    return this.setores.filter(item => item.ativo).length;
  }
}
