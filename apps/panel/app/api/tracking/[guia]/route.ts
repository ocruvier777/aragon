import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@aragon/lib/supabase/server";
import { getUnitPosition } from "@aragon/lib/draco";
import { ESTATUS_EN_MOVIMIENTO } from "@aragon/lib/types";

export async function GET(
  _request: NextRequest,
  { params }: { params: { guia: string } }
) {
  const supabase = createServiceClient();

  const { data: envio, error } = await supabase
    .from("envios")
    .select("*")
    .eq("numero_guia", params.guia)
    .single();

  if (error || !envio) {
    return NextResponse.json(
      { error: "Envío no encontrado" },
      { status: 404 }
    );
  }

  let posicion = null;
  if (
    ESTATUS_EN_MOVIMIENTO.includes(envio.estatus) &&
    envio.tracking_movil_id
  ) {
    try {
      const unit = await getUnitPosition(envio.tracking_movil_id);
      if (unit) {
        posicion = {
          lat: parseFloat(unit.lat),
          lng: parseFloat(unit.lng),
          velocidad: unit.spd,
          direccion: unit.ubi,
          bateria: unit.bateria,
          ultima_actualizacion: unit.fecha_equipo,
          estatus_unidad: unit.title,
        };
      }
    } catch (err) {
      console.error("Error obteniendo posición de Draco:", err);
    }
  }

  return NextResponse.json({
    envio: {
      id: envio.id,
      numero_guia: envio.numero_guia,
      cliente_nombre: envio.cliente_nombre,
      origen: envio.origen,
      destino: envio.destino,
      estatus: envio.estatus,
      fecha_salida: envio.fecha_salida,
      fecha_entrega_estimada: envio.fecha_entrega_estimada,
      fecha_entrega_real: envio.fecha_entrega_real,
      unidad_nombre: envio.unidad_nombre,
      descripcion_carga: envio.descripcion_carga,
    },
    posicion,
  });
}
