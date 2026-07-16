import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@aragon/lib/supabase/server";

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await request.json();

  const updateData: Record<string, unknown> = {};
  const allowedFields = [
    "cliente_nombre",
    "cliente_telefono",
    "origen",
    "destino",
    "descripcion_carga",
    "estatus",
    "fecha_salida",
    "fecha_entrega_estimada",
    "fecha_entrega_real",
    "operador_id",
    "unidad_nombre",
    "unidad_placas",
    "tracking_movil_id",
    "notas_internas",
  ];

  for (const field of allowedFields) {
    if (field in body) {
      updateData[field] = body[field];
    }
  }

  if (
    (body.estatus === "en_camino_a_recoleccion" ||
      body.estatus === "en_transito") &&
    !body.fecha_salida
  ) {
    updateData.fecha_salida = new Date().toISOString();
  }
  if (body.estatus === "entregado" && !body.fecha_entrega_real) {
    updateData.fecha_entrega_real = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from("envios")
    .update(updateData)
    .eq("id", params.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { error } = await supabase.from("envios").delete().eq("id", params.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
