import { EstadoIrrigacao } from '../../nucleo/modelos';
import { criarPagina, criarSessao } from '../../nucleo/teste';
import { Irrigacao } from './irrigacao';

describe('Irrigacao', () => {
  const estado: EstadoIrrigacao = {
    sistemaLigado: true, modoAutomatico: true, consumoLitrosHoje: 0, minutosHoje: 0,
    setores: [{
      id: 's1', nome: 'Canteiro', descricao: '', plantas: [], umidade: null, duracaoMinutos: 15,
      vazaoLitrosPorMinuto: 2, ativo: false, fimPrevisto: null,
    }],
    programacoes: [],
  };
  const setor = estado.setores[0];

  afterEach(() => vi.restoreAllMocks());

  it('only allows starting a sector in manual mode with the system on', async () => {
    const { pagina } = await criarPagina(Irrigacao, { obterIrrigacao: async () => estado });
    const manual = { ...estado, modoAutomatico: false };

    expect(pagina.podeAcionar(estado, setor)).toBe(false);
    expect(pagina.podeAcionar(manual, setor)).toBe(true);
    expect(pagina.podeAcionar({ ...manual, sistemaLigado: false }, setor)).toBe(false);
    // Desligar é permitido em qualquer situação.
    expect(pagina.podeAcionar(estado, { ...setor, ativo: true })).toBe(true);
  });

  it('describes a system that is on but idle as waiting', async () => {
    const { elemento } = await criarPagina(Irrigacao, { obterIrrigacao: async () => estado });
    expect(elemento.querySelector('.control-banner h2')?.textContent).toBe('Sistema em espera');
  });

  it('asks for confirmation only when the preference is enabled', async () => {
    const definirSistema = vi.fn(async () => ({ ...estado, sistemaLigado: false }));
    const perguntar = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const { pagina, sessao } = await criarPagina(
      Irrigacao, { obterIrrigacao: async () => estado, definirSistema },
      criarSessao({ confirmarComandos: true })
    );

    await pagina.alternarSistema(estado);
    expect(definirSistema).not.toHaveBeenCalled();

    sessao.definir(criarSessao({ confirmarComandos: false }));
    await pagina.alternarSistema(estado);
    expect(perguntar).toHaveBeenCalledTimes(1);
    expect(definirSistema).toHaveBeenCalledWith(false);
    expect(pagina.dados.valor()?.sistemaLigado).toBe(false);
  });

  it('requires at least one day in a schedule', async () => {
    const salvarProgramacao = vi.fn();
    const { pagina } = await criarPagina(
      Irrigacao, { obterIrrigacao: async () => estado, salvarProgramacao }
    );
    pagina.abrirProgramacao();
    pagina.formularioProgramacao.patchValue({ nome: 'Matinal' });
    pagina.diasSelecionados.set([]);
    await pagina.salvarProgramacao();
    expect(salvarProgramacao).not.toHaveBeenCalled();

    pagina.alternarDia(1);
    await pagina.salvarProgramacao();
    expect(salvarProgramacao).toHaveBeenCalledWith(
      expect.objectContaining({ dias: [1], horario: '07:00', setorId: 's1' }), undefined
    );
  });
});
