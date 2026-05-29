"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/brand/Header";
import Footer from "@/components/brand/Footer";
import { Button } from "@aragon/ui";
import EnvioForm from "@/components/admin/EnvioForm";

export default function NuevoEnvioPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  async function handleSubmit(data: Record<string, string>) {
    setLoading(true);

    try {
      const res = await fetch("/api/envios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.status === 401) {
        router.push("/login");
        return;
      }

      const envio = await res.json();

      if (res.ok) {
        setToast(`Envío ${envio.numero_guia} creado exitosamente`);
        setTimeout(() => router.push("/admin"), 1500);
      } else {
        setToast(`Error: ${envio.error}`);
        setLoading(false);
      }
    } catch {
      setToast("Error de conexión");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-aragon-silver-light/10">
      <Header />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-6">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/admin">
            <Button variant="ghost" size="sm">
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
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Volver
            </Button>
          </Link>
          <h1 className="text-xl text-aragon-blue">Nuevo Envío</h1>
        </div>

        <EnvioForm onSubmit={handleSubmit} loading={loading} />
      </main>

      <Footer />

      {toast && (
        <div
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-lg shadow-lg text-sm text-white ${
            toast.startsWith("Error") ? "bg-aragon-red" : "bg-aragon-green"
          }`}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
