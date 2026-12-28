"use server";

import { Resend } from "resend";

export type ContactInput = { name: string; email: string; msg: string };
export type ContactResult = { ok: true } | { ok: false };

const EMAIL = /^[^\s@]+@[^\s@]+$/;

// La action es accesible por POST directo: no se puede confiar en el tipo del argumento.
function filled(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

export async function sendContactMessage(input: ContactInput): Promise<ContactResult> {
  const { name, email, msg } = input ?? {};
  if (!filled(name) || !filled(email) || !filled(msg) || !EMAIL.test(email.trim())) {
    return { ok: false };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    console.error("Contacto: faltan RESEND_API_KEY o CONTACT_TO_EMAIL.");
    return { ok: false };
  }

  // send() no lanza excepción ante un fallo de la API: lo devuelve en `error`.
  const { error } = await new Resend(apiKey).emails.send({
    from: "Arcade Vault <onboarding@resend.dev>",
    to,
    replyTo: email.trim(),
    subject: `[Arcade Vault] Mensaje de ${name.trim()}`,
    text: `Nombre: ${name.trim()}\nCorreo: ${email.trim()}\n\n${msg.trim()}`,
  });
  if (error) {
    console.error("Contacto: Resend rechazó el envío.", error);
    return { ok: false };
  }

  return { ok: true };
}
