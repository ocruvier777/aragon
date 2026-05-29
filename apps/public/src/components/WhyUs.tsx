"use client";

import Image from "next/image";
import { images } from "@/lib/images";
import { useInView } from "./useInView";

const reasons = [
  {
    title: "Rastreo GPS en Tiempo Real",
    description:
      "Sepa exactamente dónde está su carga en todo momento. Nuestro sistema de rastreo le permite seguir su envío en vivo desde cualquier dispositivo.",
    image: images.gpsTracking,
    imageAlt: "Rastreo GPS en smartphone",
    imagePosition: "left" as const,
  },
  {
    title: "Puntualidad Garantizada",
    description:
      "Cumplimos con los tiempos de entrega comprometidos. Su carga llega cuando usted la necesita.",
    image: images.routeHighway,
    imageAlt: "Autopista mexicana",
    imagePosition: "right" as const,
  },
  {
    title: "Trato Directo",
    description:
      "Sin intermediarios. Usted habla directo con nosotros durante todo el servicio. Un solo contacto, cero complicaciones.",
    image: images.handshakeDelivery,
    imageAlt: "Entrega exitosa",
    imagePosition: "left" as const,
  },
];

function ReasonBlock({
  title,
  description,
  image,
  imageAlt,
  imagePosition,
  index,
}: (typeof reasons)[0] & { index: number }) {
  const { ref, inView } = useInView(0.15);

  const imageBlock = (
    <div
      className={`relative overflow-hidden rounded-2xl shadow-xl ${
        inView
          ? imagePosition === "left"
            ? "animate-slide-in-left"
            : "animate-slide-in-right"
          : "opacity-0"
      }`}
    >
      <Image
        src={image}
        alt={imageAlt}
        width={560}
        height={420}
        className="h-full w-full object-cover"
      />
    </div>
  );

  const textBlock = (
    <div
      className={`flex flex-col justify-center ${
        inView
          ? imagePosition === "left"
            ? "animate-slide-in-right"
            : "animate-slide-in-left"
          : "opacity-0"
      }`}
    >
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-aragon-green/10 text-aragon-green">
        <span className="font-heading text-xl font-bold">{index + 1}</span>
      </div>
      <h3 className="mt-4 font-heading text-2xl font-bold text-aragon-blue sm:text-3xl">
        {title}
      </h3>
      <p className="mt-4 text-lg leading-relaxed text-aragon-silver">
        {description}
      </p>
    </div>
  );

  return (
    <div ref={ref} className="grid gap-8 lg:grid-cols-2 lg:gap-16 items-center">
      {imagePosition === "left" ? (
        <>
          <div className="order-2 lg:order-1">{imageBlock}</div>
          <div className="order-1 lg:order-2">{textBlock}</div>
        </>
      ) : (
        <>
          <div className="order-1">{textBlock}</div>
          <div className="order-2">{imageBlock}</div>
        </>
      )}
    </div>
  );
}

export default function WhyUs() {
  return (
    <section className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-aragon-green">
            Nuestra diferencia
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold text-aragon-blue sm:text-4xl">
            ¿Por Qué Aragón Logistics?
          </h2>
          <div className="mx-auto mt-4 h-1 w-16 rounded bg-aragon-green" />
        </div>

        <div className="mt-16 space-y-20 lg:space-y-28">
          {reasons.map((reason, i) => (
            <ReasonBlock key={reason.title} {...reason} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
