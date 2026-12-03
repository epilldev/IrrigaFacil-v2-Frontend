
import { Component } from '@angular/core';
import { normalizarTexto } from '../../utils/texto';

/**
 * Representa uma planta cadastrada no sistema.
 *
 * Inicialmente, os dados são simulados.
 * Posteriormente, serão carregados pela API do IrrigaFácil.
 */
interface Planta {
  id: number;
  nome: string;
  especie: string;
  localizacao: string;
  umidade: number;
  temperatura: number;
  status: 'Saudável' | 'Atenção' | 'Crítico';
  icone: string;
}

/**
 * Componente responsável pelo gerenciamento das plantas.
 *
 * Apresenta as plantas cadastradas, seus indicadores
 * e permite pesquisar os registros disponíveis.
 */
@Component({
  selector: 'app-plantas',
  standalone: true,
  imports: [],
  templateUrl: './plantas.html',
  styleUrl: './plantas.scss'
})
export class Plantas {

  /** Texto utilizado para pesquisar plantas pelo nome ou espécie. */
  termoPesquisa = '';

  /** Dados simulados das plantas cadastradas. */
  plantas: Planta[] = [
    {
      id: 1,
      nome: 'Samambaia',
      especie: 'Nephrolepis exaltata',
      localizacao: 'Sala de estar',
      umidade: 72,
      temperatura: 25,
      status: 'Saudável',
      icone: '🌿'
    },
    {
      id: 2,
      nome: 'Espada-de-São-Jorge',
      especie: 'Dracaena trifasciata',
      localizacao: 'Varanda',
      umidade: 38,
      temperatura: 27,
      status: 'Atenção',
      icone: '🪴'
    },
    {
      id: 3,
      nome: 'Costela-de-Adão',
      especie: 'Monstera deliciosa',
      localizacao: 'Jardim interno',
      umidade: 65,
      temperatura: 26,
      status: 'Saudável',
      icone: '🌱'
    },
    {
      id: 4,
      nome: 'Lírio-da-Paz',
      especie: 'Spathiphyllum wallisii',
      localizacao: 'Quarto',
      umidade: 22,
      temperatura: 29,
      status: 'Crítico',
      icone: '🌸'
    },
    {
      id: 5,
      nome: 'Jiboia',
      especie: 'Epipremnum aureum',
      localizacao: 'Cozinha',
      umidade: 61,
      temperatura: 24,
      status: 'Saudável',
      icone: '🍃'
    },
    {
      id: 6,
      nome: 'Suculenta',
      especie: 'Echeveria elegans',
      localizacao: 'Varanda',
      umidade: 55,
      temperatura: 28,
      status: 'Saudável',
      icone: '🌵'
    }
  ];

  /**
   * Retorna as plantas de acordo com o texto pesquisado.
   */
  get plantasFiltradas(): Planta[] {
    const termo = normalizarTexto(this.termoPesquisa.trim());

    if (!termo) {
      return this.plantas;
    }

    return this.plantas.filter(planta =>
      normalizarTexto(planta.nome).includes(termo) ||
      normalizarTexto(planta.especie).includes(termo) ||
      normalizarTexto(planta.localizacao).includes(termo)
    );
  }

  /** Quantidade total de plantas cadastradas. */
  get totalPlantas(): number {
    return this.plantas.length;
  }

  /** Quantidade de plantas em situação saudável. */
  get plantasSaudaveis(): number {
    return this.plantas.filter(
      planta => planta.status === 'Saudável'
    ).length;
  }

  /** Quantidade de plantas que precisam de atenção. */
  get plantasComAtencao(): number {
    return this.plantas.filter(
      planta => planta.status !== 'Saudável'
    ).length;
  }
}
