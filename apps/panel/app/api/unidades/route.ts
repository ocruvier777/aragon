import { NextResponse } from "next/server";
import { createClient } from "@aragon/lib/supabase/server";
import {
  FLEET_UNITS,
  findUnitByMovilId,
  getAllPositions,
} from "@aragon/lib/draco";

export async function GET() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  // Consulta a Draco en vivo. Cae al catálogo local si Draco falla.
  try {
    const units = await getAllPositions();
    return NextResponse.json(
      units
        .filter((u) => u.movil_id)
        .map((u) => {
          const local = findUnitByMovilId(u.movil_id);
          return {
            nombre: local?.nombre ?? u.title ?? u.eco ?? u.movil_id,
            placas: u.placas || local?.placas || "",
            movil_id: u.movil_id,
            propietario: local?.propietario ?? null,
            ultima_senal: u.fecha_equipo ?? null,
            activo: !!u.fecha_equipo,
          };
        })
    );
  } catch (err) {
    console.error("[unidades] Draco falló, usando catálogo local:", err);
    return NextResponse.json(
      FLEET_UNITS.map((u) => ({
        nombre: u.nombre,
        placas: u.placas,
        movil_id: u.movil_id,
        propietario: u.propietario,
        ultima_senal: null,
        activo: true,
      }))
    );
  }
}
