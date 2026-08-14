import { describe, it, expect } from 'vitest';
import { sumarPorMoneda, combinarMapas, restarMapas, aplicarPorcentaje } from './dinero';

describe('sumarPorMoneda', () => {
  it('agrupa importes por moneda sin mezclarlos', () => {
    const resultado = sumarPorMoneda([
      { moneda: 'USD', monto: 100 },
      { moneda: 'ARS', monto: 5000 },
      { moneda: 'USD', monto: 50 },
    ]);
    expect(resultado).toEqual({ USD: 150, ARS: 5000 });
  });

  it('devuelve un mapa vacío para una lista vacía', () => {
    expect(sumarPorMoneda([])).toEqual({});
  });
});

describe('combinarMapas', () => {
  it('suma la misma moneda entre varios mapas', () => {
    const resultado = combinarMapas({ USD: 100 }, { USD: 50, ARS: 200 }, { EUR: 10 });
    expect(resultado).toEqual({ USD: 150, ARS: 200, EUR: 10 });
  });
});

describe('restarMapas', () => {
  it('resta moneda por moneda', () => {
    const resultado = restarMapas({ USD: 1000, ARS: 5000 }, { USD: 300 });
    expect(resultado).toEqual({ USD: 700, ARS: 5000 });
  });

  it('trata una moneda que solo está en b como resta desde 0', () => {
    const resultado = restarMapas({ USD: 100 }, { EUR: 40 });
    expect(resultado).toEqual({ USD: 100, EUR: -40 });
  });
});

describe('aplicarPorcentaje', () => {
  it('aplica el porcentaje a cada moneda de forma independiente', () => {
    const resultado = aplicarPorcentaje({ USD: 1000, ARS: 2000 }, 0.3);
    expect(resultado).toEqual({ USD: 300, ARS: 600 });
  });
});
