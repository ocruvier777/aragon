import { Envio, ESTATUS_EN_MOVIMIENTO } from "@aragon/lib/types";

interface DashboardStatsProps {
  envios: Envio[];
}

export default function DashboardStats({ envios }: DashboardStatsProps) {
  const stats = [
    {
      label: "Total",
      value: envios.length,
      color: "text-aragon-blue",
      bg: "bg-aragon-blue/5",
    },
    {
      label: "En ruta",
      value: envios.filter((e) => ESTATUS_EN_MOVIMIENTO.includes(e.estatus))
        .length,
      color: "text-aragon-info",
      bg: "bg-aragon-info/5",
    },
    {
      label: "Pendientes",
      value: envios.filter((e) => e.estatus === "pendiente").length,
      color: "text-aragon-amber",
      bg: "bg-aragon-amber/5",
    },
    {
      label: "Entregados",
      value: envios.filter((e) => e.estatus === "entregado").length,
      color: "text-aragon-green",
      bg: "bg-aragon-green/5",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {stats.map((s) => (
        <div
          key={s.label}
          className={`${s.bg} rounded-lg p-4 text-center`}
        >
          <p className={`text-2xl font-semibold ${s.color}`}>{s.value}</p>
          <p className="text-xs text-aragon-silver mt-1">{s.label}</p>
        </div>
      ))}
    </div>
  );
}
