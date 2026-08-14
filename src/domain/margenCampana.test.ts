import { describe, it, expect } from 'vitest';
import { margenCampana } from './margenCampana';

describe('margenCampana', () => {
  it('calcula cobrado - pago a talento - gastos por moneda', () => {
    const resultado = margenCampana({
      cobrado: [{ moneda: 'USD', monto: 1000 }],
      pagoTalento: [{ moneda: 'USD', monto: 400 }],
      gastos: [{ moneda: 'USD', monto: 100 }],
    });
    expect(resultado).toEqual({ USD: 500 });
  });

  it('mantiene monedas separadas sin convertir', () => {
    const resultado = margenCampana({
      cobrado: [
        { moneda: 'USD', monto: 1000 },
        { moneda: 'ARS', monto: 200000 },
      ],
      pagoTalento: [{ moneda: 'USD', monto: 300 }],
      gastos: [{ moneda: 'ARS', monto: 50000 }],
    });
    expect(resultado).toEqual({ USD: 700, ARS: 150000 });
  });

  it('sin movimientos, el margen es un mapa vacío', () => {
    expect(margenCampana({ cobrado: [], pagoTalento: [], gastos: [] })).toEqual({});
  });
});
