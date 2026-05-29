"use client";

import { useEffect, useState } from "react";
import Header from "@/components/brand/Header";
import Footer from "@/components/brand/Footer";
import { Card } from "@aragon/ui";
import { Button } from "@aragon/ui";
import { Input } from "@aragon/ui";
import { Modal } from "@aragon/ui";
import { EmptyState } from "@aragon/ui";
import { supabase } from "@aragon/lib/supabase/client";
import { Tarifa } from "@aragon/lib/types";
import { formatMoneda } from "@aragon/lib/utils";

const emptyTarifa = {
  origen: "",
  destino: "",
  precio_sugerido: "",
  tiempo_transito: "",
  distancia_km: "",
  notas: "",
};

export default function TarifarioPage() {
  const [tarifas, setTarifas] = useState<Tarifa[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyTarifa);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadTarifas();
  }, []);

  async function loadTarifas() {
    setLoading(true);
    const { data } = await supabase
      .from("tarifario")
      .select("*")
      .eq("activo", true)
      .order("origen");
    if (data) setTarifas(data as Tarifa[]);
    setLoading(false);
  }

  function openNew() {
    setForm(emptyTarifa);
    setEditingId(null);
    setModalOpen(true);
  }

  function openEdit(t: Tarifa) {
    setForm({
      origen: t.origen,
      destino: t.destino,
      precio_sugerido: String(t.precio_sugerido),
      tiempo_transito: t.tiempo_transito || "",
      distancia_km: t.distancia_km ? String(t.distancia_km) : "",
      notas: t.notas || "",
    });
    setEditingId(t.id);
    setModalOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    const payload = {
      origen: form.origen,
      destino: form.destino,
      precio_sugerido: parseFloat(form.precio_sugerido),
      tiempo_transito: form.tiempo_transito || null,
      distancia_km: form.distancia_km ? parseInt(form.distancia_km) : null,
      notas: form.notas || null,
    };

    if (editingId) {
      await supabase.from("tarifario").update(payload).eq("id", editingId);
    } else {
      await supabase.from("tarifario").insert(payload);
    }

    setSaving(false);
    setModalOpen(false);
    loadTarifas();
  }

  async function handleDelete(id: string) {
    if (!confirm("Eliminar esta ruta del tarifario?")) return;
    await supabase.from("tarifario").update({ activo: false }).eq("id", id);
    loadTarifas();
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl text-aragon-blue">Tarifario</h1>
            <p className="text-aragon-silver text-sm mt-1">
              Precios sugeridos por ruta
            </p>
          </div>
          <Button onClick={openNew} icon={
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          }>
            Nueva Ruta
          </Button>
        </div>

        {loading ? (
          <Card>
            <div className="animate-pulse space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-aragon-silver-light rounded" />
              ))}
            </div>
          </Card>
        ) : tarifas.length === 0 ? (
          <Card>
            <EmptyState
              title="Sin rutas"
              message="Agrega rutas al tarifario para agilizar tus cotizaciones"
              action={<Button onClick={openNew}>Agregar Ruta</Button>}
            />
          </Card>
        ) : (
          <Card padding="sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-aragon-silver-light">
                    <th className="px-4 py-3 text-left font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">Origen</th>
                    <th className="px-4 py-3 text-left font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">Destino</th>
                    <th className="px-4 py-3 text-right font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">Precio</th>
                    <th className="px-4 py-3 text-left font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">Tiempo</th>
                    <th className="px-4 py-3 text-right font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">Km</th>
                    <th className="px-4 py-3 text-right font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {tarifas.map((t) => (
                    <tr key={t.id} className="border-b border-aragon-silver-light/50 hover:bg-aragon-silver-light/20 transition-colors">
                      <td className="px-4 py-3">{t.origen}</td>
                      <td className="px-4 py-3">{t.destino}</td>
                      <td className="px-4 py-3 text-right font-medium">{formatMoneda(Number(t.precio_sugerido))}</td>
                      <td className="px-4 py-3 text-aragon-silver">{t.tiempo_transito || "—"}</td>
                      <td className="px-4 py-3 text-right text-aragon-silver">{t.distancia_km || "—"}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => openEdit(t)}>Editar</Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(t.id)}>
                            <span className="text-aragon-red">Eliminar</span>
                          </Button>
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Editar Ruta" : "Nueva Ruta"}
      >
        <div className="space-y-4">
          <Input
            label="Origen"
            placeholder="Ej: Iztapalapa, CDMX"
            value={form.origen}
            onChange={(e) => setForm({ ...form, origen: e.target.value })}
          />
          <Input
            label="Destino"
            placeholder="Ej: Guadalajara, Jalisco"
            value={form.destino}
            onChange={(e) => setForm({ ...form, destino: e.target.value })}
          />
          <Input
            label="Precio sugerido (sin IVA)"
            type="number"
            placeholder="12000"
            value={form.precio_sugerido}
            onChange={(e) => setForm({ ...form, precio_sugerido: e.target.value })}
          />
          <Input
            label="Tiempo de transito"
            placeholder="Ej: 12-18 hrs"
            value={form.tiempo_transito}
            onChange={(e) => setForm({ ...form, tiempo_transito: e.target.value })}
          />
          <Input
            label="Distancia (km)"
            type="number"
            placeholder="540"
            value={form.distancia_km}
            onChange={(e) => setForm({ ...form, distancia_km: e.target.value })}
          />
          <Input
            label="Notas"
            placeholder="Particularidades de la ruta..."
            value={form.notas}
            onChange={(e) => setForm({ ...form, notas: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button
              onClick={handleSave}
              loading={saving}
              disabled={!form.origen || !form.destino || !form.precio_sugerido}
            >
              {editingId ? "Guardar" : "Agregar"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
