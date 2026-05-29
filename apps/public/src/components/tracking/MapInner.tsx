"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface MapInnerProps {
  lat: number;
  lon: number;
  velocidad?: number;
  direccion?: string;
  motorOn?: boolean;
}

export default function MapInner({
  lat,
  lon,
  velocidad,
  direccion,
  motorOn,
}: MapInnerProps) {
  useEffect(() => {
    delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
      iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
      shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
    });
  }, []);

  return (
    <div className="w-full h-[300px] md:h-[400px] rounded-lg overflow-hidden border border-aragon-silver-light">
      <MapContainer
        center={[lat, lon]}
        zoom={12}
        className="w-full h-full"
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[lat, lon]}>
          <Popup>
            <div className="text-xs space-y-1">
              {velocidad !== undefined && (
                <p><strong>Velocidad:</strong> {velocidad} km/h</p>
              )}
              {direccion && <p><strong>Ubicación:</strong> {direccion}</p>}
              {motorOn !== undefined && (
                <p><strong>Motor:</strong> {motorOn ? "Encendido" : "Apagado"}</p>
              )}
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
