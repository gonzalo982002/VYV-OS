// Generación del calendario de facturación al ganar una oportunidad (3.2,
// paso 4): pago único, depósito + saldo, N cuotas, o mensual recurrente.

import type { Moneda } from './tipos';

export interface CobroCalendario {
  fecha: string; // ISO yyyy-mm-dd
  monto: number;
  moneda: Moneda;
}

export type ParametrosFacturacion =
  | { regla: 'pago_unico'; total: number; moneda: Moneda; fechaInicio: string }
  | {
      regla: 'deposito_saldo';
      total: number;
      moneda: Moneda;
      fechaInicio: string;
      porcentajeDeposito: number; // 0-1
      fechaSaldo: string;
    }
  | {
      regla: 'cuotas';
      total: number;
      moneda: Moneda;
      fechaInicio: string;
      cantidadCuotas: number;
    }
  | {
      regla: 'mensual';
      montoMensual: number;
      moneda: Moneda;
      fechaInicio: string;
      duracionMeses: number;
    };

function sumarMeses(fechaIso: string, meses: number): string {
  const [anio, mes, dia] = fechaIso.split('-').map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1 + meses, dia));
  return fecha.toISOString().slice(0, 10);
}

// Redondea a centavos para evitar arrastre de error de punto flotante.
function redondear(monto: number): number {
  return Math.round(monto * 100) / 100;
}

export function generarCalendarioFacturacion(params: ParametrosFacturacion): CobroCalendario[] {
  switch (params.regla) {
    case 'pago_unico':
      return [{ fecha: params.fechaInicio, monto: params.total, moneda: params.moneda }];

    case 'deposito_saldo': {
      if (params.porcentajeDeposito <= 0 || params.porcentajeDeposito >= 1) {
        throw new Error('porcentajeDeposito debe estar entre 0 y 1 (exclusivo).');
      }
      const deposito = redondear(params.total * params.porcentajeDeposito);
      const saldo = redondear(params.total - deposito);
      return [
        { fecha: params.fechaInicio, monto: deposito, moneda: params.moneda },
        { fecha: params.fechaSaldo, monto: saldo, moneda: params.moneda },
      ];
    }

    case 'cuotas': {
      if (params.cantidadCuotas < 1) {
        throw new Error('cantidadCuotas debe ser al menos 1.');
      }
      const cuotaBase = redondear(params.total / params.cantidadCuotas);
      const cuotas: CobroCalendario[] = [];
      let acumulado = 0;
      for (let i = 0; i < params.cantidadCuotas; i++) {
        const esUltima = i === params.cantidadCuotas - 1;
        const monto = esUltima ? redondear(params.total - acumulado) : cuotaBase;
        acumulado = redondear(acumulado + monto);
        cuotas.push({ fecha: sumarMeses(params.fechaInicio, i), monto, moneda: params.moneda });
      }
      return cuotas;
    }

    case 'mensual': {
      if (params.duracionMeses < 1) {
        throw new Error('duracionMeses debe ser al menos 1.');
      }
      return Array.from({ length: params.duracionMeses }, (_, i) => ({
        fecha: sumarMeses(params.fechaInicio, i),
        monto: params.montoMensual,
        moneda: params.moneda,
      }));
    }
  }
}
