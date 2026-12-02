import type { FotoGaleria } from "@/lib/storage";

/**
 * Fotos ilustrativas provisórias usadas automaticamente apenas quando
 * ainda não há fotos enviadas no Cloudflare R2 (/admin).
 * Assim que você subir a primeira foto no /admin, este bloco deixa de ser usado.
 */
export const FOTOS_EXEMPLO: FotoGaleria[] = [
  {
    id: "exemplo-porto-das-dunas",
    url: "/exemplos/porto-das-dunas.jpg",
    key: "exemplos/porto-das-dunas.jpg",
    titulo: "Dunas douradas e mar esmeralda em Porto das Dunas (exemplo)",
    legenda: "Foto ilustrativa — substitua pelas suas fotos reais no /admin.",
    localSlug: "porto-das-dunas",
    localNome: "Porto das Dunas",
    destaque: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "exemplo-prainha",
    url: "/exemplos/prainha-jangadas.jpg",
    key: "exemplos/prainha-jangadas.jpg",
    titulo: "Jangadas tradicionais na Prainha de Aquiraz (exemplo)",
    legenda: "Foto ilustrativa — substitua pelas suas fotos reais no /admin.",
    localSlug: "prainha",
    localNome: "Prainha",
    destaque: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "exemplo-iguape",
    url: "/exemplos/praia-do-iguape.jpg",
    key: "exemplos/praia-do-iguape.jpg",
    titulo: "Pôr do sol nas dunas da Praia do Iguape (exemplo)",
    legenda: "Foto ilustrativa — substitua pelas suas fotos reais no /admin.",
    localSlug: "iguape-barro-preto",
    localNome: "Iguape & Barro Preto",
    destaque: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "exemplo-batoque",
    url: "/exemplos/reserva-do-batoque.jpg",
    key: "exemplos/reserva-do-batoque.jpg",
    titulo: "Praia preservada na Reserva do Batoque (exemplo)",
    legenda: "Foto ilustrativa — substitua pelas suas fotos reais no /admin.",
    localSlug: "batoque",
    localNome: "Reserva do Batoque",
    destaque: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "exemplo-costa-aquiraz",
    url: "/og-visiteaquiraz.jpg",
    key: "og-visiteaquiraz.jpg",
    titulo: "Litoral leste de Aquiraz, primeira capital do Ceará (exemplo)",
    legenda: "Foto ilustrativa — substitua pelas suas fotos reais no /admin.",
    localSlug: "centro-historico",
    localNome: "Centro Histórico",
    destaque: false,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
];

