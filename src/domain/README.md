# domain/

Cálculo puro. Cero importaciones de React. Cada módulo tiene su test
(`*.test.ts`, Vitest) al lado.

- `tipos.ts` — tipos compartidos (`Moneda`, `MapaMonedas`, `CasoComision`, `Usuario`, etc.).
- `dinero.ts` — primitivas de agregación multi-moneda (3.4): sumar, combinar y restar mapas `{ moneda: importe }` sin convertir nunca entre monedas.
- `margenCampana.ts` — utilidad neta de una campaña (cobrado - pago a talento - gastos), la base sobre la que se calculan las comisiones.
- `comisiones.ts` — comisiones de vendedor por caso (3.3), sobre utilidad neta, con el mínimo garantizado mensual absorbible (no acumulable).
- `facturacion.ts` — genera el calendario de cobros según la regla de facturación de una campaña (pago único, depósito + saldo, cuotas, mensual).
- `accionesPendientes.ts` — el motor de acciones (3.5): mira cobros, pagos, agenda, checklist, oportunidades y campañas, y devuelve una lista única de acciones priorizada y filtrada por rol, sin filas repetidas por entidad.

## Correr los tests

```bash
npm install
npm test
```
