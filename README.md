## Arcade Vault

Es una plataforma para jugar online y competir por la mayor cantidad de puntos.

## Usa Spec Driven Design

Basado en /spec y /spec-impl

Siguiendo las buenas practicas recomendadas aquí:
https://github.com/Klerith/fernando-skills

## Skills usadas

```bash
npx skills@latest add Klerith/fernando-skills
```

## Formulario de contacto (Resend)

La página `/acerca-de` envía los mensajes al equipo con [Resend](https://resend.com).

1. Crea una cuenta en Resend y genera una API key.
2. Crea `.env.local` en la raíz del proyecto:

```bash
RESEND_API_KEY=re_xxxxxxxxx
CONTACT_TO_EMAIL=tu-correo@ejemplo.com
```

3. Reinicia `npm run dev`.

| Variable | Uso |
| --- | --- |
| `RESEND_API_KEY` | Clave de la API de Resend |
| `CONTACT_TO_EMAIL` | Destinatario de los mensajes |

El remitente es `onboarding@resend.dev`. Sin un dominio propio verificado, Resend solo entrega al correo de tu cuenta: `CONTACT_TO_EMAIL` debe ser ese correo o todos los envíos fallarán (el motivo queda en el log del servidor).

No añadas el prefijo `NEXT_PUBLIC_` a estas variables ni subas `.env.local` al repositorio.

## Hola Mundoo