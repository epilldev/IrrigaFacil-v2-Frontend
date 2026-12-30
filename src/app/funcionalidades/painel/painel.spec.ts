import { DadosPainel } from '../../nucleo/modelos';
import { criarPagina, criarSessao } from '../../nucleo/teste';
import { Painel } from './painel';

describe('Painel', () => {
  const dados: DadosPainel = {
    umidadeMedia: 35,
    umidadeIdealMinima: 40,
    umidadeIdealMaxima: 70,
    temperaturaMedia: 25,
    ultimaLeituraEm: '2026-12-30T12:00:00Z',
    totalPlantas: 3,
    plantasComAtencao: 1,
    irrigacoesHoje: 2,
    sistemaLigado: true,
    modoAutomatico: true,
    origemLeituras: 'Sensores',
    setoresIrrigando: ['Canteiro'],
    atividades: [],
  };

  it('shows the indicators in the chosen unit', async () => {
    const { elemento } = await criarPagina(
      Painel,
      { obterPainel: async () => dados },
      criarSessao({ unidadeTemperatura: 'Fahrenheit' }),
    );
    const texto = elemento.textContent;
    expect(texto).toContain('35%');
    expect(texto).toContain('Abaixo do ideal');
    expect(texto).toContain('77 °F');
    expect(texto).toContain('Canteiro');
  });

  it('does not present missing readings as zero', async () => {
    const { pagina, elemento } = await criarPagina(Painel, {
      obterPainel: async () => ({ ...dados, umidadeMedia: null, temperaturaMedia: null }),
    });
    expect(pagina.nivelUmidade()).toBe('Sem leituras atuais');
    expect(elemento.textContent).toContain('—');
  });

  it('shows a message when the server is unavailable', async () => {
    const { elemento } = await criarPagina(Painel, {
      obterPainel: () => Promise.reject(new Error()),
    });
    expect(elemento.querySelector('[role=alert]')).not.toBeNull();
  });
});
