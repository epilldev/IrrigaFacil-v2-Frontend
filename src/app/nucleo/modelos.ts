/** Contratos da API do IrrigaFácil. Temperaturas trafegam sempre em Celsius. */

export type Perfil = 'Produtor' | 'Administrador';
export type OrigemLeitura = 'Sensores' | 'Manual';
export type UnidadeTemperatura = 'Celsius' | 'Fahrenheit';
export type TipoSensor = 'UmidadeSolo' | 'TemperaturaAmbiente' | 'Luminosidade';
export type SituacaoSensor = 'Online' | 'Offline' | 'SemLeitura' | 'Manual';
export type CondicaoPlanta = 'SemDados' | 'Saudavel' | 'Atencao' | 'Critico';
export type TipoEvento = 'Irrigacao' | 'Sensor' | 'Sistema';
export type StatusEvento = 'Concluido' | 'Alerta' | 'Informativo';

export interface Configuracao {
  origemLeituras: OrigemLeitura;
  unidadeTemperatura: UnidadeTemperatura;
  atualizacaoAutomatica: boolean;
  intervaloAtualizacaoSegundos: number;
  notificarIrrigacao: boolean;
  notificarSensores: boolean;
  notificarSistema: boolean;
  confirmarComandos: boolean;
  possuiChaveDispositivo: boolean;
}

export interface DadosSessao {
  usuarioId: string;
  nome: string;
  email: string;
  perfil: Perfil;
  nomeHorta: string | null;
  localizacao: string | null;
  configuracao: Configuracao | null;
}

export interface Credenciais {
  email: string;
  senha: string;
}

export interface Cadastro extends Credenciais {
  nomeHorta: string;
  localizacao: string;
  nome: string;
}

export interface DadosPerfil {
  nome: string;
  nomeHorta: string | null;
  localizacao: string | null;
}

export interface DadosSetor {
  nome: string;
  descricao: string;
  duracaoMinutos: number;
  vazaoLitrosPorMinuto: number;
}

export interface Setor extends DadosSetor {
  id: string;
}

export interface DadosPlanta {
  nome: string;
  especie: string;
  setorId: string;
  umidadeMinima: number;
  umidadeMaxima: number;
  temperaturaMinima: number;
  temperaturaMaxima: number;
  ativa: boolean;
}

export interface Planta extends DadosPlanta {
  id: string;
  localizacao: string;
  umidade: number | null;
  temperatura: number | null;
  condicao: CondicaoPlanta;
}

export interface DadosSensor {
  nome: string;
  codigo: string;
  tipo: TipoSensor;
  setorId: string;
}

export interface Sensor extends DadosSensor {
  id: string;
  localizacao: string;
  ultimoValor: number | null;
  ultimaLeituraEm: string | null;
  situacao: SituacaoSensor;
}

export interface Leitura {
  valor: number;
  origem: OrigemLeitura;
  registradaEm: string;
}

export interface SetorIrrigacao extends Setor {
  plantas: string[];
  umidade: number | null;
  ativo: boolean;
  fimPrevisto: string | null;
}

export interface DadosProgramacao {
  nome: string;
  setorId: string;
  /** Horário local, no formato HH:mm ou HH:mm:ss. */
  horario: string;
  /** Dias da semana, de 0 (domingo) a 6 (sábado). */
  dias: number[];
  duracaoMinutos: number;
  ativa: boolean;
}

export interface Programacao extends DadosProgramacao {
  id: string;
  nomeSetor: string;
}

export interface EstadoIrrigacao {
  sistemaLigado: boolean;
  modoAutomatico: boolean;
  consumoLitrosHoje: number;
  minutosHoje: number;
  setores: SetorIrrigacao[];
  programacoes: Programacao[];
}

export interface Evento {
  id: string;
  tipo: TipoEvento;
  status: StatusEvento;
  titulo: string;
  descricao: string;
  localizacao: string;
  ocorridoEm: string;
}

export interface FiltroHistorico {
  tipo: TipoEvento | '';
  busca: string;
  pagina: number;
  tamanho: number;
}

export interface PaginaHistorico {
  itens: Evento[];
  totalFiltrado: number;
  total: number;
  totalIrrigacoes: number;
  totalSensores: number;
  totalAlertas: number;
}

export interface DadosPainel {
  umidadeMedia: number | null;
  umidadeIdealMinima: number | null;
  umidadeIdealMaxima: number | null;
  temperaturaMedia: number | null;
  ultimaLeituraEm: string | null;
  totalPlantas: number;
  plantasComAtencao: number;
  irrigacoesHoje: number;
  sistemaLigado: boolean;
  modoAutomatico: boolean;
  origemLeituras: OrigemLeitura;
  setoresIrrigando: string[];
  atividades: Evento[];
}

export interface HortaAdmin {
  id: string;
  nome: string;
  localizacao: string;
  ativa: boolean;
  dataCadastro: string;
  responsavel: string;
  email: string;
  origemLeituras: OrigemLeitura;
  sistemaLigado: boolean;
  modoAutomatico: boolean;
  totalSetores: number;
  totalPlantas: number;
  totalSensores: number;
  sensoresOnline: number;
  setoresIrrigando: number;
  ultimaAtividade: string | null;
}

export interface PainelAdmin {
  totalHortas: number;
  hortasAtivas: number;
  totalPlantas: number;
  totalSensores: number;
  hortasIrrigando: number;
  hortas: HortaAdmin[];
}

export interface DetalheHortaAdmin {
  horta: HortaAdmin;
  atividades: Evento[];
}
