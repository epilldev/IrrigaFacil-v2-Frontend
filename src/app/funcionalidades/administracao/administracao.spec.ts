import { HortaAdmin, PainelAdmin } from '../../nucleo/modelos';
import { criarPagina, criarSessao } from '../../nucleo/teste';
import { Administracao } from './administracao';

describe('Administracao', () => {
  const horta: HortaAdmin = {
    id: 'h1', nome: 'Horta Verde', localizacao: 'São Paulo', ativa: true,
    dataCadastro: '2026-12-30T12:00:00Z', responsavel: 'Maria', email: 'maria@teste.com',
    origemLeituras: 'Manual', sistemaLigado: true, modoAutomatico: true, totalSetores: 1,
    totalPlantas: 2, totalSensores: 3, sensoresOnline: 0, setoresIrrigando: 0,
    ultimaAtividade: null,
  };
  const painel: PainelAdmin = {
    totalHortas: 2, hortasAtivas: 1, totalPlantas: 4, totalSensores: 6, hortasIrrigando: 0,
    hortas: [horta, { ...horta, id: 'h2', nome: 'Quintal', localizacao: 'Rio', ativa: false }],
  };

  afterEach(() => vi.restoreAllMocks());

  it('lists and filters every registered garden', async () => {
    const { pagina, elemento } = await criarPagina(
      Administracao, { obterPainelAdmin: async () => painel }, criarSessao()
    );
    expect(elemento.querySelectorAll('tbody tr')).toHaveLength(2);
    pagina.termoPesquisa.set('sao paulo');
    expect(pagina.hortasFiltradas().map(h => h.id)).toEqual(['h1']);
  });

  it('only blocks a garden after confirmation', async () => {
    const definirSituacaoHorta = vi.fn(async () => {});
    const perguntar = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const { pagina } = await criarPagina(
      Administracao, { obterPainelAdmin: async () => painel, definirSituacaoHorta }
    );
    await pagina.alternarSituacao(horta);
    expect(definirSituacaoHorta).not.toHaveBeenCalled();

    perguntar.mockReturnValue(true);
    await pagina.alternarSituacao(horta);
    expect(definirSituacaoHorta).toHaveBeenCalledWith('h1', false);
  });
});
