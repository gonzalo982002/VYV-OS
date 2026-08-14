# VYV — Centro de Mando v2

Base operativa para una agencia de management de influencers: clientes,
talentos, oportunidades, campañas, finanzas y agenda, interconectados.

## Stack

React 18 + TypeScript + Vite + Tailwind (consumiendo variables CSS de
`src/styles/tokens.css`) + Supabase. Deploy en Vercel.

## Reglas del proyecto (permanentes)

1. Ningún archivo supera las 300 líneas.
2. Cuatro capas separadas, sin mezclarse:
   - `src/db/` — acceso a datos (Supabase), un archivo por tabla, solo consultas.
   - `src/domain/` — cálculo puro, sin ninguna importación de React.
   - `src/features/` — una carpeta por pantalla, con sus componentes adentro.
   - `src/ui/` — primitivas visuales reutilizables.
3. Tokens visuales en `src/styles/tokens.css` (único archivo). Permisos en
   `src/domain/permisos.ts` (único archivo, se agrega en K5).

## Setup local

```bash
npm install
cp .env.example .env.local   # completar con las credenciales de Supabase
npm run dev
```

## Estado

- **K1 — Esqueleto y tokens:** listo. Estructura de carpetas, tokens de
  color/tipografía/espaciado/radio (sección 2.1–2.3 del documento de
  arranque) y Tailwind configurado para consumirlos. Todavía no hay
  pantallas implementadas.
- **K2 — Esquema de base de datos:** listo. Ver `supabase/README.md`.
  Modelo completo de la sección 3.1, políticas RLS de los 4 roles,
  datos semilla. Validado contra un Postgres real.
- **K3 — Capa de dominio:** listo. Ver `src/domain/README.md`. Cálculo
  puro sin React: multi-moneda, margen de campaña, comisiones con mínimo
  garantizado, calendario de facturación y el motor `accionesPendientes`.
  27 casos de prueba corridos de verdad (compilado y ejecutado con
  `tsc`/`node`, ya que `vitest` todavía no está instalado en este entorno).
