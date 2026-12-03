
import { Component } from '@angular/core';
import { normalizarTexto } from '../../utils/texto';

/**
 * Categorias disponíveis para os eventos do histórico.
 */
type TipoEvento = 'Irrigação' | 'Sensor' | 'Sistema';

/**
 * Representa um evento registrado no histórico.
 */
interface EventoHistorico {
  id: number;
  tipo: TipoEvento;
  titulo: string;
  descricao: string;
  localizacao: string;
  data: string;
  horario: string;
  status: 'Concluído' | 'Alerta' | 'Informativo';
  icone: string;
}

/**
 * Componente responsável pela consulta do histórico.
 *
 * Apresenta os eventos registrados pelo sistema,
 * permitindo pesquisar e filtrar as atividades.
 *
 * Os registros são simulados nesta primeira versão.
 */
@Component({
  selector: 'app-historico',
  standalone: true,
  imports: [],
  templateUrl: './historico.html',
  styleUrl: './historico.scss'
})
export class Historico {

  /** Texto utilizado para pesquisar eventos. */
  termoPesquisa = '';

  /** Categoria selecionada no filtro. */
  tipoSelecionado = 'Todos';

  /** Eventos simulados registrados no sistema. */
  eventos: EventoHistorico[] = [
    {
      id: 1,
      tipo: 'Irrigação',
      titulo: 'Irrigação concluída',
      descricao: 'Ciclo de irrigação executado durante 15 minutos.',
      localizacao: 'Jardim principal',
      data: '2026-11-11',
      horario: '07:15',
      status: 'Concluído',
      icone: '💧'
    },
    {
      id: 2,
      tipo: 'Sensor',
      titulo: 'Leitura de umidade recebida',
      descricao: 'Umidade do solo registrada em 68%.',
      localizacao: 'Jardim principal',
      data: '2026-11-11',
      horario: '07:10',
      status: 'Informativo',
      icone: '📡'
    },
    {
      id: 3,
      tipo: 'Sistema',
      titulo: 'Sensor desconectado',
      descricao: 'O dispositivo não enviou leituras recentes.',
      localizacao: 'Varanda',
      data: '2026-11-11',
      horario: '06:52',
      status: 'Alerta',
      icone: '⚠️'
    },
    {
      id: 4,
      tipo: 'Irrigação',
      titulo: 'Irrigação iniciada',
      descricao: 'Comando de irrigação enviado ao setor.',
      localizacao: 'Horta',
      data: '2026-11-10',
      horario: '17:30',
      status: 'Concluído',
      icone: '💧'
    },
    {
      id: 5,
      tipo: 'Sensor',
      titulo: 'Temperatura registrada',
      descricao: 'Temperatura ambiente registrada em 26°C.',
      localizacao: 'Estufa',
      data: '2026-11-10',
      horario: '16:45',
      status: 'Informativo',
      icone: '🌡️'
    },
    {
      id: 6,
      tipo: 'Irrigação',
      titulo: 'Irrigação concluída',
      descricao: 'Ciclo de irrigação executado durante 20 minutos.',
      localizacao: 'Horta',
      data: '2026-11-10',
      horario: '12:20',
      status: 'Concluído',
      icone: '💧'
    },
    {
      id: 7,
      tipo: 'Sistema',
      titulo: 'Modo automático ativado',
      descricao: 'O sistema passou a seguir as programações configuradas.',
      localizacao: 'Sistema geral',
      data: '2026-11-09',
      horario: '18:00',
      status: 'Informativo',
      icone: '⚙️'
    },
    {
      id: 8,
      tipo: 'Sensor',
      titulo: 'Leitura de umidade recebida',
      descricao: 'Umidade do solo registrada em 42%.',
      localizacao: 'Horta',
      data: '2026-11-09',
      horario: '17:45',
      status: 'Informativo',
      icone: '📡'
    }
  ];

  /** Retorna os eventos conforme os filtros selecionados. */
  get eventosFiltrados(): EventoHistorico[] {
    const termo = normalizarTexto(this.termoPesquisa.trim());

    return this.eventos.filter(evento => {
      const correspondeAoTipo =
        this.tipoSelecionado === 'Todos' ||
        evento.tipo === this.tipoSelecionado;

      const correspondeAPesquisa =
        !termo ||
        normalizarTexto(evento.titulo).includes(termo) ||
        normalizarTexto(evento.descricao).includes(termo) ||
        normalizarTexto(evento.localizacao).includes(termo);

      return correspondeAoTipo && correspondeAPesquisa;
    });
  }

  /** Quantidade total de eventos registrados. */
  get totalEventos(): number {
    return this.eventos.length;
  }

  /** Quantidade de eventos de irrigação. */
  get totalIrrigacoes(): number {
    return this.eventos.filter(
      evento => evento.tipo === 'Irrigação'
    ).length;
  }

  /** Quantidade de registros de sensores. */
  get totalLeituras(): number {
    return this.eventos.filter(
      evento => evento.tipo === 'Sensor'
    ).length;
  }

  /** Quantidade de eventos que representam alertas. */
  get totalAlertas(): number {
    return this.eventos.filter(
      evento => evento.status === 'Alerta'
    ).length;
  }

  /** Formata uma data ISO para o padrão brasileiro. */
  formatarData(data: string): string {
    const [ano, mes, dia] = data.split('-');
    return `${dia}/${mes}/${ano}`;
  }

  /** Remove os filtros aplicados à consulta. */
  limparFiltros(): void {
    this.termoPesquisa = '';
    this.tipoSelecionado = 'Todos';
  }
}
