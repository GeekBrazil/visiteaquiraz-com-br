import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import cadasturAquiraz from "@/data/cadastur-aquiraz.json";

export const dynamic = "force-dynamic";

const API_BASE =
  process.env.PNCP_API_URL ||
  "http://l7o87txsftz6r3u97g1ra1j8.188.245.70.109.sslip.io";
const API_KEY = process.env.PNCP_API_KEY || "";

export interface EmpresaTurismoLead {
  cnpj: string;
  nome: string;
  categoria:
    | "hospedagem"
    | "gastronomia"
    | "agencia"
    | "transporte"
    | "lazer"
    | "imobiliaria";
  categoriaLabel: string;
  cnae: string;
  bairro: string;
  endereco: string;
  telefone: string;
  whatsappDigits: string;
  email: string | null;
  porte: string;
  fonte: "Cadastur Oficial" | "Receita Federal / CNAE";
}

function formatCNPJ(cnpj: string): string {
  const c = cnpj.replace(/\D/g, "");
  if (c.length !== 14) return cnpj;
  return `${c.slice(0, 2)}.${c.slice(2, 5)}.${c.slice(5, 8)}/${c.slice(8, 12)}-${c.slice(12)}`;
}

function formatCnae(raw?: string): string {
  const d = (raw || "").replace(/\D/g, "");
  if (d.length === 7) return `${d.slice(0, 4)}-${d.slice(4, 5)}/${d.slice(5, 7)}`;
  return raw || "5510-8/01";
}

function toWhatsAppDigits(tel?: string): string {
  const d = (tel || "").replace(/\D/g, "");
  if (d.length < 10) return "";
  return d.startsWith("55") ? d : `55${d}`;
}

function classificarTurismoPorCnae(cnaeRaw?: string): {
  match: boolean;
  categoria: EmpresaTurismoLead["categoria"];
  categoriaLabel: string;
} {
  const c = (cnaeRaw || "").replace(/\D/g, "");
  if (c.startsWith("5510") || c.startsWith("5590")) {
    return { match: true, categoria: "hospedagem", categoriaLabel: "🏨 Hotel / Pousada / Resort" };
  }
  if (c.startsWith("5611") || c.startsWith("5612") || c.startsWith("5620")) {
    return { match: true, categoria: "gastronomia", categoriaLabel: "🍽️ Restaurante / Bar / Gastronomia" };
  }
  if (c.startsWith("7911") || c.startsWith("7912") || c.startsWith("7990")) {
    return { match: true, categoria: "agencia", categoriaLabel: "🧭 Agência / Receptivo Turístico" };
  }
  if (c.startsWith("4929") || c.startsWith("4923") || c.startsWith("7711")) {
    return { match: true, categoria: "transporte", categoriaLabel: "🚐 Transporte Turístico / Buggy / Locação" };
  }
  if (c.startsWith("9329") || c.startsWith("9321") || c.startsWith("9319") || c.startsWith("7721")) {
    return { match: true, categoria: "lazer", categoriaLabel: "🌊 Parque / Lazer / Passeios Náuticos" };
  }
  if (c.startsWith("6821") || c.startsWith("6810")) {
    return { match: true, categoria: "imobiliaria", categoriaLabel: "🏡 Imobiliária / Temporada" };
  }
  return { match: false, categoria: "gastronomia", categoriaLabel: "🏪 Comércio Local" };
}

function mapCadasturCategoria(a?: string): {
  categoria: EmpresaTurismoLead["categoria"];
  categoriaLabel: string;
  cnae: string;
} {
  const k = (a || "").toLowerCase();
  if (k.includes("hosped")) {
    return { categoria: "hospedagem", categoriaLabel: "🏨 Hotel / Pousada / Resort", cnae: "5510-8/01" };
  }
  if (k.includes("agencia") || k.includes("agência")) {
    return { categoria: "agencia", categoriaLabel: "🧭 Agência / Receptivo Turístico", cnae: "7911-2/00" };
  }
  if (k.includes("transport")) {
    return { categoria: "transporte", categoriaLabel: "🚐 Transporte Turístico / Buggy / Traslado", cnae: "4929-9/02" };
  }
  if (k.includes("evento") || k.includes("parque") || k.includes("lazer")) {
    return { categoria: "lazer", categoriaLabel: "🌊 Lazer / Eventos Turísticos", cnae: "9329-8/99" };
  }
  return { categoria: "gastronomia", categoriaLabel: "🍽️ Gastronomia / Turismo", cnae: "5611-2/01" };
}

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const resultados: EmpresaTurismoLead[] = [];
  const vistos = new Set<string>();

  // 1. Cadastur Oficial de Aquiraz/CE (banco local já existente)
  const prospectsCadastur = Array.isArray((cadasturAquiraz as any)?.prospects)
    ? (cadasturAquiraz as any).prospects
    : [];

  for (const p of prospectsCadastur) {
    const cnpjLimpo = String(p.c || "").replace(/\D/g, "");
    if (!cnpjLimpo || vistos.has(cnpjLimpo)) continue;
    vistos.add(cnpjLimpo);

    const cat = mapCadasturCategoria(p.a);
    const tel = String(p.t || "").trim();
    resultados.push({
      cnpj: formatCNPJ(cnpjLimpo),
      nome: String(p.n || `Empresa ${cnpjLimpo}`),
      categoria: cat.categoria,
      categoriaLabel: cat.categoriaLabel,
      cnae: cat.cnae,
      bairro: "Aquiraz / CE",
      endereco: "Cadastro Oficial Cadastur · Aquiraz/CE",
      telefone: tel || "Não informado",
      whatsappDigits: toWhatsAppDigits(tel),
      email: null,
      porte: String(p.p || "ME/EPP"),
      fonte: "Cadastur Oficial",
    });
  }

  // 2. Banco Live Receita Federal / CNPJ filtrado para Aquiraz/CE (CNAEs de Turismo)
  try {
    const headers: Record<string, string> = {};
    if (API_KEY) headers["X-API-Key"] = API_KEY;

    const url = new URL(`${API_BASE}/empresas`);
    url.searchParams.set("municipio", "Aquiraz");
    url.searchParams.set("uf", "CE");
    url.searchParams.set("limit", "1000");

    const res = await fetch(url.toString(), { headers, cache: "no-store" });
    if (res.ok) {
      const lista = await res.json();
      if (Array.isArray(lista)) {
        for (const item of lista) {
          const cnpjLimpo = String(item.cnpj || "").replace(/\D/g, "");
          if (!cnpjLimpo || vistos.has(cnpjLimpo)) continue;

          const cls = classificarTurismoPorCnae(item.cnae_principal);
          if (!cls.match) continue;

          vistos.add(cnpjLimpo);
          const nome = item.nome_fantasia || item.razao_social || `Empresa ${formatCNPJ(cnpjLimpo)}`;
          const tel = String(item.telefone || "").trim();
          const bairro = item.bairro || "Centro / Orla";

          resultados.push({
            cnpj: formatCNPJ(cnpjLimpo),
            nome,
            categoria: cls.categoria,
            categoriaLabel: cls.categoriaLabel,
            cnae: formatCnae(item.cnae_principal),
            bairro,
            endereco: item.logradouro
              ? `${item.logradouro}${item.numero ? ", " + item.numero : ""} - ${bairro}, Aquiraz/CE`
              : `${bairro}, Aquiraz/CE`,
            telefone: tel || "Não informado",
            whatsappDigits: toWhatsAppDigits(tel),
            email: item.email || null,
            porte: /\b(MEI|ME|EPP)\b/i.test(nome) ? "ME / EPP" : "Empresa Ativa",
            fonte: "Receita Federal / CNAE",
          });
        }
      }
    }
  } catch {
    // Mantém os 23 registros locais do Cadastur se a API externa estiver indisponível
  }

  return NextResponse.json({
    municipio: "Aquiraz",
    uf: "CE",
    total: resultados.length,
    comWhatsapp: resultados.filter((r) => r.whatsappDigits.length >= 12).length,
    empresas: resultados,
  });
}

