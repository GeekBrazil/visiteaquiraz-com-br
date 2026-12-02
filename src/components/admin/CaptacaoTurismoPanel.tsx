"use client";

import { useEffect, useMemo, useState } from "react";
import type { EmpresaTurismoLead } from "@/app/api/admin/captacao-turismo/route";

type PitchTipo = "vitrine" | "destaque" | "temporada";

export default function CaptacaoTurismoPanel() {
  const [empresas, setEmpresas] = useState<EmpresaTurismoLead[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [categoriaFiltro, setCategoriaFiltro] = useState<string>("todas");
  const [fonteFiltro, setFonteFiltro] = useState<string>("todas");
  const [somenteWhatsapp, setSomenteWhatsapp] = useState<boolean>(true);
  const [busca, setBusca] = useState<string>("");
  const [pitchTipo, setPitchTipo] = useState<PitchTipo>("vitrine");
  const [contatados, setContatados] = useState<Record<string, boolean>>({});
  const [copiadoCnpj, setCopiadoCnpj] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("visiteaquiraz_contatados");
      if (saved) setContatados(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  const carregar = async () => {
    setCarregando(true);
    setErro(null);
    try {
      const res = await fetch("/api/admin/captacao-turismo", { cache: "no-store" });
      if (!res.ok) throw new Error(`Erro ${res.status}`);
      const data = await res.json();
      setEmpresas(Array.isArray(data.empresas) ? data.empresas : []);
    } catch (e: any) {
      setErro(e?.message || "Falha ao carregar empresas de turismo.");
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  const marcarContatado = (cnpj: string) => {
    setContatados((prev) => {
      const next = { ...prev, [cnpj]: !prev[cnpj] };
      try {
        localStorage.setItem("visiteaquiraz_contatados", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const gerarMensagem = (emp: EmpresaTurismoLead): string => {
    const nomeCurto = emp.nome.replace(/^\d{2}\.\d{3}\.\d{3}\s+/, "");
    if (pitchTipo === "destaque") {
      return `Oi, tudo bem? Aqui é o Allan, do Visite Aquiraz (visiteaquiraz.com.br).

Estamos montando a lista de lugares recomendados para quem visita Porto das Dunas, Prainha e Iguape. Queria saber se vocês têm interesse em colocar a ${nomeCurto} em destaque no portal, já com link direto para reservas no seu WhatsApp.

Se quiser, te explico rapidinho como funciona.`;
    }
    if (pitchTipo === "temporada") {
      return `Oi! Tudo bem? Aqui é o Allan, do portal Visite Aquiraz (visiteaquiraz.com.br).

Estamos atualizando o guia de ${emp.categoria === "hospedagem" ? "hospedagem" : emp.categoria === "gastronomia" ? "restaurantes" : "passeios e serviços"} da cidade para os próximos feriados. Quer incluir a ${nomeCurto} no roteiro com contato direto no seu WhatsApp?`;
    }
    return `Oi, tudo bem? Aqui é o Allan, do portal Visite Aquiraz (visiteaquiraz.com.br).

Vi o cadastro da ${nomeCurto} aqui em Aquiraz e queria convidar vocês para entrar na nossa página de comércios e serviços locais, com botão direto para o WhatsApp de vocês.

Posso te mandar o link para você ver como fica?`;
  };

  const filtradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return empresas.filter((e) => {
      if (categoriaFiltro !== "todas" && e.categoria !== categoriaFiltro) return false;
      if (fonteFiltro !== "todas" && e.fonte !== fonteFiltro) return false;
      if (somenteWhatsapp && e.whatsappDigits.length < 12) return false;
      if (q) {
        const hay = `${e.nome} ${e.bairro} ${e.cnae} ${e.categoriaLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [empresas, categoriaFiltro, fonteFiltro, somenteWhatsapp, busca]);

  return (
    <div className="space-y-6">
      {/* Cabeçalho + KPIs */}
      <section className="rounded-lg border border-duna-3 bg-duna-2/40 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-tinta">
              🎯 Captação de Empresas de Turismo · Aquiraz/CE
            </h2>
            <p className="mt-1 text-sm text-tinta-2">
              Base unificada do <strong>Cadastur Oficial</strong> +{" "}
              <strong>Receita Federal / CNAE</strong> (hotelaria, gastronomia, agências, buggy/traslados e lazer) com disparo pronto no WhatsApp.
            </p>
          </div>
          <button
            type="button"
            onClick={carregar}
            disabled={carregando}
            className="min-h-10 rounded-md bg-esmeralda px-4 py-2 text-sm font-semibold text-renda hover:opacity-90 disabled:opacity-60"
          >
            {carregando ? "Atualizando..." : "🔄 Atualizar Base"}
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-4">
          <div className="rounded-md border border-duna-3 bg-white/70 p-3">
            <div className="text-xs font-semibold text-tinta-2">Total Mapeado</div>
            <div className="mt-1 text-2xl font-bold text-tinta">{empresas.length}</div>
          </div>
          <div className="rounded-md border border-duna-3 bg-white/70 p-3">
            <div className="text-xs font-semibold text-tinta-2">Com WhatsApp Válido</div>
            <div className="mt-1 text-2xl font-bold text-esmeralda">
              {empresas.filter((e) => e.whatsappDigits.length >= 12).length}
            </div>
          </div>
          <div className="rounded-md border border-duna-3 bg-white/70 p-3">
            <div className="text-xs font-semibold text-tinta-2">Cadastur Oficial</div>
            <div className="mt-1 text-2xl font-bold text-tinta">
              {empresas.filter((e) => e.fonte === "Cadastur Oficial").length}
            </div>
          </div>
          <div className="rounded-md border border-duna-3 bg-white/70 p-3">
            <div className="text-xs font-semibold text-tinta-2">Já Contatados</div>
            <div className="mt-1 text-2xl font-bold text-tinta">
              {Object.values(contatados).filter(Boolean).length}
            </div>
          </div>
        </div>
      </section>

      {/* Filtros + Modelo de Mensagem */}
      <section className="rounded-lg border border-duna-3 bg-duna-2/30 p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "todas", label: "Todas Categorias" },
            { id: "hospedagem", label: "🏨 Hospedagem" },
            { id: "gastronomia", label: "🍽️ Gastronomia" },
            { id: "agencia", label: "🧭 Agências" },
            { id: "transporte", label: "🚐 Transporte / Buggy" },
            { id: "lazer", label: "🌊 Lazer / Parques" },
            { id: "imobiliaria", label: "🏡 Imobiliárias" },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoriaFiltro(cat.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                categoriaFiltro === cat.id
                  ? "bg-esmeralda text-renda"
                  : "border border-duna-3 bg-white text-tinta-2 hover:border-esmeralda"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome, bairro ou CNAE..."
            className="rounded-md border border-duna-3 bg-white px-3 py-2 text-sm text-tinta"
          />

          <select
            value={fonteFiltro}
            onChange={(e) => setFonteFiltro(e.target.value)}
            className="rounded-md border border-duna-3 bg-white px-3 py-2 text-sm text-tinta"
          >
            <option value="todas">Todas as fontes (Cadastur + Receita)</option>
            <option value="Cadastur Oficial">Somente Cadastur Oficial</option>
            <option value="Receita Federal / CNAE">Somente Receita Federal / CNAE</option>
          </select>

          <select
            value={pitchTipo}
            onChange={(e) => setPitchTipo(e.target.value as PitchTipo)}
            className="rounded-md border border-duna-3 bg-white px-3 py-2 text-sm text-tinta font-semibold"
          >
            <option value="vitrine">💬 Pitch: Convite Vitrine Local</option>
            <option value="destaque">⭐ Pitch: Destaque + Artigo SEO</option>
            <option value="temporada">☀️ Pitch: Roteiro Alta Temporada</option>
          </select>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-tinta-2 cursor-pointer">
          <input
            type="checkbox"
            checked={somenteWhatsapp}
            onChange={(e) => setSomenteWhatsapp(e.target.checked)}
          />
          Mostrar apenas empresas com telefone/WhatsApp válido ({filtradas.length} exibidas)
        </label>
      </section>

      {erro && (
        <div className="rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-800">
          {erro}
        </div>
      )}

      {/* Lista de Leads */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtradas.map((emp) => {
          const msg = gerarMensagem(emp);
          const jaContatado = Boolean(contatados[emp.cnpj]);
          const waUrl =
            emp.whatsappDigits.length >= 12
              ? `https://wa.me/${emp.whatsappDigits}?text=${encodeURIComponent(msg)}`
              : null;

          return (
            <div
              key={emp.cnpj}
              className={`rounded-lg border p-5 transition-colors ${
                jaContatado
                  ? "border-emerald-300 bg-emerald-50/40"
                  : "border-duna-3 bg-white"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block rounded bg-duna-2 px-2 py-0.5 text-[11px] font-bold text-tinta">
                    {emp.categoriaLabel}
                  </span>
                  <h3 className="mt-1.5 text-base font-bold text-tinta leading-snug">
                    {emp.nome}
                  </h3>
                </div>
                <span className="shrink-0 rounded-full border border-duna-3 px-2 py-0.5 text-[11px] font-semibold text-tinta-2">
                  {emp.fonte}
                </span>
              </div>

              <div className="mt-2 space-y-1 text-xs text-tinta-2">
                <div>
                  <strong>CNPJ:</strong> {emp.cnpj} · <strong>CNAE:</strong> {emp.cnae} ·{" "}
                  <strong>Porte:</strong> {emp.porte}
                </div>
                <div>
                  <strong>Local:</strong> {emp.endereco}
                </div>
                <div>
                  <strong>Telefone:</strong> {emp.telefone}
                  {emp.email ? ` · ${emp.email}` : ""}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {waUrl ? (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => {
                      if (!jaContatado) marcarContatado(emp.cnpj);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    📲 Enviar WhatsApp
                  </a>
                ) : (
                  <span className="rounded-md bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-500">
                    Sem WhatsApp válido
                  </span>
                )}

                <a
                  href={`https://www.google.com/search?q=${encodeURIComponent(`${emp.nome.replace(/^\d{2}\.\d{3}\.\d{3}\s+/, "")} Aquiraz CE`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-duna-3 bg-white px-3 py-2 text-xs font-semibold text-tinta hover:border-esmeralda"
                >
                  🔍 Google
                </a>

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${emp.nome.replace(/^\d{2}\.\d{3}\.\d{3}\s+/, "")} Aquiraz CE`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-duna-3 bg-white px-3 py-2 text-xs font-semibold text-tinta hover:border-esmeralda"
                >
                  📍 Maps
                </a>

                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(msg);
                    setCopiadoCnpj(emp.cnpj);
                    setTimeout(() => setCopiadoCnpj(null), 1800);
                  }}
                  className="rounded-md border border-duna-3 bg-duna-2/40 px-3 py-2 text-xs font-semibold text-tinta hover:border-esmeralda"
                >
                  {copiadoCnpj === emp.cnpj ? "✓ Mensagem copiada" : "📋 Copiar Mensagem"}
                </button>

                <button
                  type="button"
                  onClick={() => marcarContatado(emp.cnpj)}
                  className={`rounded-md px-3 py-2 text-xs font-semibold ${
                    jaContatado
                      ? "bg-emerald-100 text-emerald-800"
                      : "border border-duna-3 text-tinta-2 hover:bg-duna-2/40"
                  }`}
                >
                  {jaContatado ? "✓ Contatado" : "Marcar contatado"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

