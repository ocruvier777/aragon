"use client";

import { useEffect, useState } from "react";
import Header from "@/components/brand/Header";
import Footer from "@/components/brand/Footer";
import { Card } from "@aragon/ui";
import { Button } from "@aragon/ui";
import { Input } from "@aragon/ui";
import { Modal } from "@aragon/ui";
import { Textarea } from "@aragon/ui";
import { EmptyState } from "@aragon/ui";
import { supabase } from "@aragon/lib/supabase/client";
import { Cliente } from "@aragon/lib/types";

const emptyCliente = {
  nombre: "",
  empresa: "",
  telefono: "",
  email: "",
  rfc: "",
  direccion: "",
  notas: "",
};

export default function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyCliente);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadClientes();
  }, []);

  async function loadClientes() {
    setLoading(true);
    const { data } = await supabase
      .from("clientes")
      .select("*")
      .order("nombre");
    if (data) setClientes(data as Cliente[]);
    setLoading(false);
  }

  function openNew() {
    setForm(emptyCliente);
    setEditingId(null);
    setModalOpen(true);
  }

  function openEdit(c: Cliente) {
    setForm({
      nombre: c.nombre,
      empresa: c.empresa || "",
      telefono: c.telefono || "",
      email: c.email || "",
      rfc: c.rfc || "",
      direccion: c.direccion || "",
      notas: c.notas || "",
    });
    setEditingId(c.id);
    setModalOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    const payload = {
      nombre: form.nombre,
      empresa: form.empresa || null,
      telefono: form.telefono || null,
      email: form.email || null,
      rfc: form.rfc || null,
      direccion: form.direccion || null,
      notas: form.notas || null,
    };

    if (editingId) {
      await supabase.from("clientes").update(payload).eq("id", editingId);
    } else {
      await supabase.from("clientes").insert(payload);
    }

    setSaving(false);
    setModalOpen(false);
    loadClientes();
  }

  async function handleDelete(id: string) {
    if (!confirm("Eliminar este cliente?")) return;
    await supabase.from("clientes").delete().eq("id", id);
    loadClientes();
  }

  const filtered = search
    ? clientes.filter((c) =>
        c.nombre.toLowerCase().includes(search.toLowerCase()) ||
        c.empresa?.toLowerCase().includes(search.toLowerCase()) ||
        c.telefono?.includes(search) ||
        c.email?.toLowerCase().includes(search.toLowerCase())
      )
    : clientes;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl text-aragon-blue">Clientes</h1>
            <p className="text-aragon-silver text-sm mt-1">
              Directorio de clientes
            </p>
          </div>
          <Button onClick={openNew} icon={
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          }>
            Nuevo Cliente
          </Button>
        </div>

        <div className="mb-4">
          <Input
            placeholder="Buscar por nombre, empresa, telefono o email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            }
          />
        </div>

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
              title={search ? "Sin resultados" : "Sin clientes"}
              message={search ? `No se encontraron clientes para "${search}"` : "Agrega tu primer cliente"}
              action={!search ? <Button onClick={openNew}>Agregar Cliente</Button> : undefined}
            />
          </Card>
        ) : (
          <Card padding="sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-aragon-silver-light">
                    <th className="px-4 py-3 text-left font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">Nombre</th>
                    <th className="px-4 py-3 text-left font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">Empresa</th>
                    <th className="px-4 py-3 text-left font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">Telefono</th>
                    <th className="px-4 py-3 text-left font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">Email</th>
                    <th className="px-4 py-3 text-left font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">RFC</th>
                    <th className="px-4 py-3 text-right font-heading font-extrabold uppercase tracking-wide text-xs text-aragon-silver">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => (
                    <tr key={c.id} className="border-b border-aragon-silver-light/50 hover:bg-aragon-silver-light/20 transition-colors">
                      <td className="px-4 py-3 font-medium">{c.nombre}</td>
                      <td className="px-4 py-3 text-aragon-silver">{c.empresa || "—"}</td>
                      <td className="px-4 py-3">{c.telefono || "—"}</td>
                      <td className="px-4 py-3 text-aragon-silver">{c.email || "—"}</td>
                      <td className="px-4 py-3 text-aragon-silver text-xs">{c.rfc || "—"}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => openEdit(c)}>Editar</Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(c.id)}>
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
        title={editingId ? "Editar Cliente" : "Nuevo Cliente"}
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Nombre / Razon social"
              placeholder="Juan Perez"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            />
            <Input
              label="Empresa"
              placeholder="Empresa SA de CV"
              value={form.empresa}
              onChange={(e) => setForm({ ...form, empresa: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Telefono"
              placeholder="55 1234 5678"
              value={form.telefono}
              onChange={(e) => setForm({ ...form, telefono: e.target.value })}
            />
            <Input
              label="Email"
              type="email"
              placeholder="cliente@empresa.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="RFC"
              placeholder="XAXX010101000"
              value={form.rfc}
              onChange={(e) => setForm({ ...form, rfc: e.target.value })}
            />
            <Input
              label="Direccion fiscal"
              placeholder="Calle, Colonia, CP"
              value={form.direccion}
              onChange={(e) => setForm({ ...form, direccion: e.target.value })}
            />
          </div>
          <Textarea
            label="Notas"
            placeholder="Notas sobre el cliente..."
            value={form.notas}
            onChange={(e) => setForm({ ...form, notas: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button
              onClick={handleSave}
              loading={saving}
              disabled={!form.nombre}
            >
              {editingId ? "Guardar" : "Agregar"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
