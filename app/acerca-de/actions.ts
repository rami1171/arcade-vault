"use server";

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

  // El envío con Resend llega en el paso 4.
  return { ok: false };
}
