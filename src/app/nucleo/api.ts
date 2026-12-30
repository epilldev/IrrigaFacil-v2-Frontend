import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  Cadastro,
  Configuracao,
  Credenciais,
  DadosPainel,
  DadosPerfil,
  DadosPlanta,
  DadosProgramacao,
  DadosSensor,
  DadosSessao,
  DadosSetor,
  DetalheHortaAdmin,
  EstadoIrrigacao,
  FiltroHistorico,
  Leitura,
  PaginaHistorico,
  PainelAdmin,
  Planta,
  Programacao,
  Sensor,
  Setor,
} from './modelos';

/**
 * Acesso à API do IrrigaFácil.
 * A sessão é mantida pelo servidor em um cookie inacessível ao JavaScript.
 */
@Injectable({ providedIn: 'root' })
export class Api {
  private readonly http = inject(HttpClient);

  // Autenticação
  obterSessao = () => this.get<DadosSessao | null>('autenticacao/sessao');
  entrar = (dados: Credenciais) => this.post<DadosSessao>('autenticacao/entrar', dados);
  cadastrar = (dados: Cadastro) => this.post<DadosSessao>('autenticacao/cadastro', dados);
  sair = () => this.post<void>('autenticacao/sair');
  atualizarPerfil = (dados: DadosPerfil) => this.put<DadosSessao>('autenticacao/perfil', dados);
  alterarSenha = (senhaAtual: string, novaSenha: string) =>
    this.put<void>('autenticacao/senha', { senhaAtual, novaSenha });

  // Consultas
  obterPainel = () => this.get<DadosPainel>('painel');
  obterHistorico = (filtro: FiltroHistorico) => {
    const { tipo, ...demais } = filtro;
    return this.get<PaginaHistorico>('historico', tipo ? { tipo, ...demais } : demais);
  };

  // Setores
  listarSetores = () => this.get<Setor[]>('setores');
  salvarSetor = (dados: DadosSetor, id?: string) => this.salvar<Setor>('setores', dados, id);
  excluirSetor = (id: string) => this.delete(`setores/${id}`);

  // Plantas
  listarPlantas = () => this.get<Planta[]>('plantas');
  salvarPlanta = (dados: DadosPlanta, id?: string) => this.salvar<Planta>('plantas', dados, id);
  excluirPlanta = (id: string) => this.delete(`plantas/${id}`);

  // Sensores
  listarSensores = () => this.get<Sensor[]>('sensores');
  salvarSensor = (dados: DadosSensor, id?: string) => this.salvar<Sensor>('sensores', dados, id);
  excluirSensor = (id: string) => this.delete(`sensores/${id}`);
  listarLeituras = (id: string) => this.get<Leitura[]>(`sensores/${id}/leituras`);
  registrarLeitura = (id: string, valor: number) =>
    this.post<Sensor>(`sensores/${id}/leituras`, { valor });

  // Irrigação
  obterIrrigacao = () => this.get<EstadoIrrigacao>('irrigacao');
  definirSistema = (ligado: boolean) =>
    this.put<EstadoIrrigacao>('irrigacao/sistema', { ligado });
  definirModo = (automatico: boolean) =>
    this.put<EstadoIrrigacao>('irrigacao/modo', { automatico });
  acionarSetor = (id: string, ligar: boolean) =>
    this.post<EstadoIrrigacao>(`irrigacao/setores/${id}/${ligar ? 'ligar' : 'desligar'}`);
  salvarProgramacao = (dados: DadosProgramacao, id?: string) =>
    this.salvar<Programacao>('irrigacao/programacoes', dados, id);
  excluirProgramacao = (id: string) => this.delete(`irrigacao/programacoes/${id}`);

  // Configurações
  salvarConfiguracao = (dados: Configuracao) => this.put<Configuracao>('configuracoes', dados);
  gerarChaveDispositivo = () => this.post<{ chave: string }>('configuracoes/chave-dispositivo');

  // Administração
  obterPainelAdmin = () => this.get<PainelAdmin>('admin/hortas');
  obterHortaAdmin = (id: string) => this.get<DetalheHortaAdmin>(`admin/hortas/${id}`);
  definirSituacaoHorta = (id: string, ativa: boolean) =>
    this.put<void>(`admin/hortas/${id}/situacao`, { ativa });
  redefinirSenha = (id: string) =>
    this.post<{ senha: string }>(`admin/hortas/${id}/redefinir-senha`);

  private get<T>(rota: string, params?: Record<string, string | number>): Promise<T> {
    return firstValueFrom(this.http.get<T>(`/api/${rota}`, { params }));
  }

  private post<T>(rota: string, corpo: unknown = null): Promise<T> {
    return firstValueFrom(this.http.post<T>(`/api/${rota}`, corpo));
  }

  private put<T>(rota: string, corpo: unknown): Promise<T> {
    return firstValueFrom(this.http.put<T>(`/api/${rota}`, corpo));
  }

  private delete(rota: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`/api/${rota}`));
  }

  /** Atualiza o registro quando há identificador; caso contrário, cria um novo. */
  private salvar<T>(rota: string, dados: unknown, id?: string): Promise<T> {
    return id ? this.put<T>(`${rota}/${id}`, dados) : this.post<T>(rota, dados);
  }
}
