"use client";

import { useEffect, useMemo, useState } from "react";
import {
  COMERCIOS_LOCAIS_INICIAIS,
  type ComercioLocalItem,
  type TipoNegocioLocal,
} from "@/data/comercioLocal";

interface SecaoComercioLocalProps {
  portalNome?: string;
  titulo?: string;
  subtitulo?: string;
  feedUrl?: string;
  whatsappAnunciar?: string;
}

const TIPOS_FILTRO: Array<"Todos" | TipoNegocioLocal> = [
  "Todos",
  "Comércio Local",
  "Serviço Local",
  "Hospedagem Local",
];

export default function SecaoComercioLocal({
  portalNome = "Visite Aquiraz",
  titulo = "Comércio, serviços e hospedagens locais",
  subtitulo = "Empresas da região com site próprio, atendimento rápido no WhatsApp e cadastro integrado entre o portal regional e o JobPago.",
  feedUrl = process.env.NEXT_PUBLIC_COMERCIO_FEED_URL || "/api/comercio-local",
  whatsappAnunciar = "5524993326966",
}: SecaoComercioLocalProps) {
  const [itens, setItens] = useState<ComercioLocalItem[]>(COMERCIOS_LOCAIS_INICIAIS);
  const [tipoAtivo, setTipoAtivo] = useState<"Todos" | TipoNegocioLocal>("Todos");
  const [compartilhadoId, setCompartilhadoId] = useState<string | null>(null);

  useEffect(() => {
    if (!feedUrl) return;
    let ativo = true;
    fetch(feedUrl, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!ativo || !d?.ok || !Array.isArray(d.comercios) || !d.comercios.length) return;
        const imgMap = new Map(COMERCIOS_LOCAIS_INICIAIS.map((x) => [x.slug, x.imagemUrl]));
        setItens(
          (d.comercios as ComercioLocalItem[]).map((c) => ({
            ...c,
            imagemUrl: c.imagemUrl || imgMap.get(c.slug),
          }))
        );
      })
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, [feedUrl]);

  const filtrados = useMemo(
    () => (tipoAtivo === "Todos" ? itens : itens.filter((c) => c.tipo === tipoAtivo)),
    [itens, tipoAtivo]
  );

  async function compartilharCard(item: ComercioLocalItem) {
    const shareUrl = item.siteUrl || (typeof window !== "undefined" ? `${window.location.origin}/#comercio-local` : "");
    const texto = `${item.nome} (${item.tipo} · ${item.cidade}) — no ${portalNome}: ${shareUrl}`;

    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: item.nome, text: `${item.nome} · ${item.descricao}`, url: shareUrl });
        setCompartilhadoId(item.id);
        setTimeout(() => setCompartilhadoId(null), 2600);
        return;
      }
    } catch {}

    let copiado = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(texto);
        copiado = true;
      }
    } catch {}
    if (!copiado) {
      try {
        const ta = document.createElement("textarea");
        ta.value = texto;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        copiado = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        copiado = false;
      }
    }
    if (copiado) {
      setCompartilhadoId(item.id);
      setTimeout(() => setCompartilhadoId(null), 2600);
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
    }
  }

  return (
    <section id="comercio-local" className="border-b border-duna-3 bg-duna py-20">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-duna-3 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 className="t1 text-tinta">{titulo}</h2>
            <p className="mt-3 text-base leading-relaxed text-tinta-2">{subtitulo}</p>
          </div>
          <a
            href={`https://wa.me/${whatsappAnunciar}?text=${encodeURIComponent(`Olá, quero incluir meu negócio na seção Comércio, Serviço e Hospedagem Local do ${portalNome}.`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center rounded-md border border-tinta/20 bg-duna-2 px-4 py-2.5 text-sm font-semibold text-tinta transition-colors hover:border-esmeralda hover:text-esmeralda"
          >
            Incluir meu negócio
          </a>
        </div>

        {/* Filtros limpos em linha */}
        <div className="mt-6 flex flex-wrap gap-2">
          {TIPOS_FILTRO.map((tipo) => (
            <button
              key={tipo}
              type="button"
              onClick={() => setTipoAtivo(tipo)}
              className={`cursor-pointer rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors ${
                tipoAtivo === tipo
                  ? "border-esmeralda bg-esmeralda text-renda"
                  : "border-duna-3 bg-duna text-tinta-2 hover:border-tinta/40 hover:text-tinta"
              }`}
            >
              {tipo}
            </button>
          ))}
        </div>

        {/* Grid Editorial */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtrados.map((item) => {
            const waMsg = `Olá, vi a ${item.nome} no ${portalNome} e gostaria de mais informações.`;
            const waShareText = `${item.nome} (${item.cidade}) no ${portalNome}: ${item.siteUrl}`;
            return (
              <article
                key={item.id}
                className="flex h-full flex-col justify-between overflow-hidden rounded-lg border border-duna-3 bg-duna transition-colors hover:border-esmeralda/60"
              >
                <div>
                  {item.imagemUrl && (
                    <a href={item.siteUrl} target="_blank" rel="noopener noreferrer" className="block border-b border-duna-3 bg-duna-2">
                      <img
                        src={item.imagemUrl}
                        alt={item.nome}
                        className="aspect-[16/10] w-full object-cover object-top"
                        loading="lazy"
                      />
                    </a>
                  )}
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2 text-xs text-tinta-2">
                      <span className="font-semibold text-esmeralda">{item.tipo}</span>
                      <span>{item.categoria}</span>
                    </div>
                    <h3 className="t3 mt-2 text-tinta">{item.nome}</h3>
                    <p className="mt-1 text-xs font-medium text-tinta-2">{item.cidade}</p>
                    <p className="mt-3 text-sm leading-relaxed text-tinta-2">{item.descricao}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 border-t border-duna-3 px-6 py-4">
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={item.siteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center rounded-md bg-esmeralda px-3 py-2 text-xs font-semibold text-renda transition-colors hover:bg-esmeralda-esc"
                    >
                      Abrir site
                    </a>
                    <a
                      href={`https://wa.me/${item.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(waMsg)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center rounded-md border border-duna-3 bg-duna-2 px-3 py-2 text-xs font-semibold text-tinta transition-colors hover:border-esmeralda"
                    >
                      WhatsApp
                    </a>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => compartilharCard(item)}
                      className="flex-1 cursor-pointer rounded-md border border-duna-3 bg-transparent px-3 py-2 text-xs font-semibold text-tinta-2 transition-colors hover:border-esmeralda hover:text-esmeralda"
                    >
                      {compartilhadoId === item.id ? "Link copiado" : "Compartilhar negócio"}
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(waShareText)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-md border border-duna-3 px-3 py-2 text-xs font-semibold text-tinta-2 transition-colors hover:border-esmeralda hover:text-esmeralda"
                    >
                      Enviar no Zap
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
