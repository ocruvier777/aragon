"use client";

import { useState } from "react";
import Badge from "@/components/ui/BadgeEnvio";
import { Button } from "@aragon/ui";
import { Envio, EstatusEnvio } from "@aragon/lib/types";
import { formatFechaCorta } from "@aragon/lib/utils";

interface EnviosTableProps {
  envios: Envio[];
  onCopyLink: (guia: string) => void;
  onChangeStatus: (guia: string, status: EstatusEnvio) => void;
}

const statusOptions: EstatusEnvio[] = ["pendiente", "en_transito", "entregado", "cancelado"];

export default function EnviosTable({ envios, onCopyLink, onChangeStatus }: EnviosTableProps) {
  const [filtro, setFiltro] = useState<EstatusEnvio | "">("");
  const [menuGuia, setMenuGuia] = useState<string | null>(null);

  const filtered = filtro ? envios.filter((e) => e.estatus === filtro) : envios;

  return (
    <div>
      {/* Filtros */}
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={() => setFiltro("")}
          className={`px-3 py-1 text-xs rounded-full border transition-colors ${
            filtro === ""
              ? "bg-aragon-blue text-white border-aragon-blue"
              : "border-aragon-silver text-aragon-asphalt hover:bg-aragon-silver-light/30"
          }`}
        >
          Todos ({envios.length})
        </button>
        {statusOptions.map((s) => {
          const count = envios.filter((e) => e.estatus === s).length;
          return (
            <button
              key={s}
              onClick={() => setFiltro(s)}
              className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                filtro === s
                  ? "bg-aragon-blue text-white border-aragon-blue"
                  : "border-aragon-silver text-aragon-asphalt hover:bg-aragon-silver-light/30"
              }`}
            >
              {s === "en_transito" ? "En tránsito" : s.charAt(0).toUpperCase() + s.slice(1)} ({count})
            </button>
          );
        })}
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-aragon-silver-light">
              <th className="px-3 py-3 text-left text-xs font-heading font-extrabold uppercase tracking-wide text-aragon-silver">Guía</th>
              <th className="px-3 py-3 text-left text-xs font-heading font-extrabold uppercase tracking-wide text-aragon-silver hidden sm:table-cell">Cliente</th>
              <th className="px-3 py-3 text-left text-xs font-heading font-extrabold uppercase tracking-wide text-aragon-silver hidden md:table-cell">Ruta</th>
              <th className="px-3 py-3 text-left text-xs font-heading font-extrabold uppercase tracking-wide text-aragon-silver">Estatus</th>
              <th className="px-3 py-3 text-left text-xs font-heading font-extrabold uppercase tracking-wide text-aragon-silver hidden sm:table-cell">Fecha</th>
              <th className="px-3 py-3 text-right text-xs font-heading font-extrabold uppercase tracking-wide text-aragon-silver">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((envio) => (
              <tr
                key={envio.numero_guia}
                className="border-b border-aragon-silver-light/50 hover:bg-aragon-silver-light/20 transition-colors"
              >
                <td className="px-3 py-3 font-semibold">{envio.numero_guia}</td>
                <td className="px-3 py-3 hidden sm:table-cell">{envio.cliente_nombre}</td>
                <td className="px-3 py-3 hidden md:table-cell text-xs">
                  {envio.origen} → {envio.destino}
                </td>
                <td className="px-3 py-3">
                  <Badge status={envio.estatus} />
                </td>
                <td className="px-3 py-3 hidden sm:table-cell text-xs text-aragon-silver">
                  {envio.fecha_salida ? formatFechaCorta(envio.fecha_salida) : "—"}
                </td>
                <td className="px-3 py-3 text-right">
                  <div className="relative inline-block">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setMenuGuia(menuGuia === envio.numero_guia ? null : envio.numero_guia)}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01" />
                      </svg>
                    </Button>
                    {menuGuia === envio.numero_guia && (
                      <div className="absolute right-0 top-full mt-1 bg-white border border-aragon-silver-light rounded-lg shadow-lg z-10 py-1 w-48">
                        <button
                          onClick={() => {
                            onCopyLink(envio.numero_guia);
                            setMenuGuia(null);
                          }}
                          className="w-full px-4 py-2 text-left text-sm hover:bg-aragon-silver-light/30 transition-colors"
                        >
                          Copiar link público
                        </button>
                        <div className="border-t border-aragon-silver-light my-1" />
                        {statusOptions
                          .filter((s) => s !== envio.estatus)
                          .map((s) => (
                            <button
                              key={s}
                              onClick={() => {
                                onChangeStatus(envio.numero_guia, s);
                                setMenuGuia(null);
                              }}
                              className="w-full px-4 py-2 text-left text-sm hover:bg-aragon-silver-light/30 transition-colors"
                            >
                              Cambiar a: {s === "en_transito" ? "En tránsito" : s.charAt(0).toUpperCase() + s.slice(1)}
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-8 text-aragon-silver text-sm">
          No hay envíos con este filtro.
        </div>
      )}
    </div>
  );
}
