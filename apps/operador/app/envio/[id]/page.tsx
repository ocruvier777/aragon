"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { supabase } from "@aragon/lib/supabase/client";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  Envio,
  EstatusEnvio,
  ESTATUS_EN_MOVIMIENTO,
  BitacoraKm,
  TipoBitacora,
} from "@aragon/lib/types";
import { estatusLabel } from "@aragon/lib/utils";
import { Card, Button, Input, Modal, Skeleton } from "@aragon/ui";
import TopBar from "@/components/TopBar";
import { getPosicionActual } from "@/components/geo";

// Transición de estatus: cada estado tiene un único "siguiente paso".
const SIGUIENTE: Record<string, { estatus: EstatusEnvio; label: string }> = {
  pendiente: { estatus: "en_camino_a_recoleccion", label: "Voy por la carga" },
  en_camino_a_recoleccion: {
    estatus: "carga_recogida",
    label: "Carga recogida",
  },
  carga_recogida: { estatus: "en_transito", label: "Salir a destino" },
  en_transito: { estatus: "entregado", label: "Marcar como entregado" },
};

// En estos estados el destino de navegación es el punto de recolección (origen).
const HACIA_RECOLECCION = ["pendiente", "en_camino_a_recoleccion"];

// El estatus que dispara pedir kilometraje inicial.
const ESTATUS_INICIO_VIAJE: EstatusEnvio = "en_camino_a_recoleccion";
const ESTATUS_FIN_VIAJE: EstatusEnvio = "entregado";

type ModoKm = {
  tipo: TipoBitacora;
  nextEstatus: EstatusEnvio | null; // si viene de avanzar estatus, se ejecuta después
};

export default function EnvioDetallePage() {
  const params = useParams();
  const router = useRouter();
  const envioId = params.id as string;
  const { user } = useAuth();

  const [envio, setEnvio] = useState<Envio | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [bitacora, setBitacora] = useState<BitacoraKm[]>([]);
  const [modo, setModo] = useState<ModoKm | null>(null);
  const [kmInput, setKmInput] = useState("");
  const [notaInput, setNotaInput] = useState("");
  const [toast, setToast] = useState("");

  const fetchEnvio = useCallback(async () => {
    const { data } = await supabase
      .from("envios")
      .select("*")
      .eq("id", envioId)
      .maybeSingle();
    setEnvio((data as Envio) ?? null);
    setLoading(false);
  }, [envioId]);

  const fetchBitacora = useCallback(async () => {
    const { data } = await supabase
      .from("bitacora_km")
      .select("*")
      .eq("envio_id", envioId)
      .order("created_at", { ascending: true });
    setBitacora((data as BitacoraKm[]) ?? []);
  }, [envioId]);

  useEffect(() => {
    fetchEnvio();
    fetchBitacora();
  }, [fetchEnvio, fetchBitacora]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const kmInicial = bitacora.find((b) => b.tipo === "inicial");
  const kmFinal = bitacora.find((b) => b.tipo === "final");

  function abrirModoKm(modo: ModoKm) {
    setModo(modo);
    setKmInput("");
    setNotaInput("");
  }

  async function cambiarEstatus(next: EstatusEnvio) {
    if (!envio || !user) return;
    const coords = await getPosicionActual();
    const { error } = await supabase.from("eventos_envio").insert({
      envio_id: envio.id,
      operador_id: user.id,
      estatus: next,
      lat: coords?.latitude ?? null,
      lng: coords?.longitude ?? null,
    });
    if (error) {
      setToast(`Error: ${error.message}`);
      return false;
    }
    return true;
  }

  async function handleAvanzarClick() {
    if (!envio) return;
    const next = SIGUIENTE[envio.estatus];
    if (!next) return;

    // Al arrancar el viaje, pedir km inicial (si no existe).
    if (next.estatus === ESTATUS_INICIO_VIAJE && !kmInicial) {
      abrirModoKm({ tipo: "inicial", nextEstatus: next.estatus });
      return;
    }

    // Al entregar, pedir km final obligatorio.
    if (next.estatus === ESTATUS_FIN_VIAJE) {
      abrirModoKm({ tipo: "final", nextEstatus: next.estatus });
      return;
    }

    // Transiciones intermedias: solo cambia estatus.
    setSaving(true);
    const ok = await cambiarEstatus(next.estatus);
    setSaving(false);
    if (ok) {
      setToast(`Estatus actualizado: ${estatusLabel(next.estatus)}`);
      fetchEnvio();
    }
  }

  async function handleGuardarKm() {
    if (!envio || !user || !modo) return;
    const km = parseInt(kmInput, 10);
    if (!Number.isFinite(km) || km < 0) {
      setToast("Ingresa un kilometraje válido");
      return;
    }

    setSaving(true);
    const coords = await getPosicionActual();
    const { error: kmErr } = await supabase.from("bitacora_km").insert({
      envio_id: envio.id,
      operador_id: user.id,
      tipo: modo.tipo,
      kilometraje: km,
      lat: coords?.latitude ?? null,
      lng: coords?.longitude ?? null,
      nota: notaInput || null,
    });

    if (kmErr) {
      setSaving(false);
      setToast(`Error: ${kmErr.message}`);
      return;
    }

    // Si veníamos de avanzar estatus, aplicarlo ahora.
    if (modo.nextEstatus) {
      const ok = await cambiarEstatus(modo.nextEstatus);
      setSaving(false);
      if (!ok) return;

      if (modo.nextEstatus === ESTATUS_FIN_VIAJE) {
        setToast("Entrega registrada. ¡Buen trabajo!");
        setTimeout(() => router.replace("/"), 1200);
        return;
      }
      setToast(`Estatus actualizado: ${estatusLabel(modo.nextEstatus)}`);
      fetchEnvio();
    } else {
      setSaving(false);
      setToast("Kilometraje registrado");
    }

    setModo(null);
    fetchBitacora();
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <TopBar />
        <main className="flex-1 w-full max-w-md mx-auto px-4 py-5 space-y-4">
          <Skeleton className="h-40" />
          <Skeleton className="h-14" />
        </main>
      </div>
    );
  }

  if (!envio || (user && envio.operador_id && envio.operador_id !== user.id)) {
    return (
      <div className="min-h-screen flex flex-col">
        <TopBar />
        <main className="flex-1 w-full max-w-md mx-auto px-4 py-12 text-center">
          <p className="text-aragon-silver text-sm mb-4">
            Este viaje no está disponible o no está asignado a ti.
          </p>
          <Link href="/" className="text-aragon-info text-sm hover:underline">
            Volver a mis viajes
          </Link>
        </main>
      </div>
    );
  }

  const next = SIGUIENTE[envio.estatus];
  const navDestino = HACIA_RECOLECCION.includes(envio.estatus)
    ? envio.origen
    : envio.destino;
  const navLabel = HACIA_RECOLECCION.includes(envio.estatus)
    ? "Navegar a recolección"
    : "Navegar a destino";
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    navDestino
  )}`;
  const puedeRegistrarKm =
    ESTATUS_EN_MOVIMIENTO.includes(envio.estatus) && !kmFinal;

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar />
      <main className="flex-1 w-full max-w-md mx-auto px-4 py-5 space-y-4">
        <Link href="/" className="text-aragon-info text-sm hover:underline">
          ← Mis viajes
        </Link>

        <Card accent className="space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg text-aragon-blue">{envio.numero_guia}</h1>
            <span className="text-xs px-2 py-0.5 rounded-full bg-aragon-info/10 text-aragon-info border border-aragon-info/30">
              {estatusLabel(envio.estatus)}
            </span>
          </div>
          <div className="space-y-1 text-sm">
            <p>
              <span className="text-aragon-silver">Recolección:</span>{" "}
              {envio.origen}
            </p>
            <p>
              <span className="text-aragon-silver">Destino:</span>{" "}
              {envio.destino}
            </p>
            {envio.descripcion_carga && (
              <p>
                <span className="text-aragon-silver">Carga:</span>{" "}
                {envio.descripcion_carga}
              </p>
            )}
            {envio.cliente_nombre && (
              <p>
                <span className="text-aragon-silver">Cliente:</span>{" "}
                {envio.cliente_nombre}
              </p>
            )}
          </div>
        </Card>

        {/* Navegación */}
        <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
          <Button
            className="w-full"
            size="lg"
            variant="secondary"
            icon={
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                />
              </svg>
            }
          >
            {navLabel}
          </Button>
        </a>

        {/* Bitácora de kilometraje */}
        <Card className="space-y-2">
          <p className="font-semibold text-sm">Bitácora de kilometraje</p>
          {bitacora.length === 0 ? (
            <p className="text-xs text-aragon-silver">Sin registros aún.</p>
          ) : (
            <ul className="text-xs space-y-1">
              {bitacora.map((b) => (
                <li key={b.id} className="flex justify-between">
                  <span className="capitalize text-aragon-silver">
                    {b.tipo}
                  </span>
                  <span className="font-semibold">
                    {b.kilometraje.toLocaleString("es-MX")} km
                  </span>
                </li>
              ))}
            </ul>
          )}
          {puedeRegistrarKm && (
            <Button
              variant="ghost"
              size="sm"
              className="w-full"
              onClick={() =>
                abrirModoKm({ tipo: "intermedio", nextEstatus: null })
              }
            >
              Registrar kilometraje intermedio
            </Button>
          )}
        </Card>

        {/* Avanzar estatus */}
        {next ? (
          <Button
            className="w-full"
            size="lg"
            loading={saving}
            onClick={handleAvanzarClick}
          >
            {next.label}
          </Button>
        ) : (
          <p className="text-center text-sm text-aragon-silver">
            Viaje finalizado.
          </p>
        )}
      </main>

      <Modal
        open={modo !== null}
        onClose={() => setModo(null)}
        title={
          modo?.tipo === "inicial"
            ? "Kilometraje inicial"
            : modo?.tipo === "final"
            ? "Kilometraje final"
            : "Kilometraje intermedio"
        }
      >
        <div className="space-y-4">
          <Input
            label="Kilómetros del odómetro"
            type="number"
            inputMode="numeric"
            min="0"
            placeholder="Ej. 152340"
            value={kmInput}
            onChange={(e) => setKmInput(e.target.value)}
            required
          />
          <Input
            label="Nota (opcional)"
            placeholder="Ej. carga combustible, retén, etc."
            value={notaInput}
            onChange={(e) => setNotaInput(e.target.value)}
          />
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setModo(null)}>
              Cancelar
            </Button>
            <Button loading={saving} onClick={handleGuardarKm}>
              Guardar
            </Button>
          </div>
        </div>
      </Modal>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-aragon-blue text-white px-5 py-3 rounded-lg shadow-lg text-sm">
          {toast}
        </div>
      )}
    </div>
  );
}
