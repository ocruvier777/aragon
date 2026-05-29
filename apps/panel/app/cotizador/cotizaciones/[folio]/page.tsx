"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import Header from "@/components/brand/Header";
import Footer from "@/components/brand/Footer";
import { Card } from "@aragon/ui";
import { Button } from "@aragon/ui";
import Badge from "@/components/ui/BadgeCotizacion";
import { supabase } from "@aragon/lib/supabase/client";
import { Cotizacion, EstatusCotizacion } from "@aragon/lib/types";
import { formatMoneda, formatFechaLarga } from "@aragon/lib/utils";

const CotizacionPDFDownload = dynamic(
  () => import("@/components/cotizacion/CotizacionPDFDownload"),
  { ssr: false }
);

export default function CotizacionDetallePage() {
  const params = useParams();
  const folio = params.folio as string;

  const [cotizacion, setCotizacion] = useState<Cotizacion | null>(null);
  const [loading, setLoading] = useState(true);

  const loadCotizacion = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("cotizaciones")
        .select(`
          *,
          servicios:cotizacion_servicios(*)
        `)
        .eq("folio", folio)
        .single();

      if (error) throw error;
      setCotizacion(data as Cotizacion);
    } catch (err) {
      console.error("Error cargando cotización:", err);
    } finally {
      setLoading(false);
    }
  }, [folio]);

  useEffect(() => {
    loadCotizacion();
  }, [folio, loadCotizacion]);

  async function cambiarEstatus(nuevoEstatus: EstatusCotizacion) {
    if (!cotizacion) return;
    const updates: Record<string, unknown> = { estatus: nuevoEstatus };
    if (nuevoEstatus === "enviada") updates.fecha_envio = new Date().toISOString();
    if (nuevoEstatus === "aceptada" || nuevoEstatus === "rechazada") updates.fecha_respuesta = new Date().toISOString();

    await supabase.from("cotizaciones").update(updates).eq("id", cotizacion.id);
    loadCotizacion();
  }

  function enviarWhatsApp() {
    if (!cotizacion) return;
    const serviciosTexto = cotizacion.servicios?.map((s) =>
      `  ${s.origen} → ${s.destino}: ${formatMoneda(Number(s.precio_flete) * 1.16)} (IVA incluido)`
    ).join("\n") || "";

    const mensaje = `Buen dia, ${cotizacion.cliente_nombre}.

Le envio la cotizacion ${cotizacion.folio} de Aragon Logistics para el servicio de flete solicitado.

Ruta(s):
${serviciosTexto}

Total: ${formatMoneda(Number(cotizacion.total))}

Esta cotizacion tiene vigencia de ${cotizacion.vigencia_dias} dias.

Quedo a sus ordenes.
Aragon Logistics`;

    const tel = cotizacion.cliente_telefono?.replace(/\D/g, "") || "";
    const url = tel
      ? `https://wa.me/52${tel}?text=${encodeURIComponent(mensaje)}`
      : `https://wa.me/?text=${encodeURIComponent(mensaje)}`;

    window.open(url, "_blank");
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
          <Card>
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-aragon-silver-light rounded w-1/3" />
              <div className="h-4 bg-aragon-silver-light rounded w-2/3" />
              <div className="h-32 bg-aragon-silver-light rounded" />
            </div>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  if (!cotizacion) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8 text-center">
          <h1 className="text-2xl text-aragon-blue mb-2">Cotizacion no encontrada</h1>
          <p className="text-aragon-silver mb-4">El folio {folio} no existe</p>
          <Link href="/cotizador"><Button>Volver al inicio</Button></Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl text-aragon-blue">{cotizacion.folio}</h1>
              <Badge status={cotizacion.estatus} />
            </div>
            <p className="text-aragon-silver text-sm mt-1">
              Creada el {formatFechaLarga(cotizacion.created_at)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <CotizacionPDFDownload cotizacion={cotizacion} />
            <Button
              variant="secondary"
              onClick={enviarWhatsApp}
              icon={
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
              }
            >
              WhatsApp
            </Button>
          </div>
        </div>

        {/* Info del cliente */}
        <Card className="mb-6">
          <h2 className="text-lg text-aragon-blue mb-3">Cliente</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-aragon-silver">Nombre</span>
              <p className="font-medium">{cotizacion.cliente_nombre}</p>
            </div>
            {cotizacion.cliente_empresa && (
              <div>
                <span className="text-aragon-silver">Empresa</span>
                <p className="font-medium">{cotizacion.cliente_empresa}</p>
              </div>
            )}
            {cotizacion.cliente_telefono && (
              <div>
                <span className="text-aragon-silver">Telefono</span>
                <p className="font-medium">{cotizacion.cliente_telefono}</p>
              </div>
            )}
            {cotizacion.cliente_email && (
              <div>
                <span className="text-aragon-silver">Email</span>
                <p className="font-medium">{cotizacion.cliente_email}</p>
              </div>
            )}
            {cotizacion.cliente_rfc && (
              <div>
                <span className="text-aragon-silver">RFC</span>
                <p className="font-medium">{cotizacion.cliente_rfc}</p>
              </div>
            )}
          </div>
        </Card>

        {/* Servicios */}
        <Card className="mb-6" padding="sm">
          <div className="p-4 pb-0">
            <h2 className="text-lg text-aragon-blue mb-3">Servicios</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-aragon-silver-light">
                  <th className="px-4 py-3 text-left font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">No.</th>
                  <th className="px-4 py-3 text-left font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">Ruta</th>
                  <th className="px-4 py-3 text-left font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">Unidad</th>
                  <th className="px-4 py-3 text-right font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">Flete</th>
                  <th className="px-4 py-3 text-right font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">IVA</th>
                  <th className="px-4 py-3 text-right font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">Total</th>
                </tr>
              </thead>
              <tbody>
                {cotizacion.servicios?.sort((a, b) => a.orden - b.orden).map((s, i) => {
                  const flete = Number(s.precio_flete);
                  const srvIva = flete * 0.16;
                  const srvTotal = flete + srvIva;
                  return (
                    <tr key={s.id} className="border-b border-aragon-silver-light/50">
                      <td className="px-4 py-3">{i + 1}</td>
                      <td className="px-4 py-3 font-medium">{s.origen} → {s.destino}</td>
                      <td className="px-4 py-3 text-aragon-silver text-xs">{s.tipo_unidad}</td>
                      <td className="px-4 py-3 text-right">{formatMoneda(flete)}</td>
                      <td className="px-4 py-3 text-right text-aragon-silver">{formatMoneda(srvIva)}</td>
                      <td className="px-4 py-3 text-right font-medium">{formatMoneda(srvTotal)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="border-t border-aragon-silver-light p-4 space-y-1">
            <div className="flex justify-end gap-8 text-sm">
              <span className="text-aragon-silver">Subtotal</span>
              <span className="w-28 text-right">{formatMoneda(Number(cotizacion.subtotal))}</span>
            </div>
            <div className="flex justify-end gap-8 text-sm">
              <span className="text-aragon-silver">IVA (16%)</span>
              <span className="w-28 text-right">{formatMoneda(Number(cotizacion.iva))}</span>
            </div>
            <div className="flex justify-end gap-8 text-lg font-heading font-extrabold text-aragon-blue pt-2 border-t border-aragon-silver-light">
              <span>Total</span>
              <span className="w-28 text-right">{formatMoneda(Number(cotizacion.total))}</span>
            </div>
          </div>
        </Card>

        {/* Notas */}
        {(cotizacion.notas || cotizacion.notas_internas) && (
          <Card className="mb-6">
            {cotizacion.notas && (
              <div className="mb-4">
                <h3 className="text-sm font-heading font-bold uppercase text-aragon-silver mb-1">Notas para el cliente</h3>
                <p className="text-sm">{cotizacion.notas}</p>
              </div>
            )}
            {cotizacion.notas_internas && (
              <div>
                <h3 className="text-sm font-heading font-bold uppercase text-aragon-silver mb-1">Notas internas</h3>
                <p className="text-sm text-aragon-silver italic">{cotizacion.notas_internas}</p>
              </div>
            )}
          </Card>
        )}

        {/* Acciones de estatus */}
        <Card>
          <h2 className="text-lg text-aragon-blue mb-3">Cambiar Estatus</h2>
          <div className="flex flex-wrap gap-2">
            {cotizacion.estatus !== "enviada" && (
              <Button size="sm" onClick={() => cambiarEstatus("enviada")}>Marcar como Enviada</Button>
            )}
            {cotizacion.estatus !== "aceptada" && (
              <Button size="sm" variant="secondary" onClick={() => cambiarEstatus("aceptada")}>
                <span className="text-aragon-green">Aceptada</span>
              </Button>
            )}
            {cotizacion.estatus !== "rechazada" && (
              <Button size="sm" variant="secondary" onClick={() => cambiarEstatus("rechazada")}>
                <span className="text-aragon-red">Rechazada</span>
              </Button>
            )}
            {cotizacion.estatus !== "vencida" && (
              <Button size="sm" variant="ghost" onClick={() => cambiarEstatus("vencida")}>Vencida</Button>
            )}
          </div>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
