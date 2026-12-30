import { Pipe, PipeTransform } from '@angular/core';
import { TipoEvento, TipoSensor, UnidadeTemperatura } from '../nucleo/modelos';

const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

/** Converte de Celsius para a unidade escolhida. */
export function deCelsius(valor: number, unidade: UnidadeTemperatura): number {
  return unidade === 'Celsius' ? valor : arredondar((valor * 9) / 5 + 32, 1);
}

/** Converte da unidade escolhida para Celsius. */
export function paraCelsius(valor: number, unidade: UnidadeTemperatura): number {
  return unidade === 'Celsius' ? valor : arredondar(((valor - 32) * 5) / 9, 2);
}

export function simboloTemperatura(unidade: UnidadeTemperatura): string {
  return unidade === 'Celsius' ? '°C' : '°F';
}

/** Apresenta uma medida com sua unidade, ou um traço quando não há leitura. */
export function formatarMedida(
  valor: number | null,
  tipo: TipoSensor,
  unidade: UnidadeTemperatura,
): string {
  if (valor === null) return '—';
  if (tipo === 'UmidadeSolo') return `${numero.format(valor)}%`;
  if (tipo === 'Luminosidade') return `${numero.format(valor)} lux`;
  return `${numero.format(deCelsius(valor, unidade))} ${simboloTemperatura(unidade)}`;
}

/** Uso: `{{ valor | medida: 'UmidadeSolo' }}`. */
@Pipe({ name: 'medida' })
export class MedidaPipe implements PipeTransform {
  transform(
    valor: number | null,
    tipo: TipoSensor,
    unidade: UnidadeTemperatura = 'Celsius',
  ): string {
    return formatarMedida(valor, tipo, unidade);
  }
}

export const ICONES_EVENTO: Record<TipoEvento, string> = {
  Irrigacao: '💧',
  Sensor: '📡',
  Sistema: '⚙️',
};

function arredondar(valor: number, casas: number): number {
  const fator = 10 ** casas;
  return Math.round(valor * fator) / fator;
}
