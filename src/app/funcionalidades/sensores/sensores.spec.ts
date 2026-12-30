import { Sensor } from '../../nucleo/modelos';
import { criarPagina, criarSessao } from '../../nucleo/teste';
import { Sensores } from './sensores';

describe('Sensores', () => {
  const base: Sensor = {
    id: '1', nome: 'Sensor 01', codigo: 'umid-01', tipo: 'UmidadeSolo', setorId: 's1',
    localizacao: 'Horta', ultimoValor: 50, ultimaLeituraEm: '2026-12-30T12:00:00Z', situacao: 'Online',
  };
  const sensores: Sensor[] = [
    base,
    { ...base, id: '2', nome: 'Sensor 02', codigo: 'temp-01', tipo: 'TemperaturaAmbiente',
      localizacao: 'Estufa', situacao: 'Offline' },
  ];
  const registrarLeitura = vi.fn(async () => base);

  const criar = (sessao = criarSessao()) => criarPagina(Sensores, {
    listarSensores: async () => sensores, listarSetores: async () => [], registrarLeitura,
  }, sessao);

  const botaoLeitura = (elemento: HTMLElement) =>
    [...elemento.querySelectorAll('button')].find(b => b.textContent?.includes('Informar leitura'));

  it('filters sensors by name, type, and location without matching accents', async () => {
    const { pagina } = await criar();
    pagina.termoPesquisa.set('TEMPERATURA');
    expect(pagina.sensoresFiltrados().map(s => s.id)).toEqual(['2']);
    pagina.termoPesquisa.set('umidade do solo');
    expect(pagina.sensoresFiltrados().map(s => s.id)).toEqual(['1']);
    expect([pagina.sensoresOnline(), pagina.sensoresOffline()]).toEqual([1, 1]);
  });

  it('only allows manual readings when that source is selected', async () => {
    const { elemento, sessao, fixture } = await criar();
    expect(botaoLeitura(elemento)).toBeUndefined();

    sessao.definir(criarSessao({ origemLeituras: 'Manual' }));
    await fixture.whenStable();
    expect(botaoLeitura(elemento)).toBeDefined();
  });

  it('converts a manual temperature to Celsius', async () => {
    const { pagina, elemento, fixture } = await criar(
      criarSessao({ origemLeituras: 'Manual', unidadeTemperatura: 'Fahrenheit' })
    );
    pagina.abrirLeitura(sensores[1]);
    await fixture.whenStable();
    const campo = elemento.querySelector<HTMLInputElement>('#valor')!;
    campo.value = '77';
    campo.dispatchEvent(new Event('input'));
    campo.form!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    expect(registrarLeitura).toHaveBeenCalledWith('2', 25);
  });
});
