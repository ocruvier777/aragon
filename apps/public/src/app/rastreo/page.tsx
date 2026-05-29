"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@aragon/ui";
import Footer from "@/components/brand/Footer";
import { Button } from "@aragon/ui";
import { Input } from "@aragon/ui";

export default function Home() {
  const [guia, setGuia] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const trimmed = guia.trim().toUpperCase();
    if (!trimmed) {
      setError("Ingrese un número de guía");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`/api/tracking/${trimmed}`);
      if (res.status === 404) {
        setError("Guía no encontrada. Verifique el número e intente de nuevo.");
        setLoading(false);
        return;
      }
      router.push(`/rastreo/${trimmed}`);
    } catch {
      setError("Error de conexión. Intente de nuevo.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <Logo variant="light" size="lg" />
        <p className="mt-4 text-aragon-silver text-sm text-center font-heading font-bold uppercase tracking-widest">
          Transportamos confianza, entregamos soluciones.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-10 w-full max-w-sm space-y-4"
        >
          <Input
            label="Número de guía"
            placeholder="AL-2026-XXXX"
            value={guia}
            onChange={(e) => {
              setGuia(e.target.value);
              setError("");
            }}
            error={error}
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
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            }
          />
          <Button type="submit" className="w-full" loading={loading}>
            Rastrear envío
          </Button>
        </form>
      </main>
      <Footer />
    </div>
  );
}
