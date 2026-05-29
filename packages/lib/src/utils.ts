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

export function estatusToStep(estatus: string): number {
  switch (estatus) {
    case "pendiente":
      return 0;
    case "en_transito":
      return 1;
    case "entregado":
      return 2;
    default:
      return -1;
  }
}
