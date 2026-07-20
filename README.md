# Mango — Componente `<Range />`

Solución al ejercicio de componente de rango dual descrito en [`Instrucciones.md`](./Instrucciones.md).

## Descripción

Se ha implementado un componente React personalizado `<Range />` (sin usar `<input type="range">` de HTML5) con dos modos de uso:

1. **Rango normal (continuo)** — de un mínimo a un máximo numérico.
2. **Rango de valores fijos** — solo se pueden seleccionar valores de un array predefinido.

La estructura del proyecto se ha montado a mano (sin CLI tipo Create React App / Vite scaffold), tal como indican las instrucciones.

### Diseño de referencia

La referencia visual del ejercicio está en [`range.webp`](./range.webp) y también aparece en las [instrucciones](./Instrucciones.md#design-reference):

![Diseño de referencia del componente Range](./range.webp)

## Decisiones técnicas

- **Webpack a mano, sin CRA/Vite scaffold**: las instrucciones pedían no usar CLI para generar la arquitectura; se configura Babel, Webpack y el entry point de forma explícita.
- **Un solo `<Range />` con dos modos** (`continuous` / `fixed`): comparte UI, drag y accesibilidad; solo cambia el snapping y si los labels son editables.
- **Mock HTTP en el webpack-dev-server**: cumple el requisito de servicio mockeado sin depender de mockable.io, y mantiene los datos en `src/mocks/data.json` como fuente única.
- **Vitest + Testing Library**: tests unitarios rápidos, alineados con el ecosistema React actual.
- **TypeScript + ESLint + Prettier**: tipado estricto y estilo consistente; CI ejecuta `npm run verify` en cada push/PR.

## Rutas

Con el servidor de desarrollo en marcha (`npm start`), la aplicación escucha en el puerto **8080**:

| Ruta                                                               | Ejercicio  | Descripción                                  |
| ------------------------------------------------------------------ | ---------- | -------------------------------------------- |
| [http://localhost:8080/exercise1](http://localhost:8080/exercise1) | Exercise 1 | Rango continuo con labels editables          |
| [http://localhost:8080/exercise2](http://localhost:8080/exercise2) | Exercise 2 | Rango con valores fijos; labels solo lectura |

Hay navegación entre ambos ejercicios en la propia UI.

## Requisitos cubiertos

Detalle completo en [`Instrucciones.md`](./Instrucciones.md). Resumen:

### Exercise 1 — `/exercise1`

- Range custom con dos handles arrastrables.
- Labels de moneda (min/max) editables al hacer click.
- Valores acotados entre `min` y `max` del servicio.
- Hover: handle más grande y cursor `grab`; al arrastrar, `grabbing`.
- Los handles no se cruzan.
- Servicio HTTP mock: `GET /api/exercise1` → `{ "min": 1, "max": 100 }`.
- Tests unitarios.
- Accesibilidad: `role="slider"`, `aria-valuemin/max/now`, teclado (flechas, Home/End) y foco visible.

### Exercise 2 — `/exercise2`

- Range custom; solo valores `[1.99, 5.99, 10.99, 30.99, 50.99, 70.99]`.
- Labels no editables (solo lectura).
- Dos handles arrastrables; no se cruzan.
- Servicio HTTP mock: `GET /api/exercise2` → `{ "rangeValues": [...] }`.
- Tests unitarios.
- Misma capa de accesibilidad que Exercise 1.

## Servicios mock

Endpoints definidos en el webpack dev server (servidor mock custom, permitido por las instrucciones):

```bash
curl http://localhost:8080/api/exercise1
# {"min":1,"max":100}

curl http://localhost:8080/api/exercise2
# {"rangeValues":[1.99,5.99,10.99,30.99,50.99,70.99]}
```

## Cómo arrancar

```bash
npm install
npm start
```

Abre [http://localhost:8080/exercise1](http://localhost:8080/exercise1).

Antes de entregar o abrir un PR:

```bash
npm run verify
```

## Scripts

| Comando                 | Descripción                              |
| ----------------------- | ---------------------------------------- |
| `npm start`             | Servidor de desarrollo en el puerto 8080 |
| `npm run build`         | Build de producción                      |
| `npm run typecheck`     | Comprobación de tipos TypeScript         |
| `npm test`              | Tests unitarios (Vitest)                 |
| `npm run test:watch`    | Tests en modo watch                      |
| `npm run test:coverage` | Tests + informe de cobertura             |
| `npm run lint`          | ESLint                                   |
| `npm run format`        | Prettier (escribe)                       |
| `npm run verify`        | typecheck + lint + format + test + build |

## CI

GitHub Actions (`.github/workflows/ci.yml`) ejecuta `npm run verify` en push a `main` y en pull requests.

## Estructura

```
src/
├── components/Range/   # <Range />, handles, labels, drag hook
├── components/ExerciseNav.tsx
├── hooks/              # useRangeExercise (páginas)
├── mocks/              # datos del API mock
├── pages/              # Exercise1 y Exercise2
├── services/           # clientes HTTP
├── types/              # tipos compartidos
├── utils/              # helpers de rango
├── App.tsx
└── index.tsx
```

## Stack

- React 19 + TypeScript
- React Router 7
- Webpack + Babel (configuración manual)
- Vitest + Testing Library
- ESLint + Prettier
- GitHub Actions
