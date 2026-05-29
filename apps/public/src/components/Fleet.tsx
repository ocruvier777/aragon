"use client";

import Image from "next/image";
import { images } from "@/lib/images";
import { useState, useCallback, useEffect } from "react";
import { useInView } from "./useInView";

const fleetImages = [
  { src: images.fleetParked, alt: "Flota estacionada" },
  { src: images.heroHighway, alt: "Unidad en autopista" },
  { src: images.cargoInterior, alt: "Interior de caja seca" },
];

const specs = [
  { label: "Modelo", value: "Nissan NP300 Caja Seca con Copete" },
  { label: "Dimensiones", value: "2.60L × 1.85A × 1.90H m" },
  { label: "Copete", value: "0.90 m adicionales de altura" },
  { label: "Capacidad", value: "1.5 toneladas" },
  { label: "Piso", value: "Antiderrapante de aluminio" },
  { label: "Iluminación", value: "LED interior" },
  { label: "Puertas", value: "Doble puerta trasera reforzada" },
];

export default function Fleet() {
  const { ref, inView } = useInView();
  const [current, setCurrent] = useState(0);

  const next = useCallback(
    () => setCurrent((c) => (c + 1) % fleetImages.length),
    []
  );
  const prev = useCallback(
    () => setCurrent((c) => (c - 1 + fleetImages.length) % fleetImages.length),
    []
  );

  useEffect(() => {
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [next]);

  return (
    <section id="flota" className="bg-gray-50 py-20 sm:py-28">
      <div ref={ref} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-aragon-green">
            Equipamiento profesional
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold text-aragon-blue sm:text-4xl">
            Nuestra Flota
          </h2>
          <div className="mx-auto mt-4 h-1 w-16 rounded bg-aragon-green" />
        </div>

        <div
          className={`mt-16 grid gap-12 lg:grid-cols-2 items-center ${
            inView ? "animate-fade-in-up" : "opacity-0"
          }`}
        >
          <div className="relative">
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-aragon-asphalt shadow-2xl">
              {fleetImages.map((img, i) => (
                <Image
                  key={img.src}
                  src={img.src}
                  alt={img.alt}
                  fill
                  className={`object-cover transition-opacity duration-700 ${
                    i === current ? "opacity-100" : "opacity-0"
                  }`}
                />
              ))}

              <button
                onClick={prev}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/60"
                aria-label="Anterior"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                </svg>
              </button>
              <button
                onClick={next}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/60"
                aria-label="Siguiente"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </button>
            </div>

            <div className="mt-4 flex justify-center gap-2">
              {fleetImages.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`h-2.5 rounded-full transition-all ${
                    i === current
                      ? "w-8 bg-aragon-green"
                      : "w-2.5 bg-aragon-silver-light hover:bg-aragon-silver"
                  }`}
                  aria-label={`Imagen ${i + 1}`}
                />
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-heading text-2xl font-bold text-aragon-blue">
              Nissan NP300 — Caja Seca con Copete
            </h3>
            <p className="mt-4 text-aragon-silver leading-relaxed">
              Unidades equipadas para proteger su mercancía en cada kilómetro.
              Caja seca cerrada con copete de aluminio que maximiza el volumen de
              carga sin comprometer la seguridad.
            </p>

            <div className="mt-8 space-y-4">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-start gap-3 border-b border-aragon-silver-light/50 pb-3 last:border-0"
                >
                  <svg
                    className="mt-0.5 h-5 w-5 flex-shrink-0 text-aragon-green"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4.5 12.75l6 6 9-13.5"
                    />
                  </svg>
                  <div>
                    <span className="text-sm font-semibold text-aragon-asphalt">
                      {spec.label}:
                    </span>{" "}
                    <span className="text-sm text-aragon-silver">
                      {spec.value}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <a
              href="#contacto"
              className="mt-8 inline-flex items-center gap-2 rounded-lg bg-aragon-blue px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-aragon-blue/90 hover:shadow-lg"
            >
              Ver todas las unidades
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
