import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { deCelsius, formatarMedida, paraCelsius } from '../utils/formatos';
import { interceptadorSessao } from './acesso';
import { Dados, mensagemDeErro, Operacao } from './operacao';
import { Sessao } from './sessao';
import { criarSessao } from './teste';

describe('mensagemDeErro', () => {
  const criar = (status: number, error?: unknown) => new HttpErrorResponse({ status, error });

  it('prefers validation messages, then the problem detail', () => {
    expect(mensagemDeErro(criar(400, { errors: { Nome: ['Informe o nome.'] } }))).toBe(
      'Informe o nome.',
    );
    expect(mensagemDeErro(criar(409, { detail: 'Já existe.' }))).toBe('Já existe.');
    expect(mensagemDeErro(criar(0))).toContain('conectar');
    expect(mensagemDeErro(criar(429))).toContain('Muitas tentativas');
  });
});

describe('Operacao', () => {
  it('reports success and failure, and ignores repeated clicks', async () => {
    const operacao = new Operacao();
    let concluir = () => {};
    const primeira = operacao.executar(() => new Promise<void>((r) => (concluir = r)), 'Feito.');
    expect(await operacao.executar(async () => {})).toBe(false);
    concluir();
    expect(await primeira).toBe(true);
    expect(operacao.sucesso()).toBe('Feito.');

    expect(await operacao.executar(() => Promise.reject(new Error()))).toBe(false);
    expect(operacao.erro()).not.toBe('');
    expect(operacao.ocupado()).toBe(false);
  });
});

describe('Dados', () => {
  it('discards responses that arrive after a newer value', async () => {
    let responder = (_: string) => {};
    const dados = new Dados(() => new Promise<string>((r) => (responder = r)));
    const busca = dados.carregar();
    dados.definir('novo');
    responder('antigo');
    await busca;
    expect(dados.valor()).toBe('novo');
  });
});

describe('formatos', () => {
  it('converts temperatures without losing the typed value', () => {
    expect(deCelsius(25, 'Fahrenheit')).toBe(77);
    for (const valor of [64.4, 71, 86.5])
      expect(deCelsius(paraCelsius(valor, 'Fahrenheit'), 'Fahrenheit')).toBe(valor);
  });

  it('formats measurements by type', () => {
    expect(formatarMedida(null, 'UmidadeSolo', 'Celsius')).toBe('—');
    expect(formatarMedida(55.5, 'UmidadeSolo', 'Celsius')).toBe('55,5%');
    expect(formatarMedida(0, 'TemperaturaAmbiente', 'Fahrenheit')).toBe('32 °F');
  });
});

describe('interceptadorSessao', () => {
  it('clears the session and returns to the login page on 401', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([interceptadorSessao])),
        provideHttpClientTesting(),
      ],
    });
    const sessao = TestBed.inject(Sessao);
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    sessao.definir(criarSessao());

    TestBed.inject(HttpClient).get('/api/painel').subscribe({ error: () => {} });
    TestBed.inject(HttpTestingController)
      .expectOne('/api/painel')
      .flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(sessao.usuario()).toBeNull();
    expect(navegar).toHaveBeenCalledWith('/entrar');
  });
});
