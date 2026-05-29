import Badge from "@/components/ui/Badge";
import { EstatusEnvio } from "@aragon/lib/types";

interface StatusBadgeProps {
  status: EstatusEnvio;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  return <Badge status={status} />;
}
