import { provideHttpClient } from '@angular/common/http';
import { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Routes } from '@angular/router';
import { Api } from './api';
import { Configuracao, DadosSessao } from './modelos';
import { Sessao } from './sessao';

/** Apoio aos testes: sessão de exemplo e criação de páginas com a API simulada. */

export const CONFIGURACAO: Configuracao = {
  origemLeituras: 'Sensores',
  unidadeTemperatura: 'Celsius',
  atualizacaoAutomatica: false,
  intervaloAtualizacaoSegundos: 30,
  notificarIrrigacao: true,
  notificarSensores: true,
  notificarSistema: true,
  confirmarComandos: false,
  possuiChaveDispositivo: false,
};

export function criarSessao(configuracao: Partial<Configuracao> = {}): DadosSessao {
  return {
    usuarioId: 'u1',
    nome: 'Maria',
    email: 'maria@teste.com',
    perfil: 'Produtor',
    nomeHorta: 'Horta Verde',
    localizacao: 'Centro',
    configuracao: { ...CONFIGURACAO, ...configuracao },
  };
}

export async function criarPagina<T>(
  pagina: Type<T>,
  api: Partial<Record<keyof Api, unknown>>,
  sessao: DadosSessao | null = criarSessao(),
  rotas: Routes = [{ path: '**', children: [] }],
): Promise<{ fixture: ComponentFixture<T>; pagina: T; elemento: HTMLElement; sessao: Sessao }> {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideRouter(rotas),
      { provide: Api, useValue: api },
    ],
  });
  const servico = TestBed.inject(Sessao);
  servico.definir(sessao);

  const fixture = TestBed.createComponent(pagina);
  await fixture.whenStable();
  return {
    fixture,
    pagina: fixture.componentInstance,
    elemento: fixture.nativeElement as HTMLElement,
    sessao: servico,
  };
}
