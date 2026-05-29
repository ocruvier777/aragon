"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/brand/Header";
import Footer from "@/components/brand/Footer";
import { Card } from "@aragon/ui";
import { Button } from "@aragon/ui";
import { Input } from "@aragon/ui";
import { Textarea } from "@aragon/ui";
import { supabase } from "@aragon/lib/supabase/client";
import { Cliente, Tarifa, ServicioFormData } from "@aragon/lib/types";
import { formatMoneda, calcularIVA, calcularTotal, generarFolio } from "@aragon/lib/utils";

const defaultServicio: ServicioFormData = {
  origen: "",
  destino: "",
  tipo_unidad: "NP300 Caja Seca con Copete",
  precio_flete: 0,
};

export default function NuevaCotizacionPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [tarifas, setTarifas] = useState<Tarifa[]>([]);
  const [clienteSearch, setClienteSearch] = useState("");
  const [showClienteDropdown, setShowClienteDropdown] = useState(false);

  const [clienteNombre, setClienteNombre] = useState("");
  const [clienteEmpresa, setClienteEmpresa] = useState("");
  const [clienteTelefono, setClienteTelefono] = useState("");
  const [clienteEmail, setClienteEmail] = useState("");
  const [clienteRfc, setClienteRfc] = useState("");

  const [servicios, setServicios] = useState<ServicioFormData[]>([{ ...defaultServicio }]);
  const [vigenciaDias, setVigenciaDias] = useState(15);
  const [notas, setNotas] = useState("");
  const [notasInternas, setNotasInternas] = useState("");

  useEffect(() => {
    supabase.from("clientes").select("*").order("nombre").then(({ data }) => {
      if (data) setClientes(data as Cliente[]);
    });
    supabase.from("tarifario").select("*").eq("activo", true).order("origen").then(({ data }) => {
      if (data) setTarifas(data as Tarifa[]);
    });
  }, []);

  const filteredClientes = clienteSearch.length >= 2
    ? clientes.filter((c) =>
        c.nombre.toLowerCase().includes(clienteSearch.toLowerCase()) ||
        c.empresa?.toLowerCase().includes(clienteSearch.toLowerCase())
      )
    : [];

  function selectCliente(c: Cliente) {
    setClienteNombre(c.nombre);
    setClienteEmpresa(c.empresa || "");
    setClienteTelefono(c.telefono || "");
    setClienteEmail(c.email || "");
    setClienteRfc(c.rfc || "");
    setClienteSearch(c.nombre);
    setShowClienteDropdown(false);
  }

  function addServicio() {
    setServicios([...servicios, { ...defaultServicio }]);
  }

  function removeServicio(index: number) {
    if (servicios.length === 1) return;
    setServicios(servicios.filter((_, i) => i !== index));
  }

  function updateServicio(index: number, field: keyof ServicioFormData, value: string | number) {
    const updated = [...servicios];
    updated[index] = { ...updated[index], [field]: value };
    setServicios(updated);
  }

  const findTarifa = useCallback((origen: string, destino: string) => {
    return tarifas.find(
      (t) => t.origen.toLowerCase() === origen.toLowerCase() && t.destino.toLowerCase() === destino.toLowerCase()
    );
  }, [tarifas]);

  function handleOrigenDestinoChange(index: number, field: "origen" | "destino", value: string) {
    updateServicio(index, field, value);
    const srv = { ...servicios[index], [field]: value };
    if (srv.origen && srv.destino) {
      const tarifa = findTarifa(srv.origen, srv.destino);
      if (tarifa) {
        updateServicio(index, "precio_flete", tarifa.precio_sugerido);
        const updated = [...servicios];
        updated[index] = { ...updated[index], [field]: value, precio_flete: tarifa.precio_sugerido };
        setServicios(updated);
        return;
      }
    }
  }

  const subtotal = servicios.reduce((sum, s) => sum + (Number(s.precio_flete) || 0), 0);
  const iva = calcularIVA(subtotal);
  const total = calcularTotal(subtotal);

  const origenes = Array.from(new Set(tarifas.map((t) => t.origen)));
  const destinos = Array.from(new Set(tarifas.map((t) => t.destino)));

  async function handleGuardar() {
    if (!clienteNombre || servicios.some((s) => !s.origen || !s.destino || !s.precio_flete)) {
      alert("Completa los campos requeridos: nombre del cliente y al menos una ruta con precio.");
      return;
    }

    setSaving(true);

    const { data: ultimaCot } = await supabase
      .from("cotizaciones")
      .select("folio")
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    const folio = await generarFolio(ultimaCot?.folio);

    const { data: cotizacion, error } = await supabase
      .from("cotizaciones")
      .insert({
        folio,
        cliente_nombre: clienteNombre,
        cliente_empresa: clienteEmpresa || null,
        cliente_telefono: clienteTelefono || null,
        cliente_email: clienteEmail || null,
        cliente_rfc: clienteRfc || null,
        estatus: "borrador",
        vigencia_dias: vigenciaDias,
        subtotal,
        iva,
        total,
        notas: notas || null,
        notas_internas: notasInternas || null,
      })
      .select()
      .single();

    if (error || !cotizacion) {
      alert("Error al guardar la cotizacion");
      setSaving(false);
      return;
    }

    const serviciosPayload = servicios.map((s, i) => ({
      cotizacion_id: cotizacion.id,
      origen: s.origen,
      destino: s.destino,
      tipo_unidad: s.tipo_unidad,
      precio_flete: s.precio_flete,
      descripcion: s.descripcion || null,
      orden: i,
    }));

    await supabase.from("cotizacion_servicios").insert(serviciosPayload);

    // Guardar cliente si no existe
    const clienteExists = clientes.some(
      (c) => c.nombre.toLowerCase() === clienteNombre.toLowerCase()
    );
    if (!clienteExists) {
      await supabase.from("clientes").insert({
        nombre: clienteNombre,
        empresa: clienteEmpresa || null,
        telefono: clienteTelefono || null,
        email: clienteEmail || null,
        rfc: clienteRfc || null,
      });
    }

    setSaving(false);
    router.push(`/cotizaciones/${folio}`);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl text-aragon-blue">Nueva Cotizacion</h1>
          <p className="text-aragon-silver text-sm mt-1">
            Llena los datos y genera tu cotizacion en segundos
          </p>
        </div>

        {/* Cliente */}
        <Card className="mb-6">
          <h2 className="text-lg text-aragon-blue mb-4">Cliente</h2>
          <div className="relative mb-4">
            <Input
              label="Buscar cliente existente"
              placeholder="Escribe para buscar..."
              value={clienteSearch}
              onChange={(e) => {
                setClienteSearch(e.target.value);
                setShowClienteDropdown(true);
              }}
              onFocus={() => setShowClienteDropdown(true)}
              icon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              }
            />
            {showClienteDropdown && filteredClientes.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-aragon-silver-light rounded-md shadow-lg max-h-48 overflow-y-auto">
                {filteredClientes.map((c) => (
                  <button
                    key={c.id}
                    className="w-full text-left px-4 py-2 hover:bg-aragon-silver-light/30 text-sm transition-colors"
                    onClick={() => selectCliente(c)}
                  >
                    <span className="font-medium">{c.nombre}</span>
                    {c.empresa && <span className="text-aragon-silver ml-2">— {c.empresa}</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Nombre / Razon social *"
              value={clienteNombre}
              onChange={(e) => setClienteNombre(e.target.value)}
              placeholder="Nombre del cliente"
            />
            <Input
              label="Empresa"
              value={clienteEmpresa}
              onChange={(e) => setClienteEmpresa(e.target.value)}
              placeholder="Empresa SA de CV"
            />
            <Input
              label="Telefono"
              value={clienteTelefono}
              onChange={(e) => setClienteTelefono(e.target.value)}
              placeholder="55 1234 5678"
            />
            <Input
              label="Email"
              type="email"
              value={clienteEmail}
              onChange={(e) => setClienteEmail(e.target.value)}
              placeholder="cliente@empresa.com"
            />
            <Input
              label="RFC"
              value={clienteRfc}
              onChange={(e) => setClienteRfc(e.target.value)}
              placeholder="XAXX010101000"
            />
          </div>
        </Card>

        {/* Servicios */}
        <Card className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg text-aragon-blue">Servicios (Rutas)</h2>
            <Button variant="secondary" size="sm" onClick={addServicio} icon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            }>
              Agregar Ruta
            </Button>
          </div>

          <div className="space-y-4">
            {servicios.map((srv, index) => (
              <div key={index} className="border border-aragon-silver-light rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-heading font-bold text-aragon-silver uppercase">
                    Ruta {index + 1}
                  </span>
                  {servicios.length > 1 && (
                    <button
                      onClick={() => removeServicio(index)}
                      className="text-aragon-red hover:text-aragon-red/80 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-aragon-asphalt mb-1">Origen *</label>
                    <input
                      list={`origenes-${index}`}
                      className="w-full border border-aragon-silver rounded-md px-3 py-2.5 text-sm placeholder:text-aragon-silver focus:outline-none focus:ring-2 focus:ring-aragon-blue focus:border-aragon-blue"
                      value={srv.origen}
                      onChange={(e) => handleOrigenDestinoChange(index, "origen", e.target.value)}
                      placeholder="Ej: Iztapalapa, CDMX"
                    />
                    <datalist id={`origenes-${index}`}>
                      {origenes.map((o) => <option key={o} value={o} />)}
                    </datalist>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-aragon-asphalt mb-1">Destino *</label>
                    <input
                      list={`destinos-${index}`}
                      className="w-full border border-aragon-silver rounded-md px-3 py-2.5 text-sm placeholder:text-aragon-silver focus:outline-none focus:ring-2 focus:ring-aragon-blue focus:border-aragon-blue"
                      value={srv.destino}
                      onChange={(e) => handleOrigenDestinoChange(index, "destino", e.target.value)}
                      placeholder="Ej: Guadalajara, Jalisco"
                    />
                    <datalist id={`destinos-${index}`}>
                      {destinos.map((d) => <option key={d} value={d} />)}
                    </datalist>
                  </div>
                  <Input
                    label="Precio flete (sin IVA) *"
                    type="number"
                    value={srv.precio_flete || ""}
                    onChange={(e) => updateServicio(index, "precio_flete", parseFloat(e.target.value) || 0)}
                    placeholder="12000"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                  <Input
                    label="Tipo de unidad"
                    value={srv.tipo_unidad}
                    onChange={(e) => updateServicio(index, "tipo_unidad", e.target.value)}
                  />
                  <Input
                    label="Descripcion"
                    value={srv.descripcion || ""}
                    onChange={(e) => updateServicio(index, "descripcion", e.target.value)}
                    placeholder="Nota adicional..."
                  />
                </div>
                {srv.origen && srv.destino && findTarifa(srv.origen, srv.destino) && (
                  <p className="text-xs text-aragon-green mt-2">
                    Precio sugerido del tarifario: {formatMoneda(findTarifa(srv.origen, srv.destino)!.precio_sugerido)}
                  </p>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Resumen */}
        <Card className="mb-6">
          <h2 className="text-lg text-aragon-blue mb-4">Resumen</h2>
          <div className="space-y-2 mb-4">
            {servicios.filter((s) => s.origen && s.destino).map((s, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span>{s.origen} → {s.destino}</span>
                <span className="font-medium">{formatMoneda(Number(s.precio_flete))}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-aragon-silver-light pt-3 space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-aragon-silver">Subtotal</span>
              <span>{formatMoneda(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-aragon-silver">IVA (16%)</span>
              <span>{formatMoneda(iva)}</span>
            </div>
            <div className="flex justify-between text-lg font-heading font-extrabold text-aragon-blue pt-2 border-t border-aragon-silver-light">
              <span>Total</span>
              <span>{formatMoneda(total)}</span>
            </div>
          </div>
        </Card>

        {/* Opciones */}
        <Card className="mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Vigencia (dias)"
              type="number"
              value={vigenciaDias}
              onChange={(e) => setVigenciaDias(parseInt(e.target.value) || 15)}
            />
            <div /> {/* spacer */}
            <Textarea
              label="Notas para el cliente"
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Notas visibles en la cotizacion..."
            />
            <Textarea
              label="Notas internas"
              value={notasInternas}
              onChange={(e) => setNotasInternas(e.target.value)}
              placeholder="Solo visibles para ti..."
            />
          </div>
        </Card>

        {/* Acciones */}
        <div className="flex items-center justify-end gap-3">
          <Button variant="secondary" onClick={() => router.push("/cotizador")}>
            Cancelar
          </Button>
          <Button
            onClick={() => handleGuardar()}
            loading={saving}
          >
            Guardar Cotizacion
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
