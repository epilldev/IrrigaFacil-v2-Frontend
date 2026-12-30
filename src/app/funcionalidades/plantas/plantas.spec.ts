import { Planta } from '../../nucleo/modelos';
import { criarPagina, criarSessao } from '../../nucleo/teste';
import { Plantas } from './plantas';

describe('Plantas', () => {
  const base: Planta = {
    id: '1', nome: 'Samambaia', especie: 'Nephrolepis exaltata', setorId: 's1',
    localizacao: 'Varanda', umidadeMinima: 40, umidadeMaxima: 70, temperaturaMinima: 18,
    temperaturaMaxima: 30, ativa: true, umidade: 55, temperatura: 25, condicao: 'Saudavel',
  };
  const plantas: Planta[] = [
    base,
    { ...base, id: '2', nome: 'Lírio-da-Paz', especie: 'Spathiphyllum', condicao: 'Critico' },
    { ...base, id: '3', nome: 'Costela', especie: 'Monstera deliciosa', localizacao: 'Cozinha',
      condicao: 'Atencao', ativa: false },
  ];
  const setores = [{ id: 's1', nome: 'Varanda', descricao: '', duracaoMinutos: 15, vazaoLitrosPorMinuto: 2 }];

  function criar(salvarPlanta = vi.fn(async () => base), sessao = criarSessao()) {
    return criarPagina(Plantas, {
      listarPlantas: async () => plantas, listarSetores: async () => setores, salvarPlanta,
    }, sessao);
  }

  it('filters plants by name, species, and location', async () => {
    const { pagina } = await criar();
    const buscar = (termo: string) => {
      pagina.termoPesquisa.set(termo);
      return pagina.plantasFiltradas().map(planta => planta.id);
    };
    expect(buscar('samambaia')).toEqual(['1']);
    expect(buscar('monstera')).toEqual(['3']);
    expect(buscar('cozinha')).toEqual(['3']);
    expect(buscar('lirio')).toEqual(['2']);
    expect(buscar('   ')).toHaveLength(3);
  });

  it('ignores inactive plants in the health indicators', async () => {
    const { pagina } = await criar();
    expect(pagina.plantasSaudaveis()).toBe(1);
    expect(pagina.plantasComAtencao()).toBe(1);
  });

  it('saves temperatures in Celsius whatever the chosen unit', async () => {
    const salvar = vi.fn(async () => base);
    const { pagina } = await criar(salvar, criarSessao({ unidadeTemperatura: 'Fahrenheit' }));

    pagina.abrir(base);
    expect(pagina.formulario.value.temperaturaMinima).toBe(64.4);
    await pagina.salvar();

    expect(salvar).toHaveBeenCalledWith(
      expect.objectContaining({ temperaturaMinima: 18, temperaturaMaxima: 30, setorId: 's1' }), '1'
    );
    expect(pagina.emEdicao()).toBeNull();
  });

  it('does not send an incomplete form', async () => {
    const salvar = vi.fn(async () => base);
    const { pagina } = await criar(salvar);
    pagina.abrir();
    await pagina.salvar();
    expect(salvar).not.toHaveBeenCalled();
  });
});
