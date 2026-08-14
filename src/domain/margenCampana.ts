// Margen de campaña = utilidad neta = cobrado - pago a talento - gastos,
// moneda por moneda. Esta misma utilidad neta es la base sobre la que se
// calculan las comisiones de vendedor (3.3): nunca sobre facturación bruta.

import type { MapaMonedas } from './tipos';
import { restarMapas, sumarPorMoneda, type ImporteConMoneda } from './dinero';

export interface MovimientosCampana {
  cobrado: ImporteConMoneda[];
  pagoTalento: ImporteConMoneda[];
  gastos: ImporteConMoneda[];
}

export function margenCampana({ cobrado, pagoTalento, gastos }: MovimientosCampana): MapaMonedas {
  const cobradoPorMoneda = sumarPorMoneda(cobrado);
  const pagosPorMoneda = sumarPorMoneda(pagoTalento);
  const gastosPorMoneda = sumarPorMoneda(gastos);
  return restarMapas(restarMapas(cobradoPorMoneda, pagosPorMoneda), gastosPorMoneda);
}
