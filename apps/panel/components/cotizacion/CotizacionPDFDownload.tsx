"use client";

import { useState } from "react";
import { pdf } from "@react-pdf/renderer";
import { CotizacionPDFDocument } from "@/lib/pdf/cotizacion-template";
import type { Cotizacion } from "@aragon/lib/types";

interface CotizacionPDFDownloadProps {
  cotizacion: Cotizacion;
}

export default function CotizacionPDFDownload({
  cotizacion,
}: CotizacionPDFDownloadProps) {
  const [loading, setLoading] = useState(false);

  async function handleDownload() {
    setLoading(true);
    try {
      const blob = await pdf(
        <CotizacionPDFDocument cotizacion={cotizacion} />
      ).toBlob();

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Cotizacion_${cotizacion.folio.replace(/\//g, "-")}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Error generando PDF:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleDownload}
      disabled={loading}
      className="inline-flex items-center gap-2 rounded-md bg-aragon-blue px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-aragon-blue/90 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {/* Download icon */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </svg>
      {loading ? "Generando PDF..." : "Descargar PDF"}
    </button>
  );
}
