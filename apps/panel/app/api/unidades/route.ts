import { NextResponse } from "next/server";
import { createClient } from "@aragon/lib/supabase/server";
import { FLEET_UNITS } from "@aragon/lib/draco";

export async function GET() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  return NextResponse.json(
    FLEET_UNITS.map((u) => ({
      nombre: u.nombre,
      placas: u.placas,
      movil_id: u.movil_id,
      draco_id: u.draco_id,
      propietario: u.propietario,
    }))
  );
}
