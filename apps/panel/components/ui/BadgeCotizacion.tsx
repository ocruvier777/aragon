import { EstatusCotizacion } from "@aragon/lib/types";

interface BadgeProps {
  status: EstatusCotizacion;
  className?: string;
}

const statusConfig: Record<EstatusCotizacion, { label: string; classes: string }> = {
  borrador: {
    label: "Borrador",
    classes: "bg-aragon-silver/10 text-aragon-silver border-aragon-silver/30",
  },
  enviada: {
    label: "Enviada",
    classes: "bg-aragon-info/10 text-aragon-info border-aragon-info/30",
  },
  aceptada: {
    label: "Aceptada",
    classes: "bg-aragon-green/10 text-aragon-green border-aragon-green/30",
  },
  rechazada: {
    label: "Rechazada",
    classes: "bg-aragon-red/10 text-aragon-red border-aragon-red/30",
  },
  vencida: {
    label: "Vencida",
    classes: "bg-aragon-amber/10 text-aragon-amber border-aragon-amber/30",
  },
};

export default function Badge({ status, className = "" }: BadgeProps) {
  const { label, classes } = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${classes} ${className}`}
    >
      {label}
    </span>
  );
}
