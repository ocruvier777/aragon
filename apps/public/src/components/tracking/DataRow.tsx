import { ReactNode } from "react";

interface DataRowProps {
  label: string;
  value: ReactNode;
}

export default function DataRow({ label, value }: DataRowProps) {
  return (
    <div className="flex items-start justify-between py-2 border-b border-aragon-silver-light/50 last:border-0">
      <span className="text-sm text-aragon-silver">{label}</span>
      <span className="text-sm font-medium text-aragon-asphalt text-right ml-4">
        {value}
      </span>
    </div>
  );
}
