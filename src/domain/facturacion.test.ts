import { describe, it, expect } from 'vitest';
import { generarCalendarioFacturacion } from './facturacion';

describe('generarCalendarioFacturacion', () => {
  it('pago_unico genera un solo cobro por el total', () => {
    const resultado = generarCalendarioFacturacion({
      regla: 'pago_unico',
      total: 1000,
      moneda: 'USD',
      fechaInicio: '2026-01-10',
    });
    expect(resultado).toEqual([{ fecha: '2026-01-10', monto: 1000, moneda: 'USD' }]);
  });

  it('deposito_saldo divide el total en depósito + saldo', () => {
    const resultado = generarCalendarioFacturacion({
      regla: 'deposito_saldo',
      total: 1000,
      moneda: 'USD',
      fechaInicio: '2026-01-10',
      porcentajeDeposito: 0.5,
      fechaSaldo: '2026-02-10',
    });
    expect(resultado).toEqual([
      { fecha: '2026-01-10', monto: 500, moneda: 'USD' },
      { fecha: '2026-02-10', monto: 500, moneda: 'USD' },
    ]);
  });

  it('cuotas reparte el total en N cuotas mensuales que suman exacto', () => {
    const resultado = generarCalendarioFacturacion({
      regla: 'cuotas',
      total: 1000,
      moneda: 'USD',
      fechaInicio: '2026-01-10',
      cantidadCuotas: 3,
    });
    expect(resultado).toHaveLength(3);
    expect(resultado.map((c) => c.fecha)).toEqual(['2026-01-10', '2026-02-10', '2026-03-10']);
    const suma = resultado.reduce((acc, c) => acc + c.monto, 0);
    expect(Math.round(suma * 100) / 100).toBe(1000);
  });

  it('cuotas no exactas ajusta el resto en la última cuota', () => {
    const resultado = generarCalendarioFacturacion({
      regla: 'cuotas',
      total: 100,
      moneda: 'USD',
      fechaInicio: '2026-01-10',
      cantidadCuotas: 3,
    });
    expect(resultado.map((c) => c.monto)).toEqual([33.33, 33.33, 33.34]);
  });

  it('mensual genera un cobro recurrente por duracionMeses', () => {
    const resultado = generarCalendarioFacturacion({
      regla: 'mensual',
      montoMensual: 200,
      moneda: 'USD',
      fechaInicio: '2026-01-10',
      duracionMeses: 4,
    });
    expect(resultado).toHaveLength(4);
    expect(resultado.every((c) => c.monto === 200)).toBe(true);
    expect(resultado.map((c) => c.fecha)).toEqual([
      '2026-01-10',
      '2026-02-10',
      '2026-03-10',
      '2026-04-10',
    ]);
  });

  it('deposito_saldo fuera de rango lanza error', () => {
    expect(() =>
      generarCalendarioFacturacion({
        regla: 'deposito_saldo',
        total: 1000,
        moneda: 'USD',
        fechaInicio: '2026-01-10',
        porcentajeDeposito: 1.2,
        fechaSaldo: '2026-02-10',
      }),
    ).toThrow(/entre 0 y 1/);
  });
});
