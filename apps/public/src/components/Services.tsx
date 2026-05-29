"use client";

import Image from "next/image";
import { images } from "@/lib/images";
import { useInView } from "./useInView";

const services = [
  {
    title: "Carga General y Mercancía Seca",
    description:
      "Transporte seguro de productos secos, materiales de construcción, artículos de consumo y más. Caja seca con protección total contra clima y polvo.",
    icon: (
      <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
      </svg>
    ),
  },
  {
    title: "Herramienta Industrial",
    description:
      "Manejo especializado de herramienta, equipo y maquinaria ligera. Sujeción profesional y piso antiderrapante para máxima seguridad.",
    icon: (
      <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17l-5.384 5.384a2.025 2.025 0 01-2.865-2.862l5.384-5.384m2.865 2.862L21.75 3.75M11.42 15.17l2.882-2.882M4.5 21l7.5-7.5" />
      </svg>
    ),
  },
  {
    title: "Paquetería y Distribución",
    description:
      "Entregas programadas para e-commerce, distribuidores y mayoristas. Rutas optimizadas para entregas múltiples en ZMVM.",
    icon: (
      <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0H21M3.375 14.25h3.75L8.25 9.75H3.375m0 4.5V5.625m0 0A1.125 1.125 0 014.5 4.5h9.75a1.125 1.125 0 011.125 1.125v4.125m-13.5 0h13.5m0 0L21 14.25" />
      </svg>
    ),
  },
  {
    title: "Mudanzas Empresariales",
    description:
      "Reubicación de oficinas, mobiliario y equipo de cómputo. Embalaje profesional y manejo con cuidado de principio a fin.",
    icon: (
      <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" />
      </svg>
    ),
  },
];

export default function Services() {
  const { ref, inView } = useInView();

  return (
    <section id="servicios" className="py-20 sm:py-28 bg-white">
      <div ref={ref} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-aragon-green">
            Lo que hacemos
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold text-aragon-blue sm:text-4xl">
            Nuestros Servicios
          </h2>
          <div className="mx-auto mt-4 h-1 w-16 rounded bg-aragon-green" />
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-2 lg:gap-12 items-center">
          <div className="grid gap-6 sm:grid-cols-2">
            {services.map((service, i) => (
              <div
                key={service.title}
                className={`group rounded-xl border border-aragon-silver-light/50 bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-lg hover:border-aragon-green/30 hover:-translate-y-1 ${
                  inView ? "animate-fade-in-up" : "opacity-0"
                }`}
                style={{ animationDelay: `${i * 150}ms` }}
              >
                <div className="mb-4 inline-flex rounded-lg bg-aragon-blue/5 p-3 text-aragon-green transition-colors group-hover:bg-aragon-green group-hover:text-white">
                  {service.icon}
                </div>
                <h3 className="font-heading text-lg font-semibold text-aragon-blue">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-aragon-silver">
                  {service.description}
                </p>
              </div>
            ))}
          </div>

          <div className="relative hidden lg:block">
            <div className="overflow-hidden rounded-2xl shadow-2xl">
              <Image
                src={images.deliveryWarehouse}
                alt="Entrega en zona industrial"
                width={640}
                height={360}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-4 -left-4 h-24 w-24 rounded-xl bg-aragon-green/10" />
            <div className="absolute -top-4 -right-4 h-16 w-16 rounded-full bg-aragon-blue/10" />
          </div>
        </div>
      </div>
    </section>
  );
}
