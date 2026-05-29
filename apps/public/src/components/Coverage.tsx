"use client";

import { images } from "@/lib/images";
import { useInView } from "./useInView";

const localCities = ["CDMX", "Estado de México", "Toluca", "Cuernavaca"];
const nationalCities = [
  "Guadalajara",
  "Monterrey",
  "Querétaro",
  "Puebla",
  "León",
  "Tijuana",
  "Cancún",
];

const mapPoints = [
  { name: "CDMX", top: "48%", left: "42%" },
  { name: "Guadalajara", top: "42%", left: "30%" },
  { name: "Monterrey", top: "25%", left: "42%" },
  { name: "Querétaro", top: "40%", left: "38%" },
  { name: "Puebla", top: "50%", left: "45%" },
  { name: "León", top: "38%", left: "34%" },
  { name: "Tijuana", top: "8%", left: "5%" },
  { name: "Cancún", top: "48%", left: "72%" },
];

export default function Coverage() {
  const { ref, inView } = useInView();

  return (
    <section id="cobertura" className="relative overflow-hidden py-20 sm:py-28">
      <div className="absolute inset-0 bg-aragon-blue" />
      <div
        className="absolute inset-0 bg-cover bg-center opacity-10"
        style={{ backgroundImage: `url(${images.routeHighway})` }}
      />

      <div ref={ref} className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-aragon-green">
            Dónde operamos
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold text-white sm:text-4xl">
            Cobertura
          </h2>
          <div className="mx-auto mt-4 h-1 w-16 rounded bg-aragon-green" />
        </div>

        <div
          className={`mt-16 grid gap-12 lg:grid-cols-2 items-center ${
            inView ? "animate-fade-in-up" : "opacity-0"
          }`}
        >
          {/* Stylized Mexico map */}
          <div className="relative mx-auto w-full max-w-md aspect-[4/3]">
            <svg
              viewBox="0 0 400 300"
              className="w-full h-full"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M20,60 L35,25 L60,15 L85,30 L100,20 L140,25 L170,40 L200,35 L230,50 L260,45 L280,55 L310,50 L340,65 L355,80 L370,75 L380,90 L370,110 L355,130 L340,140 L320,155 L300,145 L280,160 L260,155 L240,170 L220,165 L200,180 L190,200 L180,215 L170,230 L160,225 L150,240 L135,250 L120,245 L110,260 L95,265 L80,250 L90,230 L100,210 L90,195 L80,180 L70,170 L60,155 L50,140 L45,120 L35,100 L25,85 Z"
                fill="rgba(255,255,255,0.08)"
                stroke="rgba(255,255,255,0.25)"
                strokeWidth="1.5"
              />
              {/* Yucatan peninsula */}
              <path
                d="M260,155 L280,160 L300,145 L310,155 L320,160 L315,175 L305,185 L290,190 L275,185 L265,175 L255,165 Z"
                fill="rgba(255,255,255,0.08)"
                stroke="rgba(255,255,255,0.25)"
                strokeWidth="1.5"
              />
            </svg>

            {mapPoints.map((point) => (
              <div
                key={point.name}
                className="absolute group"
                style={{ top: point.top, left: point.left }}
              >
                <div className="relative">
                  <div className="h-3 w-3 rounded-full bg-aragon-green shadow-lg shadow-aragon-green/50" />
                  <div className="absolute inset-0 h-3 w-3 animate-ping rounded-full bg-aragon-green/60" />
                </div>
                <span className="absolute left-4 top-1/2 -translate-y-1/2 whitespace-nowrap text-xs font-medium text-white/80 opacity-0 transition-opacity group-hover:opacity-100">
                  {point.name}
                </span>
              </div>
            ))}
          </div>

          <div className="grid gap-8 sm:grid-cols-2">
            <div className="rounded-xl bg-white/10 backdrop-blur-sm p-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-aragon-green/20 px-3 py-1 text-xs font-semibold text-aragon-green">
                <span className="h-2 w-2 rounded-full bg-aragon-green" />
                LOCAL
              </div>
              <h3 className="mt-4 font-heading text-xl font-bold text-white">
                Zona Metropolitana
              </h3>
              <p className="mt-2 text-sm text-white/60">
                Entrega mismo día
              </p>
              <ul className="mt-4 space-y-2">
                {localCities.map((city) => (
                  <li
                    key={city}
                    className="flex items-center gap-2 text-sm text-white/80"
                  >
                    <svg className="h-4 w-4 text-aragon-green" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    {city}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-white/10 backdrop-blur-sm p-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-aragon-amber/20 px-3 py-1 text-xs font-semibold text-aragon-amber">
                <span className="h-2 w-2 rounded-full bg-aragon-amber" />
                FORÁNEO
              </div>
              <h3 className="mt-4 font-heading text-xl font-bold text-white">
                Nacional
              </h3>
              <p className="mt-2 text-sm text-white/60">
                Rutas programadas
              </p>
              <ul className="mt-4 space-y-2">
                {nationalCities.map((city) => (
                  <li
                    key={city}
                    className="flex items-center gap-2 text-sm text-white/80"
                  >
                    <svg className="h-4 w-4 text-aragon-amber" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    {city}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
