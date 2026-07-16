"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/brand/Header";
import Footer from "@/components/brand/Footer";
import { Card } from "@aragon/ui";
import { Button } from "@aragon/ui";
import { Skeleton } from "@aragon/ui";
import DashboardStats from "@/components/admin/DashboardStats";
import EnviosTable from "@/components/admin/EnviosTable";
import { Envio, EstatusEnvio } from "@aragon/lib/types";
import { estatusLabel } from "@aragon/lib/utils";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [envios, setEnvios] = useState<Envio[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }, []);

  const fetchEnvios = useCallback(async () => {
    try {
      const res = await fetch("/api/envios");
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      setEnvios(
        data.map((e: Record<string, unknown>) => ({
          ...e,
          unidad_nombre: e.unidad_nombre as string,
        }))
      );
    } catch {
      showToast("Error cargando envíos");
    } finally {
      setLoading(false);
    }
  }, [router, showToast]);

  useEffect(() => {
    fetchEnvios();
  }, [fetchEnvios]);

  function handleCopyLink(guia: string) {
    const url = `${window.location.origin}/rastreo/${guia}`;
    navigator.clipboard.writeText(url).then(() => {
      showToast(`Link copiado: ${url}`);
    });
  }

  async function handleChangeStatus(guia: string, status: EstatusEnvio) {
    const envio = envios.find((e) => e.numero_guia === guia);
    if (!envio?.id) return;

    try {
      const res = await fetch(`/api/envios/${envio.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estatus: status }),
      });

      if (res.ok) {
        await fetchEnvios();
        showToast(`Estatus de ${guia} cambiado a ${estatusLabel(status)}`);
      }
    } catch {
      showToast("Error actualizando estatus");
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-aragon-silver-light/10">
      <Header />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl text-aragon-blue">Dashboard</h1>
          <Link href="/admin/envios/nuevo">
            <Button
              icon={
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
              }
            >
              Nuevo Envío
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-20" />
            <Skeleton className="h-64" />
          </div>
        ) : (
          <>
            <DashboardStats envios={envios} />
            <Card padding="sm">
              <EnviosTable
                envios={envios}
                onCopyLink={handleCopyLink}
                onChangeStatus={handleChangeStatus}
              />
            </Card>
          </>
        )}
      </main>

      <Footer />

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-aragon-blue text-white px-5 py-3 rounded-lg shadow-lg text-sm">
          {toast}
        </div>
      )}
    </div>
  );
}
