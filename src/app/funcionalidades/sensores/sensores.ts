
import { Component } from '@angular/core';
import { normalizarTexto } from '../../utils/texto';

/**
 * Representa um sensor cadastrado no IrrigaFácil.
 */
interface Sensor {
  id: number;
  nome: string;
  tipo: string;
  localizacao: string;
  leitura: number;
  unidade: string;
  ultimaLeitura: string;
  status: 'Online' | 'Offline';
  icone: string;
}

/**
 * Componente responsável pelo monitoramento dos sensores.
 *
 * Apresenta os dispositivos cadastrados, suas leituras
 * e respectivas condições de conexão.
 *
 * Os dados são simulados nesta primeira versão.
 */
@Component({
  selector: 'app-sensores',
  standalone: true,
  imports: [],
  templateUrl: './sensores.html',
  styleUrl: './sensores.scss'
})
export class Sensores {

  /** Texto utilizado para pesquisar sensores. */
  termoPesquisa = '';

  /** Sensores simulados cadastrados no sistema. */
  sensores: Sensor[] = [
    {
      id: 1,
      nome: 'Sensor de umidade 01',
      tipo: 'Umidade do solo',
      localizacao: 'Jardim principal',
      leitura: 68,
      unidade: '%',
      ultimaLeitura: 'Há 10 segundos',
      status: 'Online',
      icone: '💧'
    },
    {
      id: 2,
      nome: 'Sensor de temperatura 01',
      tipo: 'Temperatura ambiente',
      localizacao: 'Estufa',
      leitura: 26,
      unidade: '°C',
      ultimaLeitura: 'Há 15 segundos',
      status: 'Online',
      icone: '🌡️'
    },
    {
      id: 3,
      nome: 'Sensor de umidade 02',
      tipo: 'Umidade do solo',
      localizacao: 'Horta',
      leitura: 42,
      unidade: '%',
      ultimaLeitura: 'Há 20 segundos',
      status: 'Online',
      icone: '💧'
    },
    {
      id: 4,
      nome: 'Sensor de temperatura 02',
      tipo: 'Temperatura ambiente',
      localizacao: 'Varanda',
      leitura: 29,
      unidade: '°C',
      ultimaLeitura: 'Há 12 minutos',
      status: 'Offline',
      icone: '🌡️'
    },
    {
      id: 5,
      nome: 'Sensor de umidade 03',
      tipo: 'Umidade do solo',
      localizacao: 'Jardim interno',
      leitura: 65,
      unidade: '%',
      ultimaLeitura: 'Há 30 segundos',
      status: 'Online',
      icone: '💧'
    },
    {
      id: 6,
      nome: 'Sensor de luminosidade 01',
      tipo: 'Luminosidade',
      localizacao: 'Jardim principal',
      leitura: 780,
      unidade: 'lux',
      ultimaLeitura: 'Há 8 minutos',
      status: 'Offline',
      icone: '☀️'
    }
  ];

  /** Filtra os sensores por nome, tipo ou localização. */
  get sensoresFiltrados(): Sensor[] {
    const termo = normalizarTexto(this.termoPesquisa.trim());

    if (!termo) {
      return this.sensores;
    }

    return this.sensores.filter(sensor =>
      normalizarTexto(sensor.nome).includes(termo) ||
      normalizarTexto(sensor.tipo).includes(termo) ||
      normalizarTexto(sensor.localizacao).includes(termo)
    );
  }

  /** Quantidade total de sensores cadastrados. */
  get totalSensores(): number {
    return this.sensores.length;
  }

  /** Quantidade de sensores conectados. */
  get sensoresOnline(): number {
    return this.sensores.filter(
      sensor => sensor.status === 'Online'
    ).length;
  }

  /** Quantidade de sensores desconectados. */
  get sensoresOffline(): number {
    return this.sensores.filter(
      sensor => sensor.status === 'Offline'
    ).length;
  }

  /** Percentual de sensores conectados. */
  get disponibilidade(): number {
    return this.totalSensores > 0
      ? Math.round((this.sensoresOnline / this.totalSensores) * 100)
      : 0;
  }
}
