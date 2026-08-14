// El motor de acciones (3.5): reemplaza al dashboard tradicional. Mira
// todo el sistema y devuelve una lista única de acciones, la más urgente
// primero, filtrada por rol. Una misma entidad aporta una sola acción — la
// más urgente, nunca varias filas repetidas.

import type { Urgencia, Usuario } from './tipos';

export type EntidadTipo = 'cobro' | 'pago' | 'evento' | 'paso' | 'oportunidad' | 'campana';

export interface Accion {
  entidadTipo: EntidadTipo;
  entidadId: string;
  orden: number; // 1-10, coincide con la tabla de prioridades de 3.5
  urgencia: Urgencia;
  titulo: string;
}

export interface CobroInfo {
  id: string;
  estado: 'pendiente' | 'completado';
  fechaVencimiento: string | null; // ISO yyyy-mm-dd
  vendedorId?: string;
}

export interface PagoInfo {
  id: string;
  tipo: 'pago_talento' | 'comision';
  estado: 'pendiente' | 'completado';
  fechaVencimiento: string | null;
  vendedorId?: string;
  talentoId?: string;
  campanaCobradaCompleta?: boolean; // usado por la regla 9
}

export interface EventoInfo {
  id: string;
  fecha: string; // ISO yyyy-mm-dd
  responsableId?: string;
  talentoId?: string;
}

export interface PasoInfo {
  id: string;
  estado: 'bloqueado' | 'pendiente' | 'hecho' | 'omitido';
  fechaVencimiento: string | null;
  vendedorId?: string;
}

export interface OportunidadInfo {
  id: string;
  etapa: 'contacto' | 'propuesta' | 'negociacion' | 'ganada' | 'perdida';
  fechaUltimaActividad: string | null;
  vendedorId?: string;
}

export interface CampanaInfo {
  id: string;
  estado: 'activa' | 'pausada' | 'finalizada';
  talentosAsignadosCount: number;
  checklistCompleto: boolean;
  dineroPendiente: boolean;
  vendedorId?: string;
}

export interface DatosSistema {
  cobros: CobroInfo[];
  pagos: PagoInfo[];
  eventos: EventoInfo[];
  pasos: PasoInfo[];
  oportunidades: OportunidadInfo[];
  campanas: CampanaInfo[];
}

const MS_POR_DIA = 24 * 60 * 60 * 1000;

function diasEntre(a: Date, b: Date): number {
  return Math.floor((a.getTime() - b.getTime()) / MS_POR_DIA);
}

function esMismoDia(fechaIso: string, hoy: Date): boolean {
  return fechaIso === hoy.toISOString().slice(0, 10);
}

function visiblePara(usuario: Usuario, vendedorId?: string, talentoId?: string): boolean {
  if (usuario.rol === 'admin' || usuario.rol === 'supervisor') return true;
  if (usuario.rol === 'vendedor') return vendedorId === usuario.id;
  if (usuario.rol === 'talento') return talentoId !== undefined && talentoId === usuario.talentoId;
  return false;
}

export function accionesPendientes(datos: DatosSistema, usuario: Usuario, hoy: Date = new Date()): Accion[] {
  const candidatas: Accion[] = [];

  for (const cobro of datos.cobros) {
    if (cobro.estado !== 'pendiente' || !cobro.fechaVencimiento) continue;
    if (!visiblePara(usuario, cobro.vendedorId)) continue;
    const vencimiento = new Date(`${cobro.fechaVencimiento}T00:00:00Z`);
    const dias = diasEntre(vencimiento, hoy);
    if (dias < 0) {
      candidatas.push({ entidadTipo: 'cobro', entidadId: cobro.id, orden: 1, urgencia: 'critica', titulo: 'Cobro vencido' });
    } else if (dias < 7) {
      candidatas.push({ entidadTipo: 'cobro', entidadId: cobro.id, orden: 8, urgencia: 'media', titulo: 'Cobro por vencer' });
    }
  }

  for (const pago of datos.pagos) {
    if (pago.estado !== 'pendiente') continue;
    if (!visiblePara(usuario, pago.vendedorId, pago.talentoId)) continue;

    if (pago.fechaVencimiento) {
      const vencimiento = new Date(`${pago.fechaVencimiento}T00:00:00Z`);
      if (diasEntre(vencimiento, hoy) < 0) {
        candidatas.push({
          entidadTipo: 'pago',
          entidadId: pago.id,
          orden: 2,
          urgencia: 'critica',
          titulo: pago.tipo === 'comision' ? 'Comisión vencida' : 'Pago a talento vencido',
        });
        continue;
      }
    }

    if (pago.tipo === 'pago_talento' && pago.campanaCobradaCompleta) {
      candidatas.push({
        entidadTipo: 'pago',
        entidadId: pago.id,
        orden: 9,
        urgencia: 'media',
        titulo: 'Pago a talento pendiente, campaña ya cobrada',
      });
    }
  }

  for (const evento of datos.eventos) {
    if (!visiblePara(usuario, evento.responsableId, evento.talentoId)) continue;
    if (esMismoDia(evento.fecha, hoy)) {
      candidatas.push({ entidadTipo: 'evento', entidadId: evento.id, orden: 3, urgencia: 'alta', titulo: 'Evento de agenda hoy' });
    }
  }

  for (const paso of datos.pasos) {
    if (paso.estado !== 'pendiente') continue;
    if (!visiblePara(usuario, paso.vendedorId)) continue;
    if (paso.fechaVencimiento) {
      const vencimiento = new Date(`${paso.fechaVencimiento}T00:00:00Z`);
      if (diasEntre(vencimiento, hoy) < 0) {
        candidatas.push({ entidadTipo: 'paso', entidadId: paso.id, orden: 4, urgencia: 'alta', titulo: 'Paso de checklist vencido' });
        continue;
      }
    }
    candidatas.push({ entidadTipo: 'paso', entidadId: paso.id, orden: 7, urgencia: 'media', titulo: 'Paso de checklist pendiente' });
  }

  for (const oportunidad of datos.oportunidades) {
    if (oportunidad.etapa === 'ganada' || oportunidad.etapa === 'perdida') continue;
    if (!visiblePara(usuario, oportunidad.vendedorId)) continue;
    const sinActividad =
      oportunidad.fechaUltimaActividad === null ||
      diasEntre(hoy, new Date(`${oportunidad.fechaUltimaActividad}T00:00:00Z`)) > 7;
    if (sinActividad) {
      candidatas.push({
        entidadTipo: 'oportunidad',
        entidadId: oportunidad.id,
        orden: 5,
        urgencia: 'alta',
        titulo: 'Oportunidad sin próxima acción hace más de 7 días',
      });
    }
  }

  for (const campana of datos.campanas) {
    if (!visiblePara(usuario, campana.vendedorId)) continue;
    if (campana.estado === 'activa' && campana.talentosAsignadosCount === 0) {
      candidatas.push({ entidadTipo: 'campana', entidadId: campana.id, orden: 6, urgencia: 'media', titulo: 'Campaña activa sin talentos asignados' });
      continue;
    }
    if (campana.estado === 'activa' && campana.checklistCompleto && !campana.dineroPendiente) {
      candidatas.push({ entidadTipo: 'campana', entidadId: campana.id, orden: 10, urgencia: 'baja', titulo: 'Checklist completo y sin plata pendiente: sugerir cerrar' });
    }
  }

  return deduplicarPorEntidad(candidatas).sort((a, b) => a.orden - b.orden);
}

// Una misma entidad aporta una sola acción — la más urgente (orden más
// bajo), nunca varias filas repetidas.
function deduplicarPorEntidad(candidatas: Accion[]): Accion[] {
  const porEntidad = new Map<string, Accion>();
  for (const accion of candidatas) {
    const clave = `${accion.entidadTipo}:${accion.entidadId}`;
    const existente = porEntidad.get(clave);
    if (!existente || accion.orden < existente.orden) {
      porEntidad.set(clave, accion);
    }
  }
  return [...porEntidad.values()];
}
