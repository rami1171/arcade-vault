# SPEC 03 — Acerca de y formulario de contacto

- **Estado:** Aprobado
- **Depende de:** SPEC 02
- **Fecha:** 2026-12-28
- **Objetivo:** Implementar `/acerca-de` como copia fiel de `references/templates/home-about/about.jsx`, con un formulario de contacto que envía correo al equipo mediante Resend.

## Alcance

### Dentro

- Pantalla `/acerca-de`: hero con misión, 3 destacados, divisor de píxeles y sección de contacto.
- Aparición al hacer scroll (`.reveal`) en divisor y contacto.
- Estilos de Acerca de añadidos a `app/globals.css`.
- Navbar: enlace "Acerca de" (escritorio y menú móvil), después de "Salón de la Fama".
- Envío real con Resend desde una Server Action: un correo al equipo, con `reply-to` = correo del jugador.
- Estados del formulario: reposo, incompleto (shake), enviando, éxito y error.
- Validación en servidor: campos obligatorios y formato de correo.
- Variables de entorno documentadas en `README.md`.

### Fuera

- Correo de confirmación al jugador.
- Dominio propio verificado en Resend.
- Anti-spam (honeypot, captcha, rate limit, longitudes máximas).
- Guardar mensajes en base de datos o `localStorage`.
- Plantillas HTML de correo (se envía texto plano).
- Cambios en otras pantallas; cambios de diseño o texto respecto a la plantilla (salvo estados "enviando" y error, que no existen en ella).

## Modelo de datos

Sin estructuras persistentes. Contrato de la Server Action, en `app/acerca-de/actions.ts`:

```ts
export type ContactInput = { name: string; email: string; msg: string };
export type ContactResult = { ok: true } | { ok: false };

export async function sendContactMessage(input: ContactInput): Promise<ContactResult>;
```

Variables de entorno (solo servidor, en `.env.local`, sin prefijo `NEXT_PUBLIC_`):

| Variable | Uso |
| --- | --- |
| `RESEND_API_KEY` | clave de la API de Resend |
| `CONTACT_TO_EMAIL` | destinatario; sin dominio verificado debe ser el correo de la cuenta Resend |

Correo enviado:

| Campo | Valor |
| --- | --- |
| `from` | `Arcade Vault <onboarding@resend.dev>` |
| `to` | `CONTACT_TO_EMAIL` |
| `replyTo` | correo del formulario |
| `subject` | `[Arcade Vault] Mensaje de <nombre>` |
| `text` | nombre, correo y mensaje |

## Archivos

| Archivo | Acción | Origen |
| --- | --- | --- |
| `app/acerca-de/page.tsx` | crear: Server Component con hero, destacados y divisor | `about.jsx` |
| `app/acerca-de/actions.ts` | crear: `sendContactMessage` (`"use server"`) | — |
| `app/_components/contact-form.tsx` | crear: formulario y terminales (cliente) | `about.jsx` |
| `app/_components/highlight-icon.tsx` | crear: `HighlightIcon` | `about.jsx` |
| `app/_components/reveal.tsx` | modificar si hace falta para envolver el divisor (`div` con `aria-hidden`) | — |
| `app/_components/nav.tsx` | modificar: enlace "Acerca de" | `nav.jsx` |
| `app/globals.css` | modificar: añadir reglas de Acerca de | `home-about/styles.css` |
| `package.json` | modificar: dependencia `resend` | — |
| `README.md` | modificar: variables de entorno y alta en Resend | — |

## Comportamiento del formulario

| Estado | Qué se ve |
| --- | --- |
| Algún campo vacío o solo espacios | shake de 400 ms; no se envía |
| Correo mal formado | validación nativa de `type="email"` |
| Enviando | botón deshabilitado con texto `ENVIANDO…`; sin doble envío |
| Éxito | terminal verde de la plantilla; ENVIAR OTRO MENSAJE limpia el formulario |
| Error | misma terminal en rojo; REINTENTAR vuelve al formulario conservando lo escrito |

Textos de la terminal de error (no están en la plantilla):

```text
vault@arcade:~$ ./send_message --to=team
[OK] Conectando con servidor…
[ERROR] Transmisión fallida.
> NO PUDIMOS ENVIAR TU MENSAJE. INTÉNTALO DE NUEVO.
[ REINTENTAR ]
```

La terminal de éxito aparece solo cuando Resend confirma el envío.

## Plan de implementación

Antes de escribir código, leer las guías de `node_modules/next/dist/docs/` (Server Actions, formularios y variables de entorno; ver `AGENTS.md`) y la documentación actual de Resend. La interfaz se hace con la skill `/frontend-design`, respetando la plantilla. Cada paso deja la app funcionando.

1. **Estilos.** Añadir a `globals.css` las reglas de Acerca de de `home-about/styles.css` que falten (solo adiciones).
2. **Página y navegación.** Crear `highlight-icon.tsx` y `acerca-de/page.tsx` (hero, destacados, divisor) y añadir el enlace en `nav.tsx`.
3. **Formulario sin envío.** Crear `contact-form.tsx` con la sección de contacto, shake, enviando, éxito y error, y `actions.ts` que valida y devuelve `{ ok: false }`.
4. **Envío.** Instalar `resend` y completar `sendContactMessage`. Si faltan variables o Resend devuelve `error`, registrar en el log del servidor y devolver `{ ok: false }`. El cliente trata igual una llamada que lanza excepción.
5. **Documentación.** Añadir las variables a `README.md`.
6. **Verificación.** `npm run lint`, `npx next typegen && npx tsc --noEmit`, `npm run build`, comparar con `arcade-vault-standalone.html` en escritorio y móvil (capturas en `.playwright-screenshots/`) y un envío real.

Requisito manual: crear la cuenta en Resend, generar la API key y ponerla junto a `CONTACT_TO_EMAIL` en `.env.local`.

## Criterios de aceptación

- [ ] `/acerca-de` muestra hero, 3 destacados, divisor y contacto como la plantilla, con navbar y footer.
- [ ] "Acerca de" aparece en navbar y menú móvil, activo solo en `/acerca-de`.
- [ ] Divisor y contacto aparecen al hacer scroll y siguen visibles al salir y volver.
- [ ] Enviar con un campo vacío o solo espacios hace shake y no llama al servidor.
- [ ] Durante el envío el botón muestra `ENVIANDO…` y está deshabilitado.
- [ ] Un envío válido muestra la terminal verde con el nombre en mayúsculas.
- [ ] El correo llega a `CONTACT_TO_EMAIL` con nombre, correo y mensaje; "Responder" apunta al correo del jugador.
- [ ] Sin `RESEND_API_KEY` o con clave inválida, aparece la terminal roja y la app no se rompe.
- [ ] REINTENTAR conserva nombre, correo y mensaje.
- [ ] ENVIAR OTRO MENSAJE deja el formulario vacío.
- [ ] `sendContactMessage` llamada con campos vacíos o correo inválido devuelve `{ ok: false }` sin enviar.
- [ ] La API key no aparece en el código cliente ni en el repositorio.
- [ ] En móvil no hay scroll horizontal.
- [ ] Sin errores de hidratación en consola.
- [ ] Lint, comprobación de tipos y build pasan.

## Decisiones

| Decisión | Elegido | Descartado y por qué |
| --- | --- | --- |
| Ruta | `/acerca-de` | `/about`: las rutas del sitio están en español |
| Envío | Server Action | Route Handler: no hay otros consumidores de una API |
| Remitente | `onboarding@resend.dev` | Dominio propio: no hay uno verificado |
| Correos | Solo al equipo | Confirmación al jugador: exige dominio y permite enviar a terceros |
| Error | Terminal roja con REINTENTAR | Línea bajo el botón: rompe la estética de la terminal |
| Anti-spam | Ninguno | Honeypot o rate limit: descartados para el MVP |

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Sin anti-spam, un bot puede llenar la bandeja y agotar la cuota de Resend | Aceptado; si ocurre, spec aparte |
| `CONTACT_TO_EMAIL` distinto del correo de la cuenta Resend hace fallar todo envío | Documentar en `README.md`; el error queda en el log |
| `cacheComponents` conserva el estado del formulario al navegar | Aceptado; limpiar el temporizador del shake en la limpieza del efecto |
| Reglas nuevas chocan con `.field` de `/auth` | Acotar a `.contact-form` y revisar `/auth` |
