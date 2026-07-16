// ============================================================
// Envíos / Rastreo
// ============================================================

export type EstatusEnvio =
  | "pendiente"
  | "en_camino_a_recoleccion"
  | "carga_recogida"
  | "en_transito"
  | "entregado"
  | "cancelado";

/** Estatus en los que la unidad va en movimiento y se muestra el mapa en vivo. */
export const ESTATUS_EN_MOVIMIENTO: EstatusEnvio[] = [
  "en_camino_a_recoleccion",
  "carga_recogida",
  "en_transito",
];

export interface PosicionMock {
  lat: number;
  lon: number;
  velocidad: number;
  direccion: string;
}

export interface Envio {
  id?: string;
  numero_guia: string;
  cliente_nombre: string;
  cliente_telefono?: string;
  origen: string;
  destino: string;
  descripcion_carga?: string;
  estatus: EstatusEnvio;
  fecha_salida?: string;
  fecha_entrega_estimada?: string;
  fecha_entrega_real?: string;
  unidad_nombre: string;
  unidad_placas?: string;
  tracking_movil_id?: string;
  operador_id?: string;
  notas_internas?: string;
  posicion_mock?: PosicionMock;
  created_at?: string;
  updated_at?: string;
}

/** Perfil de operador (ligado a auth.users). Tabla `operadores`. */
export interface Operador {
  id: string;
  nombre: string;
  telefono?: string;
  unidad_nombre?: string;
  unidad_placas?: string;
  movil_id?: string;
  activo: boolean;
  created_at?: string;
}

export type TipoBitacora = "inicial" | "intermedio" | "final";

/** Fila de la tabla `bitacora_km`: kilometraje que reporta el operador. */
export interface BitacoraKm {
  id: number;
  envio_id: string;
  operador_id?: string;
  tipo: TipoBitacora;
  kilometraje: number;
  lat?: number;
  lng?: number;
  nota?: string;
  created_at: string;
}

/** Fila de la tabla `posiciones`: GPS enviado por el operador. */
export interface PosicionDB {
  id: number;
  envio_id: string;
  operador_id?: string;
  lat: number;
  lng: number;
  velocidad?: number;
  rumbo?: number;
  precision_m?: number;
  bateria?: number;
  created_at: string;
}

/** Fila de la tabla `eventos_envio`: bitácora de cambios de estatus. */
export interface EventoEnvio {
  id: number;
  envio_id: string;
  operador_id?: string;
  estatus: EstatusEnvio;
  lat?: number;
  lng?: number;
  nota?: string;
  created_at: string;
}

export interface Posicion {
  lat: number;
  lng: number;
  velocidad: string;
  direccion: string;
  bateria: string;
  ultima_actualizacion: string;
  estatus_unidad: string;
}

export interface TrackingResponse {
  envio: {
    id: string;
    numero_guia: string;
    cliente_nombre: string;
    origen: string;
    destino: string;
    estatus: EstatusEnvio;
    fecha_salida: string | null;
    fecha_entrega_estimada: string | null;
    fecha_entrega_real: string | null;
    unidad_nombre: string;
    descripcion_carga: string | null;
  };
  posicion: Posicion | null;
}

// ============================================================
// Cotizaciones
// ============================================================

export type EstatusCotizacion =
  | "borrador"
  | "enviada"
  | "aceptada"
  | "rechazada"
  | "vencida";

export interface Cliente {
  id: string;
  nombre: string;
  empresa?: string;
  telefono?: string;
  email?: string;
  rfc?: string;
  direccion?: string;
  notas?: string;
  created_at: string;
}

export interface Tarifa {
  id: string;
  origen: string;
  destino: string;
  precio_sugerido: number;
  tiempo_transito?: string;
  distancia_km?: number;
  notas?: string;
  activo: boolean;
  created_at: string;
}

export interface CotizacionServicio {
  id: string;
  cotizacion_id: string;
  origen: string;
  destino: string;
  tipo_unidad: string;
  precio_flete: number;
  descripcion?: string;
  orden: number;
}

export interface Cotizacion {
  id: string;
  folio: string;
  cliente_nombre: string;
  cliente_empresa?: string;
  cliente_telefono?: string;
  cliente_email?: string;
  cliente_rfc?: string;
  estatus: EstatusCotizacion;
  vigencia_dias: number;
  fecha_creacion: string;
  fecha_envio?: string;
  fecha_respuesta?: string;
  subtotal: number;
  iva: number;
  total: number;
  notas?: string;
  notas_internas?: string;
  created_at: string;
  updated_at: string;
  servicios?: CotizacionServicio[];
}

export interface ServicioFormData {
  origen: string;
  destino: string;
  tipo_unidad: string;
  precio_flete: number;
  descripcion?: string;
}

export interface CotizacionFormData {
  cliente_nombre: string;
  cliente_empresa?: string;
  cliente_telefono?: string;
  cliente_email?: string;
  cliente_rfc?: string;
  vigencia_dias: number;
  notas?: string;
  notas_internas?: string;
  servicios: ServicioFormData[];
}
