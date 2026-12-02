import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import LeadMagnetModal from "@/components/LeadMagnetModal";

const display = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--fonte-display",
});

const corpo = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--fonte-corpo",
});

const SITE = "https://visiteaquiraz.com.br";
const TITULO = "Visite Aquiraz — Porto das Dunas, Beach Park, Prainha e Primeira Capital do Ceará";
const DESCRICAO =
  "Guia completo de Aquiraz e Porto das Dunas: dunas móveis, Beach Park, renda de bilro na Prainha, Praia do Presídio, kitesurf no Rio Pacoti e centro histórico.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  verification: {
    google: "g-7kErvg2y_bg8a_65640FBK4eroSZ7G51nMa3asK2c",
  },
  title: {
    default: TITULO,
    template: "%s · Visite Aquiraz",
  },
  description: DESCRICAO,
  keywords: [
    "Aquiraz Ceará",
    "Porto das Dunas",
    "Beach Park Aquiraz",
    "Prainha Aquiraz",
    "Centro das Rendeiras",
    "Praia do Presídio",
    "Praia do Iguape",
    "Reserva do Batoque",
    "Primeira Capital do Ceará",
    "Turismo Ceará",
    "Dunas de Aquiraz",
  ],
  authors: [{ name: "Allan Candido" }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: SITE,
    siteName: "Visite Aquiraz",
    title: TITULO,
    description: DESCRICAO,
    images: [
      {
        url: "https://visiteaquiraz.com.br/og-visiteaquiraz.jpg?v=20261126",
        secureUrl: "https://visiteaquiraz.com.br/og-visiteaquiraz.jpg?v=20261126",
        type: "image/jpeg",
        width: 1200,
        height: 630,
        alt: "Visite Aquiraz — Porto das Dunas, Beach Park, Prainha e Primeira Capital do Ceará",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITULO,
    description: DESCRICAO,
    images: ["https://visiteaquiraz.com.br/og-visiteaquiraz.jpg?v=20261126"],
  },
  robots: {
    index: true,
    follow: true,
  },
  manifest: "/manifest.json",
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-192.png",
  },
  appleWebApp: { capable: true, title: "Visite Aquiraz", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#faf6ee",
  colorScheme: "light",
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "TouristDestination",
  name: "Aquiraz",
  description: DESCRICAO,
  url: SITE,
  touristType: [
    "Turismo de Sol e Praia",
    "Ecoturismo",
    "Turismo Cultural e Histórico",
    "Esportes Náuticos e Kitesurf",
  ],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Aquiraz",
    addressRegion: "CE",
    addressCountry: "BR",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: -3.838,
    longitude: -38.393,
  },
  includesAttraction: [
    { "@type": "TouristAttraction", name: "Porto das Dunas" },
    { "@type": "TouristAttraction", name: "Beach Park" },
    { "@type": "TouristAttraction", name: "Prainha e Centro das Rendeiras" },
    { "@type": "TouristAttraction", name: "Praia do Presídio" },
    { "@type": "TouristAttraction", name: "Praia do Iguape" },
    { "@type": "TouristAttraction", name: "Reserva Extrativista do Batoque" },
    { "@type": "TouristAttraction", name: "Centro Histórico de Aquiraz (1699)" },
    { "@type": "TouristAttraction", name: "Área de Proteção Ambiental do Rio Pacoti" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pt-BR"
      className={`${display.variable} ${corpo.variable} h-full`}
    >
      <body className="min-h-full">
        <div aria-hidden="true" className="progresso-leitura" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-[4px] focus:bg-tinta focus:px-5 focus:py-3 focus:text-duna"
        >
          Ir para o conteúdo
        </a>
        {children}
        <LeadMagnetModal />
        <Script src="/pwa.js" strategy="afterInteractive" />
        <Script src="https://allancandido.com/r.js" data-site="visiteaquiraz" strategy="afterInteractive" />
        <Script src="https://allancandido.com/chat/widget.js" data-site="visiteaquiraz" strategy="lazyOnload" />
      </body>
    </html>
  );
}
