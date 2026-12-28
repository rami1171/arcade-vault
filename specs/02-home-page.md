# SPEC 02 — Home page de Arcade Vault

- **Estado:** Aprobado
- **Depende de:** SPEC 01
- **Fecha:** 2026-12-28
- **Objetivo:** Implementar en `/` la landing de Arcade Vault como copia fiel de `references/templates/home-about/home.jsx`, moviendo la Biblioteca a `/biblioteca`.

## Alcance

### Dentro

- Pantalla `/` con las secciones de la plantilla: hero con siluetas, "¿Por qué Arcade Vault?", juegos disponibles (6 miniaturas), estadísticas, actividad en vivo, precios con FAQ y CTA final.
- Animación de aparición al hacer scroll (`.reveal`).
- Estilos del Home añadidos a `app/globals.css`.
- Mover la Biblioteca de `/` a `/biblioteca` y actualizar los enlaces que apuntaban a ella.
- Navbar: enlace "Inicio" (escritorio y menú móvil); el logo sigue llevando a `/`.
- Entrar, crear cuenta e invitado en `/auth` siguen redirigiendo a `/`, que ahora es el Home.

### Fuera

- Pantalla "Acerca de", formulario de contacto, su enlace en la navbar y sus estilos (otro spec).
- Cambios visuales o de comportamiento en la Biblioteca.
- Actividad real, puntuaciones de `av_scores`, base de datos o API.
- Cambiar el Home según haya sesión o no.
- Mejoras de diseño o cambios de texto respecto a la plantilla.

## Modelo de datos

Sin estructuras persistentes nuevas. `games.ts` y `localStorage` no cambian.

Se añade a `app/_data/scores.ts`, generado con `seededScores` y `GAMES` (determinista):

```ts
export type ActivityRow = {
  name: string;
  game: string; // Game.title
  score: number;
  ago: string; // "hace 2 min"
  color: "magenta" | "yellow" | "green" | "cyan";
};

export const RECENT_ACTIVITY: ActivityRow[]; // 7 filas
export const TOP_TODAY: ScoreRow[]; // 5 filas, orden descendente
```

- `name` y `score` salen de `seededScores` con semilla fija.
- `game` recorre `GAMES` por posición.
- `ago` y `color` son los de la plantilla, fijos por posición (2, 5, 8, 12, 18, 24, 31 min).

## Archivos

| Archivo | Acción | Origen |
| --- | --- | --- |
| `app/biblioteca/page.tsx` | crear: monta `Library` | `app/page.tsx` actual |
| `app/page.tsx` | modificar: pasa a ser el Home | `home.jsx` |
| `app/_components/home-art.tsx` | crear: `FloatingSilhouettes`, `FeatureIcon` | `home.jsx` |
| `app/_components/reveal.tsx` | crear: componente cliente con `IntersectionObserver` | `useReveal` |
| `app/_data/scores.ts` | modificar: `RECENT_ACTIVITY`, `TOP_TODAY` | — |
| `app/globals.css` | modificar: añadir reglas del Home | `home-about/styles.css` |
| `app/_components/nav.tsx` | modificar: enlaces "Inicio" y "Biblioteca" | `nav.jsx` |
| `app/juegos/[id]/page.tsx` | modificar: VOLVER AL VAULT a `/biblioteca` | — |
| `app/_components/game-player.tsx` | modificar: salida del modal a `/biblioteca` | — |
| `app/_components/hall-of-fame.tsx` | modificar: enlace a la biblioteca a `/biblioteca` | — |

## Destinos de los enlaces

| Elemento | Destino |
| --- | --- |
| EXPLORAR JUEGOS, VER TODOS LOS JUEGOS, INSERTAR MONEDA | `/biblioteca` |
| CREAR CUENTA, EMPEZAR GRATIS | `/auth` |
| Miniatura de juego | `/juegos/[id]` |
| VER SALÓN | `/salon` |

## Plan de implementación

Antes de escribir código, leer las guías de `node_modules/next/dist/docs/` (ver `AGENTS.md`). La interfaz se hace con la skill `/frontend-design`, respetando la plantilla. Cada paso deja la app funcionando.

1. **Estilos.** Añadir a `globals.css` las reglas de `home-about/styles.css` que usa el Home (solo adiciones; omitir las de Acerca de).
2. **Mover la Biblioteca.** Crear `/biblioteca` y apuntar allí navbar, detalle, reproductor y salón. `/` sigue mostrando la Biblioteca hasta el paso 3.
3. **Página estática.** Crear `home-art.tsx` y reemplazar `app/page.tsx` por el Home (Server Component) con hero, ventajas, miniaturas, estadísticas, precios y CTA final, todo con `<Link>`.
4. **Actividad.** Añadir los datos a `scores.ts` y la sección "Actividad en vivo".
5. **Aparición.** Crear `reveal.tsx` y aplicarlo a las secciones.
6. **Navegación.** Añadir "Inicio" en `nav.tsx`.
7. **Verificación.** `npm run lint`, `npx next typegen && npx tsc --noEmit`, `npm run build`, y comparar con `arcade-vault-standalone.html` en escritorio y móvil. Capturas en `.playwright-screenshots/`.

## Criterios de aceptación

- [ ] `/` carga con navbar y footer y muestra las 7 secciones en el orden de la plantilla.
- [ ] `/biblioteca` muestra la Biblioteca con buscador y filtros como antes.
- [ ] VOLVER AL VAULT, la salida del modal de fin y el enlace del salón llevan a `/biblioteca`.
- [ ] Cada elemento de la tabla "Destinos de los enlaces" navega a su destino.
- [ ] Se muestran 6 miniaturas, con portada, título y categoría de `GAMES`.
- [ ] "Actividad en vivo" tiene 7 filas y el top 5 filas ordenadas; los valores no cambian al recargar.
- [ ] Las secciones aparecen al hacer scroll, y siguen visibles al salir de `/` y volver.
- [ ] "Inicio" está activo solo en `/`; "Biblioteca", en `/biblioteca` y `/juegos/*`.
- [ ] El logo lleva a `/`.
- [ ] Entrar, crear cuenta e invitado en `/auth` terminan en `/`.
- [ ] En móvil no hay scroll horizontal y el menú incluye "Inicio".
- [ ] No existe enlace "Acerca de".
- [ ] Sin errores de hidratación en consola.
- [ ] Lint, comprobación de tipos y build pasan.

## Decisiones

| Decisión | Elegido | Descartado y por qué |
| --- | --- | --- |
| Alcance | Solo Home | Incluir Acerca de: va en otro spec |
| Ruta | Home en `/`, Biblioteca en `/biblioteca` | Home en `/inicio`: el Home debe ser el inicio del sitio |
| Actividad y top | Generados desde `scores.ts` | Valores fijos de la plantilla; mezclar `av_scores`: más lógica de cliente |
| Tras `/auth` | Home (`/`) | Biblioteca: se prefiere volver a la landing |
| Render | Server Component; solo la aparición es cliente | Toda la página cliente: innecesario |
| Textos | Literales de la plantilla | Ajustar cifras ("12+ juegos") a los datos reales: fuera del MVP |

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| `cacheComponents` mantiene la ruta oculta con `<Activity>` y re-ejecuta efectos | Desconectar el observer en la limpieza; la clase `in` permanece en el DOM |
| `.reveal` deja el contenido invisible hasta que corre JavaScript | Aceptado, igual que la plantilla |
| Reglas nuevas chocan con clases existentes y alteran otras pantallas | Revisar pantallas de SPEC 01 tras el paso 1 |
