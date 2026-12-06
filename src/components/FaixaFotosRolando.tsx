"use client";

import type { FotoGaleria } from "@/lib/storage";

interface Props {
  fotos: FotoGaleria[];
  olho?: string;
  titulo?: string;
  direcao?: "esquerda" | "direita";
  duracaoSegundos?: number;
}

export default function FaixaFotosRolando({
  fotos,
  olho = "Olhar Real · Aquiraz",
  titulo = "Cenas do litoral e da cidade em movimento",
  direcao = "esquerda",
  duracaoSegundos = 38,
}: Props) {
  if (!fotos || fotos.length === 0) return null;

  // Garante itens suficientes para loop contínuo sem lacunas
  const base = fotos.length >= 6 ? fotos : [...fotos, ...fotos, ...fotos].slice(0, Math.max(6, fotos.length * 2));
  const faixa = [...base, ...base];

  return (
    <section
      aria-label={titulo}
      className="overflow-hidden border-b border-duna-3 bg-duna-2/50 py-10"
    >
      <div className="mx-auto mb-5 flex max-w-6xl items-end justify-between gap-4 px-6 lg:px-8">
        <div>
          <p className="olho">{olho}</p>
          <h2 className="mt-1 font-serif text-xl font-bold text-tinta sm:text-2xl">
            {titulo}
          </h2>
        </div>
        <a
          href="#galeria"
          className="shrink-0 text-xs font-semibold text-esmeralda hover:underline"
        >
          Ver galeria completa →
        </a>
      </div>

      <div className="group relative w-full overflow-hidden">
        <div
          className="flex w-max gap-4 px-4 group-hover:[animation-play-state:paused]"
          style={{
            animation: `${
              direcao === "direita" ? "va-marquee-right" : "va-marquee-left"
            } ${duracaoSegundos}s linear infinite`,
          }}
        >
          {faixa.map((foto, idx) => (
            <a
              key={`${foto.id}-${idx}`}
              href="#galeria"
              className="relative block h-44 w-72 shrink-0 overflow-hidden rounded-xl border border-duna-3 bg-duna shadow-xs transition-transform duration-300 hover:-translate-y-1 sm:h-52 sm:w-80"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={foto.url}
                alt={foto.titulo}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-3">
                <span className="inline-block rounded-full bg-esmeralda/90 px-2 py-0.5 text-[13px] font-bold uppercase tracking-wider text-white">
                  {foto.localNome}
                </span>
                <p className="mt-1 truncate text-xs font-semibold text-white">
                  {foto.titulo}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>

      <style jsx>{`
        @keyframes va-marquee-left {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        @keyframes va-marquee-right {
          0% {
            transform: translateX(-50%);
          }
          100% {
            transform: translateX(0);
          }
        }
      `}</style>
    </section>
  );
}

