"use client";

import { useParams } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Header from "@/components/brand/Header";
import Footer from "@/components/brand/Footer";
import { Card } from "@aragon/ui";
import Badge from "@/components/ui/Badge";
import { Skeleton } from "@aragon/ui";
import StatusStepper from "@/components/tracking/StatusStepper";
import DataRow from "@/components/tracking/DataRow";
import TrackingMap from "@/components/tracking/TrackingMap";
import VehicleInfo from "@/components/tracking/VehicleInfo";
import WhatsAppButton from "@/components/tracking/WhatsAppButton";
import {
  TrackingResponse,
  Posicion,
  PosicionDB,
  ESTATUS_EN_MOVIMIENTO,
} from "@aragon/lib/types";
import { formatFecha, estatusToStep } from "@aragon/lib/utils";
import { supabase } from "@aragon/lib/supabase/client";

function mapPos(row: PosicionDB, destino: string): Posicion {
  const vel = row.velocidad ?? 0;
  return {
    lat: row.lat,
    lng: row.lng,
    velocidad: `${Math.round(vel)}km/h`,
    direccion: destino,
    bateria: row.bateria != null ? `${row.bateria}%` : "—",
    ultima_actualizacion: row.created_at,
    estatus_unidad: vel > 1 ? "EN MOVIMIENTO" : "DETENIDO",
  };
}

export default function RastreoPage() {
  const params = useParams();
  const guia = params.guia as string;

  const [data, setData] = useState<TrackingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [posicion, setPosicion] = useState<Posicion | null>(null);
  const [lastUpdate, setLastUpdate] = useState<string>("");

  const fetchTracking = useCallback(async () => {
    try {
      const res = await fetch(`/api/tracking/${guia}`);
      if (res.status === 404) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      const json: TrackingResponse = await res.json();
      setData(json);
      if (json.posicion) {
        setPosicion(json.posicion);
        setLastUpdate(
          json.posicion.ultima_actualizacion
            ? new Date(json.posicion.ultima_actualizacion).toLocaleTimeString(
                "es-MX"
              )
            : new Date().toLocaleTimeString("es-MX")
        );
      }
      setLoading(false);
    } catch {
      setLoading(false);
    }
  }, [guia]);

  useEffect(() => {
    fetchTracking();
  }, [fetchTracking]);

  // Suscripción en vivo a las posiciones del envío (Realtime) + polling de respaldo.
  useEffect(() => {
    if (!data?.envio.id) return;
    if (!ESTATUS_EN_MOVIMIENTO.includes(data.envio.estatus)) return;

    const envioId = data.envio.id;
    const destino = data.envio.destino;

    const channel = supabase
      .channel(`posiciones-${envioId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "posiciones",
          filter: `envio_id=eq.${envioId}`,
        },
        (payload) => {
          const row = payload.new as PosicionDB;
          setPosicion(mapPos(row, destino));
          setLastUpdate(new Date(row.created_at).toLocaleTimeString("es-MX"));
        }
      )
      .subscribe();

    const interval = setInterval(fetchTracking, 30_000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, [data, fetchTracking]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-6 space-y-6">
          <Skeleton className="h-48" />
          <Skeleton className="h-16" />
          <Skeleton className="h-64" />
        </main>
        <Footer />
      </div>
    );
  }

  if (notFound || !data) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
          <svg
            className="w-16 h-16 text-aragon-silver mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h1 className="text-xl text-aragon-blue mb-2">Guía no encontrada</h1>
          <p className="text-aragon-silver text-sm mb-6">
            No encontramos un envío con la guía <strong>{guia}</strong>
          </p>
          <Link href="/" className="text-aragon-info text-sm hover:underline">
            Volver a buscar
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const { envio } = data;
  const step = estatusToStep(envio.estatus);
  const enMovimiento = ESTATUS_EN_MOVIMIENTO.includes(envio.estatus);
  const unidadEnMovimiento =
    posicion?.estatus_unidad === "EN MOVIMIENTO" ||
    (posicion?.velocidad && posicion.velocidad !== "0km/h");

  return (
    <div className="min-h-screen flex flex-col">
      <Header guia={envio.numero_guia} />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-6 space-y-6">
        <Card accent>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg text-aragon-blue">
              Envío {envio.numero_guia}
            </h2>
            <Badge status={envio.estatus} />
          </div>
          <DataRow label="Cliente" value={envio.cliente_nombre} />
          <DataRow label="Origen" value={envio.origen} />
          <DataRow label="Destino" value={envio.destino} />
          {envio.descripcion_carga && (
            <DataRow label="Carga" value={envio.descripcion_carga} />
          )}
          <DataRow label="Unidad" value={envio.unidad_nombre} />
          {envio.fecha_salida && (
            <DataRow
              label="Fecha de salida"
              value={formatFecha(envio.fecha_salida)}
            />
          )}
          {envio.fecha_entrega_estimada && (
            <DataRow
              label="Entrega estimada"
              value={formatFecha(envio.fecha_entrega_estimada)}
            />
          )}
          {envio.fecha_entrega_real && (
            <DataRow
              label="Entregado"
              value={formatFecha(envio.fecha_entrega_real)}
            />
          )}
        </Card>

        {envio.estatus !== "cancelado" && (
          <Card>
            <StatusStepper currentStep={step} />
          </Card>
        )}

        {enMovimiento && posicion && (
          <>
            <VehicleInfo
              posicion={{
                lat: posicion.lat,
                lon: posicion.lng,
                velocidad: parseInt(posicion.velocidad) || 0,
                direccion: posicion.direccion,
              }}
              motorOn={!!unidadEnMovimiento}
            />
            <TrackingMap
              lat={posicion.lat}
              lon={posicion.lng}
              velocidad={parseInt(posicion.velocidad) || 0}
              direccion={posicion.direccion}
              motorOn={!!unidadEnMovimiento}
            />
            <p className="text-xs text-aragon-silver text-center">
              Última actualización: {lastUpdate} — En vivo
            </p>
          </>
        )}

        {enMovimiento && !posicion && (
          <Card>
            <div className="text-center py-6">
              <svg
                className="w-12 h-12 text-aragon-info mx-auto mb-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                />
              </svg>
              <p className="font-medium">Unidad en ruta</p>
              <p className="text-sm text-aragon-silver mt-1">
                Esperando la señal GPS del operador. Se mostrará en cuanto
                comparta su ubicación.
              </p>
            </div>
          </Card>
        )}

        {envio.estatus === "pendiente" && (
          <Card>
            <div className="text-center py-6">
              <svg
                className="w-12 h-12 text-aragon-amber mx-auto mb-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p className="font-medium">
                El rastreo se activará cuando la unidad salga
              </p>
              {envio.fecha_entrega_estimada && (
                <p className="text-sm text-aragon-silver mt-1">
                  Salida estimada: {formatFecha(envio.fecha_entrega_estimada)}
                </p>
              )}
            </div>
          </Card>
        )}

        {envio.estatus === "entregado" && (
          <Card>
            <div className="text-center py-6">
              <svg
                className="w-12 h-12 text-aragon-green mx-auto mb-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p className="font-medium text-aragon-green">
                Entregado exitosamente
              </p>
              {envio.fecha_entrega_real && (
                <p className="text-sm text-aragon-silver mt-1">
                  Entregado el {formatFecha(envio.fecha_entrega_real)}
                </p>
              )}
            </div>
          </Card>
        )}

        {envio.estatus === "cancelado" && (
          <Card>
            <div className="text-center py-6">
              <svg
                className="w-12 h-12 text-aragon-red mx-auto mb-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p className="font-medium text-aragon-red">Envío cancelado</p>
              <p className="text-sm text-aragon-silver mt-1">
                Contacte a Transportes Aragón para más información.
              </p>
            </div>
          </Card>
        )}
      </main>

      <Footer />
      <WhatsAppButton guia={envio.numero_guia} />
    </div>
  );
}
