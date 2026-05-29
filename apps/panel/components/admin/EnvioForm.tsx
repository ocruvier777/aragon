"use client";

import { useState } from "react";
import { Input } from "@aragon/ui";
import { Select } from "@aragon/ui";
import { Button } from "@aragon/ui";
import { Card } from "@aragon/ui";
import { FLEET_UNITS } from "@aragon/lib/draco";

interface EnvioFormProps {
  onSubmit: (data: Record<string, string>) => void;
  loading?: boolean;
}

const unidadOptions = FLEET_UNITS.map((u) => ({
  value: u.nombre,
  label: `${u.nombre} (${u.placas}) — ${u.propietario}`,
}));

export default function EnvioForm({ onSubmit, loading }: EnvioFormProps) {
  const [form, setForm] = useState({
    cliente_nombre: "",
    cliente_telefono: "",
    origen: "",
    destino: "",
    descripcion_carga: "",
    unidad_nombre: "",
    fecha_entrega_estimada: "",
    notas_internas: "",
  });

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const unit = FLEET_UNITS.find((u) => u.nombre === form.unidad_nombre);
    onSubmit({
      ...form,
      unidad_placas: unit?.placas || "",
      tracking_movil_id: unit?.movil_id || "",
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card className="space-y-4">
        <h2 className="text-lg text-aragon-blue">Información del Cliente</h2>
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
            label="Unidad asignada"
            options={unidadOptions}
            value={form.unidad_nombre}
            onChange={(e) => update("unidad_nombre", e.target.value)}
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
