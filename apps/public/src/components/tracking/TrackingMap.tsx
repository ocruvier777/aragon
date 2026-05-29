"use client";

import dynamic from "next/dynamic";

interface TrackingMapProps {
  lat: number;
  lon: number;
  velocidad?: number;
  direccion?: string;
  motorOn?: boolean;
}

const MapInner = dynamic(() => import("./MapInner"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[300px] md:h-[400px] bg-aragon-silver-light/30 rounded-lg flex items-center justify-center">
      <span className="text-aragon-silver text-sm">Cargando mapa...</span>
    </div>
  ),
});

export default function TrackingMap(props: TrackingMapProps) {
  return <MapInner {...props} />;
}
