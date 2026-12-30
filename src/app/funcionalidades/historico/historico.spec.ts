import { FiltroHistorico, PaginaHistorico } from '../../nucleo/modelos';
import { criarPagina } from '../../nucleo/teste';
import { Historico } from './historico';

describe('Historico', () => {
  const resposta: PaginaHistorico = {
    itens: [], totalFiltrado: 45, total: 45, totalIrrigacoes: 1, totalSensores: 2, totalAlertas: 3,
  };

  it('filters by category and page, and clears the filters', async () => {
    const obterHistorico = vi.fn(async (_: FiltroHistorico) => resposta);
    const { pagina } = await criarPagina(Historico, { obterHistorico });
    expect(pagina.totalPaginas()).toBe(3);

    pagina.irPara(2);
    expect(obterHistorico.mock.lastCall?.[0]).toMatchObject({ tipo: '', pagina: 2 });

    pagina.filtrar('Sensor');
    expect(obterHistorico.mock.lastCall?.[0]).toMatchObject({ tipo: 'Sensor', pagina: 1 });

    pagina.pesquisar('horta');
    pagina.limparFiltros();
    expect(obterHistorico.mock.lastCall?.[0]).toMatchObject({ tipo: '', busca: '', pagina: 1 });
  });
});
