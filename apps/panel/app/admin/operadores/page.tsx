"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/brand/Header";
import Footer from "@/components/brand/Footer";
import { Card, Button, Input, Select, Skeleton, EmptyState } from "@aragon/ui";
import { Operador } from "@aragon/lib/types";

interface Unidad {
  nombre: string;
  placas: string;
  movil_id: string;
}

const EMPTY = {
  nombre: "",
  email: "",
  password: "",
  telefono: "",
  movil_id: "",
};

export default function OperadoresPage() {
  const router = useRouter();
  const [operadores, setOperadores] = useState<Operador[]>([]);
  const [unidades, setUnidades] = useState<Unidad[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [toast, setToast] = useState("");

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  }, []);

  const fetchOperadores = useCallback(async () => {
    const res = await fetch("/api/operadores");
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    const data = await res.json();
    setOperadores(Array.isArray(data) ? data : []);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    fetchOperadores();
    fetch("/api/unidades")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setUnidades(Array.isArray(data) ? data : []))
      .catch(() => setUnidades([]));
  }, [fetchOperadores]);

  function update(field: keyof typeof EMPTY, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const unidad = unidades.find((u) => u.movil_id === form.movil_id);
    const payload = {
      ...form,
      unidad_nombre: unidad?.nombre || "",
      unidad_placas: unidad?.placas || "",
    };
    try {
      const res = await fetch("/api/operadores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(`Operador ${data.nombre} creado`);
        setForm(EMPTY);
        fetchOperadores();
      } else {
        showToast(`Error: ${data.error}`);
      }
    } catch {
      showToast("Error de conexión");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActivo(op: Operador) {
    const activar = !op.activo;
    if (
      !activar &&
      !confirm(`¿Desactivar a ${op.nombre}? No podrá recibir nuevos envíos.`)
    ) {
      return;
    }
    const res = await fetch(`/api/operadores/${op.id}`, {
      method: activar ? "PATCH" : "DELETE",
      headers: { "Content-Type": "application/json" },
      body: activar ? JSON.stringify({ activo: true }) : undefined,
    });
    if (res.ok) {
      showToast(activar ? "Operador reactivado" : "Operador desactivado");
      fetchOperadores();
    } else {
      const data = await res.json().catch(() => ({}));
      showToast(`Error: ${data.error ?? "no se pudo actualizar"}`);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-aragon-silver-light/10">
      <Header />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-6 space-y-6">
        <div className="flex items-center gap-4">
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
          <h1 className="text-xl text-aragon-blue">Operadores</h1>
        </div>

        {/* Alta de operador */}
        <Card className="space-y-4">
          <h2 className="text-lg text-aragon-blue">Nuevo operador</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Nombre"
                placeholder="Honorio Pérez"
                value={form.nombre}
                onChange={(e) => update("nombre", e.target.value)}
                required
              />
              <Input
                label="Teléfono"
                placeholder="55 1234 5678"
                value={form.telefono}
                onChange={(e) => update("telefono", e.target.value)}
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Correo (para iniciar sesión)"
                type="email"
                placeholder="operador@aragon.com"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                required
              />
              <Input
                label="Contraseña temporal"
                type="text"
                placeholder="mínimo 6 caracteres"
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
                required
              />
            </div>
            <Select
              label="Unidad asignada (Draco)"
              options={[
                { value: "", label: "Sin unidad" },
                ...unidades.map((u) => ({
                  value: u.movil_id,
                  label: `${u.nombre} — ${u.placas}`,
                })),
              ]}
              value={form.movil_id}
              onChange={(e) => update("movil_id", e.target.value)}
            />
            <div className="flex justify-end">
              <Button type="submit" loading={saving}>
                Crear operador
              </Button>
            </div>
          </form>
        </Card>

        {/* Lista */}
        <Card padding="sm">
          {loading ? (
            <div className="p-4 space-y-3">
              <Skeleton className="h-10" />
              <Skeleton className="h-10" />
            </div>
          ) : operadores.length === 0 ? (
            <EmptyState
              title="Sin operadores"
              message="Crea el primero con el formulario de arriba."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-aragon-silver-light">
                    <th className="px-3 py-3 text-left text-xs font-heading font-extrabold uppercase tracking-wide text-aragon-silver">
                      Nombre
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-heading font-extrabold uppercase tracking-wide text-aragon-silver hidden sm:table-cell">
                      Teléfono
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-heading font-extrabold uppercase tracking-wide text-aragon-silver">
                      Unidad
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-heading font-extrabold uppercase tracking-wide text-aragon-silver">
                      Estado
                    </th>
                    <th className="px-3 py-3 text-right text-xs font-heading font-extrabold uppercase tracking-wide text-aragon-silver">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {operadores.map((o) => (
                    <tr
                      key={o.id}
                      className={`border-b border-aragon-silver-light/50 ${
                        !o.activo ? "opacity-60" : ""
                      }`}
                    >
                      <td className="px-3 py-3 font-semibold">{o.nombre}</td>
                      <td className="px-3 py-3 hidden sm:table-cell text-aragon-silver">
                        {o.telefono || "—"}
                      </td>
                      <td className="px-3 py-3 text-xs">
                        {o.unidad_nombre || "—"}
                        {o.unidad_placas ? ` (${o.unidad_placas})` : ""}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full border ${
                            o.activo
                              ? "bg-aragon-green/10 text-aragon-green border-aragon-green/30"
                              : "bg-aragon-silver/10 text-aragon-silver border-aragon-silver/30"
                          }`}
                        >
                          {o.activo ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleActivo(o)}
                        >
                          <span
                            className={
                              o.activo ? "text-aragon-red" : "text-aragon-info"
                            }
                          >
                            {o.activo ? "Desactivar" : "Reactivar"}
                          </span>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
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
