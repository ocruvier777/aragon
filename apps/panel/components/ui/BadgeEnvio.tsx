import { EstatusEnvio } from "@aragon/lib/types";
import { ESTATUS_META } from "@aragon/lib/utils";

interface BadgeProps {
  status: EstatusEnvio;
  className?: string;
}

export default function Badge({ status, className = "" }: BadgeProps) {
  const { label, classes } = ESTATUS_META[status];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${classes} ${className}`}
    >
      {label}
    </span>
  );
}
