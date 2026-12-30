import { HttpErrorResponse } from '@angular/common/http';
import { criarPagina, criarSessao } from '../../nucleo/teste';
import { CadastroHorta } from './cadastro';
import { Entrar } from './entrar';

describe('Acesso', () => {
  it('starts the session with valid credentials', async () => {
    const { pagina, sessao } = await criarPagina(
      Entrar, { entrar: async () => criarSessao() }, null
    );
    pagina.formulario.setValue({ email: 'maria@teste.com', senha: 'segredo-123' });
    await pagina.entrar();
    expect(sessao.usuario()?.nome).toBe('Maria');
  });

  it('shows the reason when the login is refused', async () => {
    const erro = new HttpErrorResponse({
      status: 401, error: { detail: 'E-mail ou senha incorretos.' }
    });
    const { pagina, elemento, fixture } = await criarPagina(
      Entrar, { entrar: () => Promise.reject(erro) }, null
    );
    pagina.formulario.setValue({ email: 'maria@teste.com', senha: 'errada' });
    await pagina.entrar();
    await fixture.whenStable();
    expect(elemento.querySelector('[role=alert]')?.textContent).toBe('E-mail ou senha incorretos.');
  });

  it('requires a password with at least 8 characters', async () => {
    const cadastrar = vi.fn(async () => criarSessao());
    const { pagina } = await criarPagina(CadastroHorta, { cadastrar }, null);
    const dados = { nomeHorta: 'Horta', localizacao: 'Centro', nome: 'Maria', email: 'm@teste.com' };

    pagina.formulario.setValue({ ...dados, senha: '1234567' });
    await pagina.cadastrar();
    expect(cadastrar).not.toHaveBeenCalled();

    pagina.formulario.setValue({ ...dados, senha: '12345678' });
    await pagina.cadastrar();
    expect(cadastrar).toHaveBeenCalledOnce();
  });
});
