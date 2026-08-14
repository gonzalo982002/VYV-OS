// Comisiones de vendedor (3.3). El porcentaje se aplica sobre la utilidad
// neta de la campaña (margenCampana), nunca sobre la facturación bruta.
// Simplificación pedida para v2: el cálculo se conserva igual — es
// correcto y ya está probado — la interfaz que lo simplifica vive en
// features/, no acá.

import type { CasoComision, MapaMonedas } from './tipos';
import { aplicarPorcentaje } from './dinero';

const PORCENTAJE_POR_CASO: Record<
  Exclude<CasoComision, 'referido' | 'recurrente_delegada'>,
  number
> = {
  delegada_implementar: 0.15,
  conseguida_cerrada: 0.3,
  recurrente_gestiona: 0.3,
};

const PORCENTAJE_RECURRENTE_DELEGADA = { gestion: 0.2, implementacion: 0.1 };

export interface ReglaComision {
  caso: CasoComision;
  // Solo aplica a 'referido': rango 5-10, requiere aprobación explícita del
  // admin — es el único caso no automático.
  porcentajeReferido?: number;
  aprobadoPorAdmin?: boolean;
}

export interface ComisionCalculada {
  gestion: MapaMonedas;
  // Solo presente en el caso 'recurrente_delegada' (10% para quien implementa).
  implementacion?: MapaMonedas;
}

export function calcularComision(
  utilidadNeta: MapaMonedas,
  regla: ReglaComision,
): ComisionCalculada {
  if (regla.caso === 'recurrente_delegada') {
    return {
      gestion: aplicarPorcentaje(utilidadNeta, PORCENTAJE_RECURRENTE_DELEGADA.gestion),
      implementacion: aplicarPorcentaje(utilidadNeta, PORCENTAJE_RECURRENTE_DELEGADA.implementacion),
    };
  }

  if (regla.caso === 'referido') {
    if (regla.porcentajeReferido === undefined || regla.porcentajeReferido < 5 || regla.porcentajeReferido > 10) {
      throw new Error('El caso "referido" requiere un porcentaje entre 5 y 10.');
    }
    if (!regla.aprobadoPorAdmin) {
      throw new Error('La comisión de un contacto referido requiere aprobación del admin.');
    }
    return { gestion: aplicarPorcentaje(utilidadNeta, regla.porcentajeReferido / 100) };
  }

  return { gestion: aplicarPorcentaje(utilidadNeta, PORCENTAJE_POR_CASO[regla.caso]) };
}

// Mínimo garantizado mensual (configurable, default 350): se absorbe, no
// se suma. No hay arrastre entre meses. Solo cuenta comisión efectivamente
// cobrada. El mínimo está atado a una sola moneda (la moneda base de la
// organización) — nunca se suman monedas distintas para compararlas contra
// el mínimo.
export function pagoMensualVendedor(
  comisionGeneradaYCobrada: number,
  minimoGarantizado: number,
): number {
  return Math.max(comisionGeneradaYCobrada, minimoGarantizado);
}
