"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { supabase } from "@aragon/lib/supabase/client";
import { useAuth } from "@/components/auth/AuthProvider";
import { Envio } from "@aragon/lib/types";
import { estatusLabel } from "@aragon/lib/utils";
import { Card, Skeleton, EmptyState } from "@aragon/ui";
import TopBar from "@/components/TopBar";

const ACTIVOS = [
  "pendiente",
  "en_camino_a_recoleccion",
  "carga_recogida",
  "en_transito",
];

export default function OperadorHome() {
  const { user } = useAuth();
  const [envios, setEnvios] = useState<Envio[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEnvios = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("envios")
      .select("*")
      .eq("operador_id", user.id)
      .in("estatus", ACTIVOS)
      .order("created_at", { ascending: false });
    setEnvios((data as Envio[]) ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchEnvios();
  }, [fetchEnvios]);

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar />
      <main className="flex-1 w-full max-w-md mx-auto px-4 py-5 space-y-4">
        <h1 className="text-lg text-aragon-blue">Mis viajes</h1>

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        ) : envios.length === 0 ? (
          <EmptyState
            title="Sin viajes activos"
            message="Cuando te asignen un envío aparecerá aquí."
          />
        ) : (
          envios.map((envio) => (
            <Link key={envio.id} href={`/envio/${envio.id}`}>
              <Card className="transition-shadow hover:shadow-md active:scale-[0.99]">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-aragon-blue">
                    {envio.numero_guia}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-aragon-info/10 text-aragon-info border border-aragon-info/30">
                    {estatusLabel(envio.estatus)}
                  </span>
                </div>
                <p className="text-sm text-aragon-asphalt">
                  {envio.origen} → {envio.destino}
                </p>
                {envio.cliente_nombre && (
                  <p className="text-xs text-aragon-silver mt-1">
                    {envio.cliente_nombre}
                  </p>
                )}
              </Card>
            </Link>
          ))
        )}
      </main>
    </div>
  );
}
