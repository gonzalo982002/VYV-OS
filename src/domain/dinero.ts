// Agregación multi-moneda (3.4). Sin conversión automática en ningún
// cálculo de negocio: cada función devuelve un mapa { moneda: importe } y
// nunca suma monedas distintas dentro de la misma cifra.

import type { MapaMonedas, Moneda } from './tipos';

export interface ImporteConMoneda {
  moneda: Moneda;
  monto: number;
}

export function sumarPorMoneda(items: ImporteConMoneda[]): MapaMonedas {
  const resultado: MapaMonedas = {};
  for (const item of items) {
    resultado[item.moneda] = (resultado[item.moneda] ?? 0) + item.monto;
  }
  return resultado;
}

// Combina varios mapas sumando los importes de la misma moneda entre sí.
// Nunca mezcla una moneda con otra.
export function combinarMapas(...mapas: MapaMonedas[]): MapaMonedas {
  const resultado: MapaMonedas = {};
  for (const mapa of mapas) {
    for (const [moneda, monto] of Object.entries(mapa)) {
      resultado[moneda] = (resultado[moneda] ?? 0) + monto;
    }
  }
  return resultado;
}

// a - b, moneda por moneda. Una moneda presente en b pero no en a se trata
// como resta desde 0 en esa moneda (nunca se ignora ni se convierte).
export function restarMapas(a: MapaMonedas, b: MapaMonedas): MapaMonedas {
  const monedas = new Set([...Object.keys(a), ...Object.keys(b)]);
  const resultado: MapaMonedas = {};
  for (const moneda of monedas) {
    resultado[moneda] = (a[moneda] ?? 0) - (b[moneda] ?? 0);
  }
  return resultado;
}

export function aplicarPorcentaje(mapa: MapaMonedas, porcentaje: number): MapaMonedas {
  const resultado: MapaMonedas = {};
  for (const [moneda, monto] of Object.entries(mapa)) {
    resultado[moneda] = monto * porcentaje;
  }
  return resultado;
}
