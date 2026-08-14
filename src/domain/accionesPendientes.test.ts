import { describe, it, expect } from 'vitest';
import { accionesPendientes, type DatosSistema } from './accionesPendientes';
import type { Usuario } from './tipos';

const HOY = new Date('2026-06-15T12:00:00Z');
const ADMIN: Usuario = { id: 'admin-1', rol: 'admin' };
const VENDEDOR_A: Usuario = { id: 'vend-a', rol: 'vendedor' };
const VENDEDOR_B: Usuario = { id: 'vend-b', rol: 'vendedor' };

function datosVacios(): DatosSistema {
  return { cobros: [], pagos: [], eventos: [], pasos: [], oportunidades: [], campanas: [] };
}

describe('accionesPendientes', () => {
  it('sin datos, devuelve lista vacía', () => {
    expect(accionesPendientes(datosVacios(), ADMIN, HOY)).toEqual([]);
  });

  it('cobro vencido es orden 1 / crítica', () => {
    const datos = datosVacios();
    datos.cobros = [{ id: 'c1', estado: 'pendiente', fechaVencimiento: '2026-06-01', vendedorId: 'vend-a' }];
    const resultado = accionesPendientes(datos, ADMIN, HOY);
    expect(resultado).toEqual([{ entidadTipo: 'cobro', entidadId: 'c1', orden: 1, urgencia: 'critica', titulo: 'Cobro vencido' }]);
  });

  it('pago a talento vencido es orden 2 / crítica', () => {
    const datos = datosVacios();
    datos.pagos = [{ id: 'p1', tipo: 'pago_talento', estado: 'pendiente', fechaVencimiento: '2026-06-01' }];
    const resultado = accionesPendientes(datos, ADMIN, HOY);
    expect(resultado[0]).toMatchObject({ entidadTipo: 'pago', orden: 2, urgencia: 'critica' });
  });

  it('evento de agenda hoy es orden 3 / alta', () => {
    const datos = datosVacios();
    datos.eventos = [{ id: 'e1', fecha: '2026-06-15', responsableId: 'vend-a' }];
    const resultado = accionesPendientes(datos, ADMIN, HOY);
    expect(resultado[0]).toMatchObject({ entidadTipo: 'evento', orden: 3, urgencia: 'alta' });
  });

  it('paso de checklist vencido es orden 4 / alta, no orden 7', () => {
    const datos = datosVacios();
    datos.pasos = [{ id: 's1', estado: 'pendiente', fechaVencimiento: '2026-06-01' }];
    const resultado = accionesPendientes(datos, ADMIN, HOY);
    expect(resultado).toEqual([{ entidadTipo: 'paso', entidadId: 's1', orden: 4, urgencia: 'alta', titulo: 'Paso de checklist vencido' }]);
  });

  it('oportunidad sin actividad hace más de 7 días es orden 5 / alta', () => {
    const datos = datosVacios();
    datos.oportunidades = [{ id: 'o1', etapa: 'propuesta', fechaUltimaActividad: '2026-06-01', vendedorId: 'vend-a' }];
    const resultado = accionesPendientes(datos, ADMIN, HOY);
    expect(resultado[0]).toMatchObject({ entidadTipo: 'oportunidad', orden: 5 });
  });

  it('oportunidad ganada nunca genera acción aunque esté "sin actividad"', () => {
    const datos = datosVacios();
    datos.oportunidades = [{ id: 'o1', etapa: 'ganada', fechaUltimaActividad: null, vendedorId: 'vend-a' }];
    expect(accionesPendientes(datos, ADMIN, HOY)).toEqual([]);
  });

  it('campaña activa sin talentos asignados es orden 6 / media', () => {
    const datos = datosVacios();
    datos.campanas = [{ id: 'camp1', estado: 'activa', talentosAsignadosCount: 0, checklistCompleto: false, dineroPendiente: true }];
    const resultado = accionesPendientes(datos, ADMIN, HOY);
    expect(resultado[0]).toMatchObject({ entidadTipo: 'campana', orden: 6 });
  });

  it('paso pendiente sin vencer es orden 7 / media', () => {
    const datos = datosVacios();
    datos.pasos = [{ id: 's1', estado: 'pendiente', fechaVencimiento: '2026-07-01' }];
    const resultado = accionesPendientes(datos, ADMIN, HOY);
    expect(resultado[0]).toMatchObject({ orden: 7, urgencia: 'media' });
  });

  it('cobro por vencer en menos de 7 días es orden 8 / media', () => {
    const datos = datosVacios();
    datos.cobros = [{ id: 'c1', estado: 'pendiente', fechaVencimiento: '2026-06-18' }];
    const resultado = accionesPendientes(datos, ADMIN, HOY);
    expect(resultado[0]).toMatchObject({ orden: 8, urgencia: 'media' });
  });

  it('cobro pendiente que vence en más de 7 días no genera ninguna acción', () => {
    const datos = datosVacios();
    datos.cobros = [{ id: 'c1', estado: 'pendiente', fechaVencimiento: '2026-07-01' }];
    expect(accionesPendientes(datos, ADMIN, HOY)).toEqual([]);
  });

  it('pago a talento pendiente con campaña ya cobrada es orden 9 / media', () => {
    const datos = datosVacios();
    datos.pagos = [{ id: 'p1', tipo: 'pago_talento', estado: 'pendiente', fechaVencimiento: null, campanaCobradaCompleta: true }];
    const resultado = accionesPendientes(datos, ADMIN, HOY);
    expect(resultado[0]).toMatchObject({ orden: 9 });
  });

  it('checklist completo y sin plata pendiente es orden 10 / baja', () => {
    const datos = datosVacios();
    datos.campanas = [{ id: 'camp1', estado: 'activa', talentosAsignadosCount: 2, checklistCompleto: true, dineroPendiente: false }];
    const resultado = accionesPendientes(datos, ADMIN, HOY);
    expect(resultado[0]).toMatchObject({ orden: 10, urgencia: 'baja' });
  });

  it('una misma entidad nunca aporta más de una fila: se queda con la más urgente', () => {
    const datos = datosVacios();
    // Campaña que califica tanto para "sin talentos" (6) como, hipotéticamente,
    // para el resto de reglas de campaña — el motor debe devolver una sola fila.
    datos.campanas = [{ id: 'camp1', estado: 'activa', talentosAsignadosCount: 0, checklistCompleto: true, dineroPendiente: false }];
    const resultado = accionesPendientes(datos, ADMIN, HOY);
    expect(resultado).toHaveLength(1);
    expect(resultado[0].orden).toBe(6);
  });

  it('ordena el resultado final por urgencia (orden ascendente)', () => {
    const datos = datosVacios();
    datos.campanas = [{ id: 'camp-baja', estado: 'activa', talentosAsignadosCount: 3, checklistCompleto: true, dineroPendiente: false }];
    datos.cobros = [{ id: 'cobro-critico', estado: 'pendiente', fechaVencimiento: '2026-06-01' }];
    datos.eventos = [{ id: 'evt-alta', fecha: '2026-06-15' }];
    const resultado = accionesPendientes(datos, ADMIN, HOY);
    expect(resultado.map((a) => a.entidadId)).toEqual(['cobro-critico', 'evt-alta', 'camp-baja']);
  });

  it('un vendedor solo ve sus propias entidades', () => {
    const datos = datosVacios();
    datos.cobros = [
      { id: 'c-a', estado: 'pendiente', fechaVencimiento: '2026-06-01', vendedorId: 'vend-a' },
      { id: 'c-b', estado: 'pendiente', fechaVencimiento: '2026-06-01', vendedorId: 'vend-b' },
    ];
    const resultadoA = accionesPendientes(datos, VENDEDOR_A, HOY);
    expect(resultadoA).toEqual([{ entidadTipo: 'cobro', entidadId: 'c-a', orden: 1, urgencia: 'critica', titulo: 'Cobro vencido' }]);

    const resultadoB = accionesPendientes(datos, VENDEDOR_B, HOY);
    expect(resultadoB).toEqual([{ entidadTipo: 'cobro', entidadId: 'c-b', orden: 1, urgencia: 'critica', titulo: 'Cobro vencido' }]);
  });

  it('admin ve las entidades de todos los vendedores', () => {
    const datos = datosVacios();
    datos.cobros = [
      { id: 'c-a', estado: 'pendiente', fechaVencimiento: '2026-06-01', vendedorId: 'vend-a' },
      { id: 'c-b', estado: 'pendiente', fechaVencimiento: '2026-06-01', vendedorId: 'vend-b' },
    ];
    const resultado = accionesPendientes(datos, ADMIN, HOY);
    expect(resultado).toHaveLength(2);
  });

  it('un talento solo ve entidades vinculadas a su propio talentoId', () => {
    const datos = datosVacios();
    datos.pagos = [
      { id: 'p-mio', tipo: 'pago_talento', estado: 'pendiente', fechaVencimiento: '2026-06-01', talentoId: 'tal-1' },
      { id: 'p-otro', tipo: 'pago_talento', estado: 'pendiente', fechaVencimiento: '2026-06-01', talentoId: 'tal-2' },
    ];
    const talento: Usuario = { id: 'usr-tal-1', rol: 'talento', talentoId: 'tal-1' };
    const resultado = accionesPendientes(datos, talento, HOY);
    expect(resultado).toEqual([{ entidadTipo: 'pago', entidadId: 'p-mio', orden: 2, urgencia: 'critica', titulo: 'Pago a talento vencido' }]);
  });

  it('sin vendedorId ni talentoId, un vendedor no ve la entidad (regla más estricta)', () => {
    const datos = datosVacios();
    datos.cobros = [{ id: 'c1', estado: 'pendiente', fechaVencimiento: '2026-06-01' }];
    expect(accionesPendientes(datos, VENDEDOR_A, HOY)).toEqual([]);
  });
});
