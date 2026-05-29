import Link from "next/link";
import Header from "@/components/brand/Header";
import Footer from "@/components/brand/Footer";
import { Card } from "@aragon/ui";

const secciones = [
  {
    href: "/cotizador",
    titulo: "Cotizador",
    descripcion:
      "Genera cotizaciones de flete, administra clientes y tu tarifario.",
  },
  {
    href: "/admin",
    titulo: "Envíos",
    descripcion:
      "Registra y da seguimiento a los envíos con rastreo GPS en vivo.",
  },
];

export default function PanelHome() {
  return (
    <div className="min-h-screen flex flex-col bg-aragon-silver-light/20">
      <Header />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-12">
        <h1 className="font-heading font-extrabold uppercase tracking-wide text-2xl text-aragon-blue mb-2">
          Panel Aragón
        </h1>
        <p className="text-aragon-silver mb-8">
          Selecciona un módulo para comenzar.
        </p>
        <div className="grid gap-6 sm:grid-cols-2">
          {secciones.map((s) => (
            <Link key={s.href} href={s.href}>
              <Card className="h-full transition-shadow hover:shadow-lg">
                <h2 className="font-heading font-bold text-lg text-aragon-blue mb-2">
                  {s.titulo}
                </h2>
                <p className="text-sm text-aragon-silver">{s.descripcion}</p>
              </Card>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
