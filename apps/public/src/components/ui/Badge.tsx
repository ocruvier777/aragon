import { EstatusEnvio } from "@aragon/lib/types";

interface BadgeProps {
  status: EstatusEnvio;
  className?: string;
}

const statusConfig: Record<EstatusEnvio, { label: string; classes: string }> = {
  pendiente: {
    label: "Pendiente",
    classes: "bg-aragon-amber/10 text-aragon-amber border-aragon-amber/30",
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
