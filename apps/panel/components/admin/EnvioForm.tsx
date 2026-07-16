"use client";

import { useState, useEffect } from "react";
import { Input, Select, Button, Card } from "@aragon/ui";
import { Operador, Cliente } from "@aragon/lib/types";
import { supabase } from "@aragon/lib/supabase/client";

interface EnvioFormProps {
  onSubmit: (data: Record<string, string>) => void;
  loading?: boolean;
}

const NUEVO = "__nuevo__";

export default function EnvioForm({ onSubmit, loading }: EnvioFormProps) {
  const [operadores, setOperadores] = useState<Operador[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [clienteId, setClienteId] = useState<string>(NUEVO);
  const [form, setForm] = useState({
    cliente_nombre: "",
    cliente_telefono: "",
    origen: "",
    destino: "",
    descripcion_carga: "",
    operador_id: "",
    fecha_entrega_estimada: "",
    notas_internas: "",
  });

  useEffect(() => {
    fetch("/api/operadores")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) =>
        setOperadores(
          Array.isArray(data) ? data.filter((o: Operador) => o.activo) : []
        )
      )
      .catch(() => setOperadores([]));

    supabase
      .from("clientes")
      .select("*")
      .order("nombre")
      .then(({ data }) => setClientes((data as Cliente[]) ?? []));
  }, []);

  const operadorOptions = operadores.map((o) => ({
    value: o.id,
    label: `${o.nombre}${o.unidad_nombre ? ` — ${o.unidad_nombre}` : ""}${
      o.unidad_placas ? ` (${o.unidad_placas})` : ""
    }`,
  }));

  const clienteOptions = [
    { value: NUEVO, label: "— Cliente nuevo —" },
    ...clientes.map((c) => ({
      value: c.id,
      label: c.empresa ? `${c.nombre} (${c.empresa})` : c.nombre,
    })),
  ];

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function pickCliente(id: string) {
    setClienteId(id);
    if (id === NUEVO) {
      setForm((prev) => ({
        ...prev,
        cliente_nombre: "",
        cliente_telefono: "",
      }));
      return;
    }
    const c = clientes.find((x) => x.id === id);
    if (c) {
      setForm((prev) => ({
        ...prev,
        cliente_nombre: c.nombre,
        cliente_telefono: c.telefono ?? "",
      }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Cliente nuevo: guardarlo en el directorio para futuras cotizaciones/envíos.
    if (clienteId === NUEVO && form.cliente_nombre.trim()) {
      await supabase.from("clientes").insert({
        nombre: form.cliente_nombre.trim(),
        telefono: form.cliente_telefono.trim() || null,
      });
    }

    const operador = operadores.find((o) => o.id === form.operador_id);
    onSubmit({
      ...form,
      unidad_nombre: operador?.unidad_nombre || "",
      unidad_placas: operador?.unidad_placas || "",
      tracking_movil_id: operador?.movil_id || "",
    });
  }

  const clienteExistente = clienteId !== NUEVO;

  return (
    <form onSubmit={handleSubmit}>
      <Card className="space-y-4">
        <h2 className="text-lg text-aragon-blue">Información del Cliente</h2>
        <Select
          label="Cliente"
          options={clienteOptions}
          value={clienteId}
          onChange={(e) => pickCliente(e.target.value)}
        />
        {clienteExistente ? (
          <div className="text-sm text-aragon-silver">
            {form.cliente_nombre}
            {form.cliente_telefono ? ` — ${form.cliente_telefono}` : ""}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Nombre del cliente"
              placeholder="Empresa o persona"
              value={form.cliente_nombre}
              onChange={(e) => update("cliente_nombre", e.target.value)}
              required
            />
            <Input
              label="Teléfono"
              placeholder="55 1234 5678"
              value={form.cliente_telefono}
              onChange={(e) => update("cliente_telefono", e.target.value)}
            />
          </div>
        )}
      </Card>

      <Card className="space-y-4 mt-4">
        <h2 className="text-lg text-aragon-blue">Detalles del Envío</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            label="Origen"
            placeholder="Ciudad / dirección"
            value={form.origen}
            onChange={(e) => update("origen", e.target.value)}
            required
          />
          <Input
            label="Destino"
            placeholder="Ciudad / dirección"
            value={form.destino}
            onChange={(e) => update("destino", e.target.value)}
            required
          />
        </div>
        <Input
          label="Descripción de la carga"
          placeholder="Qué se transporta"
          value={form.descripcion_carga}
          onChange={(e) => update("descripcion_carga", e.target.value)}
        />
        <div className="grid sm:grid-cols-2 gap-4">
          <Select
            label="Operador asignado"
            options={operadorOptions}
            value={form.operador_id}
            onChange={(e) => update("operador_id", e.target.value)}
            required
          />
          <Input
            label="Fecha estimada de entrega"
            type="datetime-local"
            value={form.fecha_entrega_estimada}
            onChange={(e) => update("fecha_entrega_estimada", e.target.value)}
          />
        </div>
        <Input
          label="Notas internas"
          placeholder="Solo visible para admin"
          value={form.notas_internas}
          onChange={(e) => update("notas_internas", e.target.value)}
        />
      </Card>

      <div className="flex justify-end gap-3 mt-6">
        <Button type="submit" loading={loading}>
          Crear Envío
        </Button>
      </div>
    </form>
  );
}
