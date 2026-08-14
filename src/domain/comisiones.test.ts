import { describe, it, expect } from 'vitest';
import { calcularComision, pagoMensualVendedor } from './comisiones';

const utilidad = { USD: 1000 };

describe('calcularComision', () => {
  it('delegada_implementar aplica 15%', () => {
    const resultado = calcularComision(utilidad, { caso: 'delegada_implementar' });
    expect(resultado).toEqual({ gestion: { USD: 150 } });
  });

  it('conseguida_cerrada aplica 30%', () => {
    const resultado = calcularComision(utilidad, { caso: 'conseguida_cerrada' });
    expect(resultado).toEqual({ gestion: { USD: 300 } });
  });

  it('recurrente_gestiona aplica 30%', () => {
    const resultado = calcularComision(utilidad, { caso: 'recurrente_gestiona' });
    expect(resultado).toEqual({ gestion: { USD: 300 } });
  });

  it('recurrente_delegada reparte 20% gestión + 10% implementación', () => {
    const resultado = calcularComision(utilidad, { caso: 'recurrente_delegada' });
    expect(resultado).toEqual({ gestion: { USD: 200 }, implementacion: { USD: 100 } });
  });

  it('referido aprobado aplica el porcentaje indicado dentro del rango', () => {
    const resultado = calcularComision(utilidad, {
      caso: 'referido',
      porcentajeReferido: 8,
      aprobadoPorAdmin: true,
    });
    expect(resultado).toEqual({ gestion: { USD: 80 } });
  });

  it('referido sin aprobación del admin lanza error', () => {
    expect(() =>
      calcularComision(utilidad, { caso: 'referido', porcentajeReferido: 8 }),
    ).toThrow(/aprobación del admin/);
  });

  it('referido fuera del rango 5-10 lanza error', () => {
    expect(() =>
      calcularComision(utilidad, { caso: 'referido', porcentajeReferido: 12, aprobadoPorAdmin: true }),
    ).toThrow(/entre 5 y 10/);
  });

  it('nunca convierte monedas: multi-moneda se mantiene separado', () => {
    const resultado = calcularComision({ USD: 1000, ARS: 200000 }, { caso: 'conseguida_cerrada' });
    expect(resultado).toEqual({ gestion: { USD: 300, ARS: 60000 } });
  });
});

describe('pagoMensualVendedor', () => {
  it('paga el mínimo garantizado cuando la comisión generada es menor', () => {
    expect(pagoMensualVendedor(100, 350)).toBe(350);
  });

  it('paga la comisión generada cuando supera el mínimo (se absorbe, no se suma)', () => {
    expect(pagoMensualVendedor(500, 350)).toBe(500);
  });

  it('en el límite exacto, paga ese monto', () => {
    expect(pagoMensualVendedor(350, 350)).toBe(350);
  });
});
