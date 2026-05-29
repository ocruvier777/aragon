"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/brand/Header";
import Footer from "@/components/brand/Footer";
import { Card } from "@aragon/ui";
import { Button } from "@aragon/ui";
import Badge from "@/components/ui/BadgeCotizacion";
import { EmptyState } from "@aragon/ui";
import { supabase } from "@aragon/lib/supabase/client";
import { Cotizacion } from "@aragon/lib/types";
import { formatMoneda, formatFechaCorta } from "@aragon/lib/utils";

export default function DashboardPage() {
  const [cotizaciones, setCotizaciones] = useState<Cotizacion[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroEstatus, setFiltroEstatus] = useState<string>("todos");

  useEffect(() => {
    loadCotizaciones();
  }, []);

  async function loadCotizaciones() {
    setLoading(true);
    const { data, error } = await supabase
      .from("cotizaciones")
      .select("*, cotizacion_servicios(*)")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setCotizaciones(data as Cotizacion[]);
    }
    setLoading(false);
  }

  const filtered = filtroEstatus === "todos"
    ? cotizaciones
    : cotizaciones.filter((c) => c.estatus === filtroEstatus);

  const stats = {
    total: cotizaciones.length,
    esteMes: cotizaciones.filter((c) => {
      const d = new Date(c.created_at);
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length,
    totalCotizado: cotizaciones.reduce((sum, c) => sum + Number(c.total), 0),
    aceptadas: cotizaciones.filter((c) => c.estatus === "aceptada").length,
  };

  const tasaAceptacion = stats.total > 0
    ? Math.round((stats.aceptadas / stats.total) * 100)
    : 0;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl text-aragon-blue">Cotizaciones</h1>
            <p className="text-aragon-silver text-sm mt-1">
              Genera y administra cotizaciones de flete
            </p>
          </div>
          <Link href="/cotizador/cotizaciones/nueva">
            <Button size="lg" icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            }>
              Nueva Cotizacion
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card accent>
            <p className="text-xs font-heading uppercase tracking-wide text-aragon-silver">Este mes</p>
            <p className="text-2xl font-heading font-extrabold text-aragon-blue mt-1">{stats.esteMes}</p>
          </Card>
          <Card accent>
            <p className="text-xs font-heading uppercase tracking-wide text-aragon-silver">Total cotizado</p>
            <p className="text-2xl font-heading font-extrabold text-aragon-blue mt-1">{formatMoneda(stats.totalCotizado)}</p>
          </Card>
          <Card accent>
            <p className="text-xs font-heading uppercase tracking-wide text-aragon-silver">Aceptadas</p>
            <p className="text-2xl font-heading font-extrabold text-aragon-green mt-1">{stats.aceptadas}</p>
          </Card>
          <Card accent>
            <p className="text-xs font-heading uppercase tracking-wide text-aragon-silver">Tasa aceptacion</p>
            <p className="text-2xl font-heading font-extrabold text-aragon-blue mt-1">{tasaAceptacion}%</p>
          </Card>
        </div>

        <Card padding="sm" className="mb-4">
          <div className="flex items-center gap-2 p-2">
            <span className="text-sm text-aragon-silver font-medium">Filtrar:</span>
            {["todos", "borrador", "enviada", "aceptada", "rechazada", "vencida"].map((est) => (
              <button
                key={est}
                onClick={() => setFiltroEstatus(est)}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors
                  ${filtroEstatus === est
                    ? "bg-aragon-blue text-white"
                    : "text-aragon-silver hover:bg-aragon-silver-light/50"
                  }`}
              >
                {est === "todos" ? "Todos" : est.charAt(0).toUpperCase() + est.slice(1)}
              </button>
            ))}
          </div>
        </Card>

        {loading ? (
          <Card>
            <div className="animate-pulse space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-aragon-silver-light rounded" />
              ))}
            </div>
          </Card>
        ) : filtered.length === 0 ? (
          <Card>
            <EmptyState
              title="Sin cotizaciones"
              message={filtroEstatus === "todos"
                ? "Crea tu primera cotizacion para empezar"
                : `No hay cotizaciones con estatus "${filtroEstatus}"`
              }
              action={
                <Link href="/cotizador/cotizaciones/nueva">
                  <Button>Nueva Cotizacion</Button>
                </Link>
              }
            />
          </Card>
        ) : (
          <Card padding="sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-aragon-silver-light">
                    <th className="px-4 py-3 text-left font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">Folio</th>
                    <th className="px-4 py-3 text-left font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">Cliente</th>
                    <th className="px-4 py-3 text-left font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">Total</th>
                    <th className="px-4 py-3 text-left font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">Estatus</th>
                    <th className="px-4 py-3 text-left font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">Fecha</th>
                    <th className="px-4 py-3 text-right font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((cot) => (
                    <tr key={cot.id} className="border-b border-aragon-silver-light/50 hover:bg-aragon-silver-light/20 transition-colors">
                      <td className="px-4 py-3 font-medium text-aragon-blue">{cot.folio}</td>
                      <td className="px-4 py-3">
                        <div>{cot.cliente_nombre}</div>
                        {cot.cliente_empresa && (
                          <div className="text-xs text-aragon-silver">{cot.cliente_empresa}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 font-medium">{formatMoneda(Number(cot.total))}</td>
                      <td className="px-4 py-3">
                        <Badge status={cot.estatus} />
                      </td>
                      <td className="px-4 py-3 text-aragon-silver">{formatFechaCorta(cot.created_at)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/cotizaciones/${cot.folio}`}>
                            <Button variant="ghost" size="sm">Ver</Button>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </main>
      <Footer />
    </div>
  );
}
