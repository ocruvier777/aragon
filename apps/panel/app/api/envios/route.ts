import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@aragon/lib/supabase/server";

export async function GET() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("envios")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await request.json();

  // Generate guia number
  const { count } = await supabase
    .from("envios")
    .select("*", { count: "exact", head: true });

  const year = new Date().getFullYear();
  const nextNum = String((count ?? 0) + 1).padStart(4, "0");
  const numero_guia = `AL-${year}-${nextNum}`;

  const { data, error } = await supabase
    .from("envios")
    .insert({
      numero_guia,
      cliente_nombre: body.cliente_nombre,
      cliente_telefono: body.cliente_telefono || null,
      origen: body.origen,
      destino: body.destino,
      descripcion_carga: body.descripcion_carga || null,
      estatus: "pendiente",
      fecha_entrega_estimada: body.fecha_entrega_estimada || null,
      operador_id: body.operador_id || null,
      unidad_nombre: body.unidad_nombre,
      unidad_placas: body.unidad_placas || null,
      tracking_movil_id: body.tracking_movil_id || null,
      notas_internas: body.notas_internas || null,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
