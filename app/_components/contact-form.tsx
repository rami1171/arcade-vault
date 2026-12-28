"use client";

import { useEffect, useState, type FormEvent } from "react";
import { sendContactMessage } from "../acerca-de/actions";

// Formulario de contacto, portado de references/templates/home-about/about.jsx.

const EMPTY = { name: "", email: "", msg: "" };

export default function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [shake, setShake] = useState(false);

  // El temporizador vive en un efecto para que se limpie si la ruta se oculta.
  useEffect(() => {
    if (!shake) return;
    const timer = setTimeout(() => setShake(false), 400);
    return () => clearTimeout(timer);
  }, [shake]);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    if (!form.name.trim() || !form.email.trim() || !form.msg.trim()) {
      setShake(true);
      return;
    }
    setStatus("sending");
    try {
      const result = await sendContactMessage(form);
      setStatus(result.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  };

  const failed = status === "error";

  return (
    <form className={`contact-form${shake ? " shake" : ""}`} onSubmit={onSubmit}>
      {status === "idle" || status === "sending" ? (
        <>
          <div className="field">
            <label htmlFor="contact-name">NOMBRE</label>
            <input
              id="contact-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="px_kai"
            />
          </div>
          <div className="field">
            <label htmlFor="contact-email">CORREO ELECTRÓNICO</label>
            <input
              id="contact-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="jugador@vault.gg"
            />
          </div>
          <div className="field">
            <label htmlFor="contact-msg">MENSAJE</label>
            <textarea
              id="contact-msg"
              rows={5}
              value={form.msg}
              onChange={(e) => setForm({ ...form, msg: e.target.value })}
              placeholder="Cuéntanos qué tienes en mente…"
            />
          </div>
          <button
            className="btn xl press"
            type="submit"
            style={{ width: "100%" }}
            disabled={status === "sending"}
          >
            {status === "sending" ? "ENVIANDO…" : "▶  ENVIAR MENSAJE"}
          </button>
        </>
      ) : (
        <div className={`terminal-success${failed ? " terminal-error" : ""}`} role={failed ? "alert" : "status"}>
          <div className="term-bar">
            <span className="dot r" />
            <span className="dot y" />
            <span className="dot g" />
            <span className="term-title">{"VAULT-OS // TERMINAL"}</span>
          </div>
          <div className="term-body">
            <div className="line">
              <span className="prompt">vault@arcade:~$</span> ./send_message --to=team
            </div>
            <div className="line dim">[OK] Conectando con servidor…</div>
            {failed ? (
              <div className="line">[ERROR] Transmisión fallida.</div>
            ) : (
              <>
                <div className="line dim">[OK] Validando contenido…</div>
                <div className="line dim">[OK] Transmitiendo paquete…</div>
              </>
            )}
            <div className="line success">
              {failed
                ? "> NO PUDIMOS ENVIAR TU MENSAJE. INTÉNTALO DE NUEVO."
                : `> MENSAJE RECIBIDO. TE RESPONDEREMOS PRONTO. GRACIAS, ${form.name.trim().toUpperCase()}.`}
              <span className="caret">_</span>
            </div>
            <div style={{ marginTop: 18 }}>
              <button
                className="btn ghost"
                type="button"
                onClick={() => {
                  // REINTENTAR conserva lo escrito; ENVIAR OTRO MENSAJE lo limpia.
                  if (!failed) setForm(EMPTY);
                  setStatus("idle");
                }}
              >
                {failed ? "REINTENTAR" : "ENVIAR OTRO MENSAJE"}
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
