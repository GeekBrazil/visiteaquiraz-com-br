"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "va_isca_dismissed_v1";
const CONFIG_URL =
  process.env.NEXT_PUBLIC_ISCAS_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://allancandido.com/api/iscas/config?site=visiteaquiraz"
    : "http://127.0.0.1:3001/api/iscas/config?site=visiteaquiraz");

interface IscaCfg {
  ativo: boolean;
  badge: string;
  titulo: string;
  subtitulo: string;
  botao_texto: string;
  entrega_tipo: "link" | "pdf";
  entrega_url: string;
  entrega_label: string;
}

export default function LeadMagnetModal() {
  const [open, setOpen] = useState(false);
  const [cfg, setCfg] = useState<IscaCfg>({
    ativo: true,
    badge: "Guia Semanal de Aquiraz",
    titulo: "Antes de sair: receba o Roteiro + Tábua de Marés de Aquiraz",
    subtitulo:
      "Dicas práticas de Porto das Dunas, Prainha, vento no Pacoti e acesso direto à nossa Calculadora de Viagem.",
    botao_texto: "Receber Roteiro Gratuito",
    entrega_tipo: "link",
    entrega_url: "/#calculadora",
    entrega_label: "Abrir Calculadora de Viagem →",
  });
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [errMsg, setErrMsg] = useState("");

  useEffect(() => {
    fetch(CONFIG_URL, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setCfg((prev) => ({ ...prev, ...d }));
      })
      .catch(() => {});

    try {
      if (localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY)) return;
    } catch {}

    let triggered = false;
    const trigger = () => {
      if (triggered) return;
      triggered = true;
      setOpen(true);
    };

    const timer = window.setTimeout(trigger, 18000);
    const onMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 8) trigger();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };

    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  function dismiss() {
    setOpen(false);
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {}
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrMsg("");
    setStatus("sending");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: nome.trim(),
          email: email.trim(),
          whatsapp: whatsapp.trim(),
          origem: "isca-saida-visiteaquiraz",
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Erro ao enviar");
      }
      setStatus("done");
      try {
        localStorage.setItem(STORAGE_KEY, "1");
      } catch {}
    } catch (err) {
      setStatus("error");
      setErrMsg(err instanceof Error ? err.message : "Verifique seu e-mail e tente novamente.");
    }
  }

  if (!open || !cfg.ativo) return null;

  const resolvedUrl =
    cfg.entrega_url.startsWith("/iscas/") && process.env.NODE_ENV !== "production"
      ? `http://127.0.0.1:3001${cfg.entrega_url}`
      : cfg.entrega_url.startsWith("/iscas/")
        ? `https://allancandido.com${cfg.entrega_url}`
        : cfg.entrega_url;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={dismiss}
      role="dialog"
      aria-modal="true"
      aria-label={cfg.titulo}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-duna-3 bg-duna p-6 text-tinta shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={dismiss}
          aria-label="Fechar"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-duna-2 text-tinta-2 transition hover:bg-duna-3 cursor-pointer"
        >
          <span aria-hidden="true" className="text-lg leading-none">&times;</span>
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-esmeralda/10 px-3 py-1 text-[13px] font-bold uppercase tracking-wider text-esmeralda">
          <span>{cfg.badge}</span>
        </div>

        <h2 className="mt-3 font-serif text-xl font-bold leading-snug text-tinta">{cfg.titulo}</h2>
        <p className="mt-2 text-xs leading-relaxed text-tinta-2">{cfg.subtitulo}</p>

        {status === "done" ? (
          <div className="mt-5 space-y-3 rounded-xl border border-esmeralda/25 bg-esmeralda/10 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-esmeralda">
              <span aria-hidden="true">✓</span>
              <span>Roteiro liberado e enviado para seu e-mail!</span>
            </div>
            <a
              href={resolvedUrl}
              download={cfg.entrega_tipo === "pdf"}
              target={cfg.entrega_tipo === "pdf" || resolvedUrl.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              onClick={dismiss}
              className="btn-esmeralda inline-flex items-center gap-1.5 text-xs"
            >
              <span>{cfg.entrega_label}</span>
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-2.5">
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Seu nome"
              className="w-full rounded-md border border-duna-3 bg-duna-2 px-3.5 py-2.5 text-sm text-tinta placeholder:text-tinta-3 focus:border-esmeralda focus:outline-hidden"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Seu melhor e-mail"
              className="w-full rounded-md border border-duna-3 bg-duna-2 px-3.5 py-2.5 text-sm text-tinta placeholder:text-tinta-3 focus:border-esmeralda focus:outline-hidden"
            />
            <input
              type="tel"
              required
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="WhatsApp com DDD *"
              className="w-full rounded-md border border-duna-3 bg-duna-2 px-3.5 py-2.5 text-sm text-tinta placeholder:text-tinta-3 focus:border-esmeralda focus:outline-hidden"
            />
            {status === "error" && <p className="text-xs text-rose-600">{errMsg}</p>}
            <button
              type="submit"
              disabled={status === "sending"}
              className="btn-esmeralda flex w-full items-center justify-center gap-2 cursor-pointer"
            >
              <span>{status === "sending" ? "Enviando..." : `${cfg.botao_texto} →`}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
