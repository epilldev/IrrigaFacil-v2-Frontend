import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { DadosSessao } from './nucleo/modelos';
import { criarPagina, criarSessao } from './nucleo/teste';

describe('App', () => {
  const api = {
    obterPainel: () => new Promise(() => {}),
    obterPainelAdmin: () => new Promise(() => {}),
  };
  const admin: DadosSessao = { ...criarSessao(), perfil: 'Administrador', configuracao: null };

  async function navegar(sessao: DadosSessao | null, rota: string) {
    const pagina = await criarPagina(App, api, sessao, routes);
    await TestBed.inject(Router).navigateByUrl(rota);
    await pagina.fixture.whenStable();
    return { ...pagina, url: TestBed.inject(Router).url };
  }

  it('should render the dashboard on the default route', async () => {
    const { elemento, url } = await navegar(criarSessao(), '/');
    expect(url).toBe('/painel');
    expect(elemento.querySelector('main h1')?.textContent).toContain('Dashboard');
    expect(elemento.querySelector('.sidebar')).not.toBeNull();
  });

  it('sends visitors to the login page, without the menu', async () => {
    const { elemento, url } = await navegar(null, '/plantas');
    expect(url).toBe('/entrar');
    expect(elemento.querySelector('.sidebar')).toBeNull();
  });

  it('keeps each profile in its own area', async () => {
    expect((await navegar(criarSessao(), '/administracao')).url).toBe('/painel');
    TestBed.resetTestingModule();
    expect((await navegar(admin, '/plantas')).url).toBe('/administracao');
  });
});
