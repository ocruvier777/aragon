// ============================================================
// Formato de fechas
// ============================================================

export function formatFecha(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatFechaCorta(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatFechaLarga(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// ============================================================
// Moneda y cálculos de cotización
// ============================================================

export function formatMoneda(amount: number): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 2,
  }).format(amount);
}

export function calcularIVA(subtotal: number): number {
  return Math.round(subtotal * 0.16 * 100) / 100;
}

export function calcularTotal(subtotal: number): number {
  return subtotal + calcularIVA(subtotal);
}

export async function generarFolio(ultimoFolio?: string): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `TA-${year}-`;

  if (!ultimoFolio || !ultimoFolio.startsWith(prefix)) {
    return `${prefix}0001`;
  }

  const lastNum = parseInt(ultimoFolio.replace(prefix, ""), 10);
  return `${prefix}${String(lastNum + 1).padStart(4, "0")}`;
}

// ============================================================
// Rastreo
// ============================================================

/** Etiqueta y clases de color (Tailwind) por estatus de envío. */
export const ESTATUS_META: Record<
  string,
  { label: string; classes: string }
> = {
  pendiente: {
    label: "Pendiente",
    classes: "bg-aragon-amber/10 text-aragon-amber border-aragon-amber/30",
  },
  en_camino_a_recoleccion: {
    label: "En camino a recolección",
    classes: "bg-aragon-info/10 text-aragon-info border-aragon-info/30",
  },
  carga_recogida: {
    label: "Carga recogida",
    classes: "bg-aragon-info/10 text-aragon-info border-aragon-info/30",
  },
  en_transito: {
    label: "En tránsito",
    classes: "bg-aragon-info/10 text-aragon-info border-aragon-info/30",
  },
  entregado: {
    label: "Entregado",
    classes: "bg-aragon-green/10 text-aragon-green border-aragon-green/30",
  },
  cancelado: {
    label: "Cancelado",
    classes: "bg-aragon-red/10 text-aragon-red border-aragon-red/30",
  },
};

export function estatusLabel(estatus: string): string {
  return ESTATUS_META[estatus]?.label ?? estatus;
}

/** Pasos del stepper público (cancelado = -1). */
export function estatusToStep(estatus: string): number {
  switch (estatus) {
    case "pendiente":
      return 0;
    case "en_camino_a_recoleccion":
      return 1;
    case "carga_recogida":
      return 2;
    case "en_transito":
      return 3;
    case "entregado":
      return 4;
    default:
      return -1;
  }
}
