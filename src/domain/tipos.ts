// Tipos compartidos por todo domain/. Cero importaciones de React.

export type Moneda = string;

// Toda agregación de dinero multi-moneda devuelve esto — nunca un número
// suelto. Nunca se suman monedas distintas dentro del mismo mapa (3.4).
export type MapaMonedas = Record<Moneda, number>;

export type CasoComision =
  | 'delegada_implementar'
  | 'conseguida_cerrada'
  | 'recurrente_gestiona'
  | 'recurrente_delegada'
  | 'referido';

export type ReglaFacturacion = 'pago_unico' | 'deposito_saldo' | 'cuotas' | 'mensual';

export type Urgencia = 'critica' | 'alta' | 'media' | 'baja';

export type RolUsuario = 'admin' | 'supervisor' | 'vendedor' | 'talento';

export interface Usuario {
  id: string;
  rol: RolUsuario;
  talentoId?: string;
}
