export type TipoNegocioLocal = "Comércio Local" | "Serviço Local" | "Hospedagem Local";

export interface ComercioLocalItem {
  id: string;
  slug: string;
  nome: string;
  tipo: TipoNegocioLocal;
  categoria: string;
  cidade: string;
  descricao: string;
  siteUrl: string;
  imagemUrl?: string;
  whatsapp: string;
  instagram?: string;
  origemPortal?: string;
  verificado?: boolean;
  atualizadoEm?: number;
}

export const COMERCIOS_LOCAIS_INICIAIS: ComercioLocalItem[] = [
  {
    id: "aquirazmotos",
    slug: "aquirazmotos",
    nome: "Aquiraz Motos Store",
    tipo: "Comércio Local",
    categoria: "Peças, Pneus e Oficina",
    cidade: "Av. Torres de Melo, 294 · Aquiraz/CE",
    descricao:
      "Desde 2005 em Aquiraz: peças, oficina especializada, pneus Michelin, Pirelli e Levorin, capacetes LS2, TEXX e ASX em até 10x sem juros.",
    siteUrl: "/aquirazmotos",
    imagemUrl: "/vitrine/aquiraz-motos-store.png",
    whatsapp: "5585985775131",
    instagram: "aquiraz_motos",
    origemPortal: "visiteaquiraz.com.br",
    verificado: true,
  },
  {
    id: "casarosa",
    slug: "casarosa",
    nome: "Casa Rosa · Porto das Dunas",
    tipo: "Hospedagem Local",
    categoria: "Casa de Temporada",
    cidade: "Porto das Dunas · Aquiraz/CE",
    descricao:
      "Casa de temporada completa perto do Beach Park e da praia do Porto das Dunas, ideal para famílias e grupos com reserva direta.",
    siteUrl: "https://jobpago.com.br/casarosa",
    imagemUrl: "/vitrine/casarosa.webp",
    whatsapp: "5585994505175",
    instagram: "casarosaportodasdunas",
    origemPortal: "jobpago.com.br",
    verificado: true,
  },
];
