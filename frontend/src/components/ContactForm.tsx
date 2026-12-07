"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import {
  Loader2,
  Send,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
} from "lucide-react";
import { siteConfig } from "@/lib/site-config";

type Status = "idle" | "loading" | "success" | "error";
type Field = "name" | "phone" | "email" | "message";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fieldClass =
  // Campos de línea: solo el borde inferior. El foco lo marca la línea en color
  // señal con el doble de grosor, en vez del contorno global de 2px.
  "w-full rounded-none border-0 border-b bg-transparent px-0 py-3 text-base text-fg placeholder:text-fg-subtle transition-[border-color,box-shadow] duration-300 focus:outline-none focus-visible:outline-none focus:border-signal focus:shadow-[0_1px_0_0_var(--color-signal)]";

function validate(values: Record<Field, string>) {
  const errors: Partial<Record<Field, string>> = {};

  if (!values.name.trim()) errors.name = "Dinos cómo te llamas.";
  if (!values.phone.trim()) errors.phone = "Necesitamos un teléfono de contacto.";

  if (!values.email.trim()) errors.email = "Necesitamos tu correo.";
  else if (!EMAIL_RE.test(values.email.trim()))
    errors.email = "Ese correo no parece válido.";

  return errors;
}

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const form = e.currentTarget;
    const raw = Object.fromEntries(new FormData(form).entries());
    const values = {
      name: String(raw.name ?? ""),
      phone: String(raw.phone ?? ""),
      email: String(raw.email ?? ""),
      message: String(raw.message ?? ""),
    };

    // Validación en el cliente antes de gastar una petición al servidor.
    const found = validate(values);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      setStatus("idle");
      form.querySelector<HTMLElement>(`[name="${Object.keys(found)[0]}"]`)?.focus();
      return;
    }

    setErrors({});
    setStatus("loading");
    setErrorMessage("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, nx_verif: raw.nx_verif ?? "" }),
      });
      const result = await res.json().catch(() => ({}));

      if (!res.ok) {
        setStatus("error");
        setErrorMessage(result.error || "No se pudo enviar el mensaje.");
        return;
      }

      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
      setErrorMessage("No se pudo enviar el mensaje. Revisa tu conexión.");
    }
  };

  /** Limpia el error de un campo en cuanto el visitante lo corrige. */
  const clearError = (field: Field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  if (status === "success") {
    return (
      <div
        className="flex flex-col items-center gap-3 px-2 py-12 text-center"
        role="status"
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 size={28} />
        </span>
        <p className="font-display text-2xl text-fg">
          ¡Mensaje enviado!
        </p>
        <p className="max-w-sm text-sm leading-relaxed text-fg-muted">
          Gracias por escribirnos. Te responderemos pronto al correo o teléfono
          que dejaste.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="enlace mt-2 text-sm font-medium text-signal"
        >
          Enviar otro mensaje
        </button>
      </div>
    );
  }

  const inputTone = (field: Field) =>
    errors[field]
      ? "border-danger"
      : "border-line-strong";

  return (
    <form onSubmit={handleSubmit} noValidate className="text-left">
      {/* Trampa para bots: una persona nunca ve ni rellena este campo.
          El nombre no debe parecer un dato personal ("company", "website"...):
          Chrome y Edge autocompletan esos campos aunque estén ocultos y el
          mensaje real se descartaría como spam. */}
      <input
        type="text"
        name="nx_verif"
        tabIndex={-1}
        autoComplete="off"
        data-1p-ignore
        data-lpignore="true"
        aria-hidden="true"
        className="pointer-events-none absolute left-[-9999px] h-0 w-0 opacity-0"
      />

      <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="text-kicker font-medium text-fg-muted">
            Nombre <span aria-hidden className="text-signal">*</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Tu nombre"
            aria-required="true"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
            onChange={() => clearError("name")}
            className={`${fieldClass} ${inputTone("name")}`}
          />
          {errors.name && (
            <p id="name-error" className="text-xs text-danger">
              {errors.name}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="phone" className="text-kicker font-medium text-fg-muted">
            Teléfono / WhatsApp <span aria-hidden className="text-signal">*</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+57 300 000 0000"
            aria-required="true"
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            onChange={() => clearError("phone")}
            className={`${fieldClass} ${inputTone("phone")}`}
          />
          {errors.phone && (
            <p id="phone-error" className="text-xs text-danger">
              {errors.phone}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="email" className="text-kicker font-medium text-fg-muted">
            Correo electrónico <span aria-hidden className="text-signal">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="tucorreo@ejemplo.com"
            aria-required="true"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            onChange={() => clearError("email")}
            className={`${fieldClass} ${inputTone("email")}`}
          />
          {errors.email && (
            <p id="email-error" className="text-xs text-danger">
              {errors.email}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="message" className="text-kicker font-medium text-fg-muted">
            Cuéntanos sobre tu proyecto{" "}
            <span className="text-fg-subtle">(opcional)</span>
          </label>
          <textarea
            id="message"
            name="message"
            rows={4}
            placeholder="¿Qué necesitas construir?"
            className={`${fieldClass} resize-none border-line-strong`}
          />
        </div>
      </div>

      {status === "error" && (
        <div
          role="alert"
          className="mt-4 rounded-sm border-l-2 border-danger bg-danger/5 px-4 py-3 text-sm text-danger"
        >
          <p className="flex items-start gap-2">
            <AlertCircle size={16} className="mt-0.5 flex-none" />
            {errorMessage}
          </p>
          {/* Si el correo falla, el contacto no se pierde: se ofrece WhatsApp
              en el mismo sitio en vez de dejar al visitante en un callejón. */}
          <a
            href={siteConfig.whatsapp.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-fg underline underline-offset-4 transition-colors hover:text-signal"
          >
            <MessageCircle size={13} />
            Escríbenos por WhatsApp
          </a>
        </div>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className="btn btn-primario mt-10 w-full disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "loading" ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Enviando...
          </>
        ) : (
          <>
            <Send size={16} />
            Enviar mensaje
          </>
        )}
      </button>
    </form>
  );
}
