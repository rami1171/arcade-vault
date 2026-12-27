# SPEC 01 — MVP visual: todas las pantallas de Arcade Vault

- **Estado:** Implementado
- **Depende de:** ninguna
- **Fecha:** 2026-12-27
- **Objetivo:** Implementar, como copia fiel de `references/templates/`, todas las pantallas de Arcade Vault con datos ficticios y sin ningún juego real.

## Alcance

### Ya existe (no se rehace)

- Biblioteca en `/` (`app/page.tsx`, `app/_components/library.tsx`). Falta enlazar tarjetas y botón JUGAR.
- Juegos ficticios en `app/_data/games.ts`.
- Estilos de la plantilla en `app/globals.css` y fuentes en `app/layout.tsx`.

### Dentro

- Navbar con menú móvil, y footer, en todas las pantallas.
- Detalle de juego: `/juegos/[id]`.
- Reproductor con partida simulada: `/juegos/[id]/jugar`.
- Acceso y registro: `/auth`.
- Salón de la Fama: `/salon`.
- Puntuaciones ficticias en `app/_data/scores.ts`.
- Sesión falsa y puntuaciones guardadas en `localStorage`.

### Fuera

- Cualquier juego jugable.
- Autenticación real, validación de credenciales, OAuth (GOOGLE y GITHUB no hacen nada).
- Base de datos, API o Server Actions.
- Mostrar en leaderboards las puntuaciones guardadas en `av_scores`.
- Sistema de créditos (`CRÉDITOS · 03` es texto fijo).
- Página 404 personalizada.
- Framework de tests.
- Mejoras de diseño respecto a la plantilla.

## Modelo de datos

`app/_data/games.ts` no cambia (`Game`, `GAMES`, `CATS`).

`app/_data/scores.ts` (nuevo), portado de `data.jsx`:

```ts
export type ScoreRow = {
  rank: number;
  name: string;
  score: number;
  date: string; // dd/mm/2026
};

export const PLAYERS: string[];
export function seededScores(seed: number, count?: number): ScoreRow[]; // count = 12
```

Semillas iguales a la plantilla: detalle `seededScores(id.length * 17 + 3, 10)`, salón `seededScores(id.length * 23 + 7, 12)`.

`localStorage`:

| Clave | Contenido | Se lee en |
| --- | --- | --- |
| `av_user` | `{ name: string }` (mayúsculas, máx. 10) | navbar, reproductor, salón |
| `av_scores` | `{ game: string; score: number; name: string; at: number }[]` | ninguna pantalla (solo escritura) |

La contraseña y el correo no se guardan.

## Archivos

| Archivo | Acción | Origen |
| --- | --- | --- |
| `app/_data/scores.ts` | crear | `data.jsx` |
| `app/_components/session.tsx` | crear: contexto de usuario y `saveScore` | `app.jsx` |
| `app/_components/nav.tsx` | crear | `nav.jsx` |
| `app/layout.tsx` | modificar: provider, navbar, `main.av-main`, footer | `app.jsx` |
| `app/page.tsx` | modificar: quitar su `<main>` | — |
| `app/_components/library.tsx` | modificar: enlazar al detalle, quitar el TODO | `biblioteca.jsx` |
| `app/juegos/[id]/page.tsx` | crear | `detalle.jsx` |
| `app/juegos/[id]/jugar/page.tsx` | crear | `reproductor.jsx` |
| `app/_components/game-player.tsx` | crear | `reproductor.jsx` |
| `app/auth/page.tsx` | crear | `auth.jsx` |
| `app/_components/auth-form.tsx` | crear | `auth.jsx` |
| `app/salon/page.tsx` | crear | `salon.jsx` |
| `app/_components/hall-of-fame.tsx` | crear | `salon.jsx` |

## Plan de implementación

Antes de escribir código, leer las guías de `node_modules/next/dist/docs/` (ver `AGENTS.md`). La interfaz se hace con la skill `/frontend-design`, respetando la plantilla. Cada paso deja la app funcionando.

1. **Sesión y marco.** Crear `session.tsx` (lectura de `localStorage` segura para SSR, sin errores de hidratación) y `nav.tsx`. Montarlos con el footer en `layout.tsx`. Navegación con `<Link>`. Enlace activo con `usePathname`: "Biblioteca" también en `/juegos/*`.
2. **Detalle.** Crear `scores.ts` y `/juegos/[id]` con `generateStaticParams` sobre `GAMES` e id desconocido con `notFound()`. Enlazar tarjeta y botón JUGAR de la biblioteca.
3. **Reproductor.** Crear `/juegos/[id]/jugar` y `game-player.tsx`: HUD, pantalla CRT, puntuación que sube sola, subida de nivel, pausa, fin, modal, guardar en `av_scores`, reiniciar y salir. La partida se reinicia al abandonar la ruta.
4. **Auth.** Crear `/auth` y `auth-form.tsx`: pestañas, entrar, crear cuenta, invitado. Guarda `av_user` y redirige a `/`. Invitado borra la sesión.
5. **Salón de la Fama.** Crear `/salon` y `hall-of-fame.tsx`: pestañas por juego, podio, tabla y fila "tu mejor marca" si hay sesión.
6. **Verificación.** `npm run lint`, `npx next typegen && npx tsc --noEmit`, `npm run build`, y revisar cada pantalla contra `Arcade Vault.html` en escritorio y móvil.

## Criterios de aceptación

- [ ] `/`, `/juegos/caida`, `/juegos/caida/jugar`, `/auth` y `/salon` cargan con navbar y footer.
- [ ] `/juegos/no-existe` y `/juegos/no-existe/jugar` devuelven 404.
- [ ] Tarjeta y botón JUGAR de la biblioteca abren el detalle del juego correcto.
- [ ] El detalle muestra portada, etiquetas, descripción, estadísticas y 10 puntuaciones. JUGAR AHORA y VOLVER AL VAULT navegan.
- [ ] En el reproductor la puntuación sube; PAUSA la detiene y REANUDAR la continúa.
- [ ] FIN abre el modal; GUARDAR PUNTUACIÓN añade una entrada a `av_scores` y muestra "PUNTUACIÓN GUARDADA".
- [ ] JUGAR DE NUEVO deja puntuación 0, 3 vidas y nivel 01.
- [ ] Salir del reproductor y volver a entrar empieza una partida nueva.
- [ ] Al entrar con un usuario, la navbar muestra su nombre y sigue ahí tras recargar.
- [ ] Pulsar el nombre en la navbar cierra la sesión.
- [ ] El salón cambia podio y tabla al cambiar de juego (12 filas), y muestra la fila propia solo con sesión.
- [ ] El menú móvil abre, navega y se cierra.
- [ ] Sin errores de hidratación en consola.
- [ ] Lint, comprobación de tipos y build pasan.

## Decisiones

| Decisión | Elegido | Descartado y por qué |
| --- | --- | --- |
| Navegación | Rutas de App Router | Estado o hash como la plantilla: sin enlaces directos ni historial limpio |
| Reproductor | Simulación completa | HUD estático: no permite validar pausa ni fin |
| Datos ficticios | `app/_data/` | `app/data/`: obliga a renombrar y parecería una ruta. Luego vendrán de base de datos |
| Sesión | `localStorage` | Solo memoria: se pierde al recargar |
| Diseño | Copia fiel | Mejoras: fuera del MVP |
| Id desconocido | 404 de Next | Pantalla vacía como la plantilla: no tiene sentido con URLs reales |
| Filtros y pestañas | Se conservan al navegar (Next) | Reiniciarlos como la plantilla: trabajo extra sin valor |

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| `cacheComponents` mantiene rutas ocultas con `<Activity>`: el estado sobrevive y los efectos se re-ejecutan | Limpiar el intervalo en el efecto y reiniciar la partida al salir |
| `localStorage` no existe en el servidor | Leer solo en cliente; el primer render es sin sesión |
| `localStorage` bloqueado o JSON corrupto | `try/catch`; continuar sin sesión |
| `usePathname` con rutas dinámicas exige `<Suspense>` si el parámetro no es conocido en build | `generateStaticParams` cubre todos los juegos; comprobar en el build |
