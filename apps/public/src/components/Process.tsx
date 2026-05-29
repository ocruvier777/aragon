"use client";

import { useInView } from "./useInView";

const steps = [
  {
    number: "01",
    title: "Solicite su cotización",
    description: "Contáctenos por WhatsApp o teléfono con los detalles de su envío.",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
      </svg>
    ),
  },
  {
    number: "02",
    title: "Confirmamos ruta y horario",
    description: "Definimos la mejor ruta, fecha y hora de recolección y entrega.",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
      </svg>
    ),
  },
  {
    number: "03",
    title: "Rastree su carga en vivo",
    description: "Siga su envío en tiempo real desde cualquier dispositivo.",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
      </svg>
    ),
  },
  {
    number: "04",
    title: "Reciba su mercancía",
    description: "Entrega puntual, segura y confirmada. Así de simple.",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
];

export default function Process() {
  const { ref, inView } = useInView();

  return (
    <section className="bg-white py-20 sm:py-28">
      <div ref={ref} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-aragon-green">
            Simple y rápido
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold text-aragon-blue sm:text-4xl">
            ¿Cómo Funciona?
          </h2>
          <div className="mx-auto mt-4 h-1 w-16 rounded bg-aragon-green" />
        </div>

        <div className="relative mt-16">
          {/* Connecting line (desktop) */}
          <div className="absolute left-0 right-0 top-16 hidden h-0.5 bg-aragon-silver-light lg:block" />

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <div
                key={step.number}
                className={`relative text-center ${
                  inView ? "animate-fade-in-up" : "opacity-0"
                }`}
                style={{ animationDelay: `${i * 200}ms` }}
              >
                <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-aragon-blue text-white shadow-lg ring-4 ring-white z-10">
                  {step.icon}
                </div>
                <div className="mt-6">
                  <span className="text-xs font-bold uppercase tracking-widest text-aragon-green">
                    Paso {step.number}
                  </span>
                  <h3 className="mt-2 font-heading text-lg font-semibold text-aragon-blue">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-aragon-silver">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
