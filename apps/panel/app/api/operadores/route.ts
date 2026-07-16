import { NextRequest, NextResponse } from "next/server";
import {
  createClient,
  createServiceClient,
} from "@aragon/lib/supabase/server";

// Lista de operadores (admin autenticado).
export async function GET() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("operadores")
    .select("*")
    .order("activo", { ascending: false })
    .order("nombre", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// Alta de operador: crea el usuario de auth y su perfil en `operadores`.
export async function POST(request: NextRequest) {
  const authClient = createClient();
  const {
    data: { user },
  } = await authClient.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await request.json();
  if (!body.email || !body.password || !body.nombre) {
    return NextResponse.json(
      { error: "email, password y nombre son obligatorios" },
      { status: 400 }
    );
  }

  const admin = createServiceClient();

  const { data: created, error: authError } = await admin.auth.admin.createUser({
    email: body.email,
    password: body.password,
    email_confirm: true,
  });

  if (authError || !created.user) {
    return NextResponse.json(
      { error: authError?.message ?? "No se pudo crear el usuario" },
      { status: 500 }
    );
  }

  const { data, error } = await admin
    .from("operadores")
    .insert({
      id: created.user.id,
      nombre: body.nombre,
      telefono: body.telefono || null,
      unidad_nombre: body.unidad_nombre || null,
      unidad_placas: body.unidad_placas || null,
      movil_id: body.movil_id || null,
    })
    .select()
    .single();

  if (error) {
    // Limpia el usuario de auth si falló el insert del perfil.
    await admin.auth.admin.deleteUser(created.user.id);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
