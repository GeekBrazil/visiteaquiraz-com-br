import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import os from "os";

const FALLBACK_FILE = path.join(os.tmpdir(), "visiteaquiraz-leads.json");
const CRM_URL =
  process.env.CRM_LEADS_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://allancandido.com/api/leads"
    : "http://127.0.0.1:3001/api/leads");

const CONFIG_URL =
  process.env.NEXT_PUBLIC_ISCAS_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://allancandido.com/api/iscas/config?site=visiteaquiraz"
    : "http://127.0.0.1:3001/api/iscas/config?site=visiteaquiraz");

async function enviarRoteiroAquiraz(para: string, nome: string) {
  const chave = process.env.RESEND_API_KEY;
  if (!chave) return false;
  let cfg: { email_assunto?: string; email_corpo?: string; entrega_url?: string; entrega_label?: string } = {};
  try {
    const cr = await fetch(CONFIG_URL, { cache: "no-store" });
    if (cr.ok) cfg = await cr.json();
  } catch {}
  const rawUrl = cfg.entrega_url || "https://visiteaquiraz.com.br/#calculadora";
  const linkFinal = rawUrl.startsWith("/iscas/") ? `https://allancandido.com${rawUrl}` : rawUrl;
  const assunto = cfg.email_assunto || "Roteiro Completo de Aquiraz + Calculadora de Viagem";
  const corpo = cfg.email_corpo || "Aqui estão os links diretos do Visite Aquiraz para planejar sua viagem por Porto das Dunas, Prainha e Iguape.";
  const labelBotao = cfg.entrega_label || "Abrir Material";

  const html = `
    <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#1f2937;background:#faf6ee;border-radius:12px;">
      <h2 style="margin-top:0;color:#065f46;">Olá, ${nome}</h2>
      <p>${corpo}</p>
      <p style="margin:20px 0;"><a href="${linkFinal}" style="background:#065f46;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold;">${labelBotao}</a></p>
      <p style="font-size:12px;color:#6b7280;margin-top:24px;">Link direto: ${linkFinal}</p>
    </div>
  `;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || "Visite Aquiraz <avisos@allancandido.com>",
      to: [para],
      subject: assunto,
      html,
    }),
  });
  return res.ok;
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const nome = String(body.nome ?? "").trim().slice(0, 120) || "Visitante Aquiraz";
  const email = String(body.email ?? "").trim().slice(0, 200);
  const whatsapp = String(body.whatsapp ?? "").trim().slice(0, 40);
  const origem = String(body.origem ?? "visiteaquiraz").trim().slice(0, 80);

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Informe um e-mail válido." }, { status: 400 });
  }

  await enviarRoteiroAquiraz(email, nome).catch(() => false);

  // Centraliza no CRM do allancandido.com
  fetch(CRM_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nome,
      email,
      contato: whatsapp || email,
      interesse: "roteiro-aquiraz",
      origem,
      cidade: "Aquiraz",
      uf: "CE",
      lgpdConsent: true,
    }),
  }).catch(() => {});

  try {
    const existing = fs.existsSync(FALLBACK_FILE)
      ? JSON.parse(fs.readFileSync(FALLBACK_FILE, "utf-8"))
      : [];
    existing.push({ nome, email, whatsapp, origem, createdAt: new Date().toISOString() });
    fs.writeFileSync(FALLBACK_FILE, JSON.stringify(existing.slice(-500), null, 2));
  } catch {}

  return NextResponse.json({ ok: true });
}
