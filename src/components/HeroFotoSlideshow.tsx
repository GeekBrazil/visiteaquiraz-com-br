"use client";

import { useEffect, useState } from "react";
import type { FotoGaleria } from "@/lib/storage";
import Photo360Viewer from "@/components/Photo360Viewer";

export default function HeroFotoSlideshow({ fotos }: { fotos: FotoGaleria[] }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!fotos || fotos.length <= 1) return;
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % fotos.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [fotos]);

  if (!fotos || fotos.length === 0) return null;
  const atual = fotos[idx % fotos.length];

  return (
    <>
      {/* Slideshow cobrindo 100% do fundo da primeira dobra */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {fotos.map((foto, i) => {
          const ativo = i === idx % fotos.length;
          const eh360 = Boolean(foto.is360 || /360/i.test(foto.url));
          if (ativo && eh360) {
            return (
              <div key={foto.id} className="pointer-events-auto absolute inset-0 h-full w-full">
                <Photo360Viewer src={foto.url} alt={foto.titulo || foto.localNome} />
              </div>
            );
          }
          return (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={foto.id}
              src={foto.url}
              alt=""
              fetchPriority={i === 0 ? "high" : "auto"}
              className={`absolute inset-0 h-full w-full object-cover transition-all duration-1000 ease-out ${
                ativo ? "scale-105 opacity-100" : "scale-100 opacity-0"
              }`}
            />
          );
        })}
        {/* Scrim editorial para contraste nítido dos textos e cards flutuantes */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#06181c]/88 via-[#06181c]/62 to-[#06181c]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06181c]/75 via-transparent to-[#06181c]/30" />
      </div>

      {/* Cápsula flutuante discreta com o nome da foto ativa e controles */}
      <div className="absolute bottom-5 right-6 z-20 hidden items-center gap-3 rounded-full border border-white/25 bg-black/45 px-3.5 py-1.5 text-xs text-white backdrop-blur-md sm:flex lg:right-8">
        <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
        <span className="max-w-[220px] truncate font-medium">
          {atual.localNome}
        </span>
        {fotos.length > 1 && (
          <div className="flex items-center gap-1.5 pl-1 border-l border-white/20">
            {fotos.slice(0, 6).map((f, i) => (
              <button
                key={f.id}
                type="button"
                aria-label={`Mostrar slide ${i + 1}: ${f.localNome}`}
                onClick={() => setIdx(i)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  i === idx % fotos.length ? "w-5 bg-white" : "w-1.5 bg-white/45 hover:bg-white/75"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
