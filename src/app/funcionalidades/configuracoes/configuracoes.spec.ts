import { Configuracao } from '../../nucleo/modelos';
import { criarPagina, criarSessao } from '../../nucleo/teste';
import { Configuracoes } from './configuracoes';

describe('Configuracoes', () => {
  it('saves the reading source chosen on the page', async () => {
    const salvarConfiguracao = vi.fn(async (dados: Configuracao) => dados);
    const { elemento, fixture, sessao } = await criarPagina(Configuracoes, { salvarConfiguracao });

    elemento.querySelector<HTMLInputElement>('input[value=Manual]')!.click();
    const intervalo = elemento.querySelector<HTMLSelectElement>('#intervalo')!;
    intervalo.value = [...intervalo.options].find(o => o.text === 'A cada 1 minuto')!.value;
    intervalo.dispatchEvent(new Event('change'));
    elemento.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(salvarConfiguracao).toHaveBeenCalledWith(
      expect.objectContaining({ origemLeituras: 'Manual', intervaloAtualizacaoSegundos: 60 })
    );
    expect(sessao.configuracao()?.origemLeituras).toBe('Manual');
  });

  it('starts from the saved preferences and restores the defaults', async () => {
    const { pagina } = await criarPagina(
      Configuracoes, {}, criarSessao({ origemLeituras: 'Manual', notificarSistema: false })
    );
    expect(pagina.preferencias.value).toMatchObject({
      origemLeituras: 'Manual', notificarSistema: false
    });
    pagina.restaurarPadrao();
    expect(pagina.preferencias.value).toMatchObject({
      origemLeituras: 'Sensores', notificarSistema: true
    });
  });

  it('shows a generated device key', async () => {
    const { pagina, elemento, fixture, sessao } = await criarPagina(
      Configuracoes, { gerarChaveDispositivo: async () => ({ chave: 'abc123' }) }
    );
    await pagina.gerarChave();
    await fixture.whenStable();
    expect(elemento.querySelector('.secret')?.textContent).toBe('abc123');
    expect(sessao.configuracao()?.possuiChaveDispositivo).toBe(true);
  });
});
