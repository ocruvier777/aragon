import { PosicionMock } from "@aragon/lib/types";

interface VehicleInfoProps {
  posicion: PosicionMock;
  motorOn?: boolean;
}

export default function VehicleInfo({ posicion, motorOn = true }: VehicleInfoProps) {
  const enMovimiento = posicion.velocidad > 0;

  return (
    <div className="flex items-center gap-3 p-3 bg-aragon-silver-light/20 rounded-lg">
      <div
        className={`w-3 h-3 rounded-full ${enMovimiento ? "bg-aragon-green animate-pulse" : "bg-aragon-amber"}`}
      />
      <div className="text-sm">
        {enMovimiento ? (
          <p>
            <span className="font-semibold">En movimiento</span> — {posicion.velocidad} km/h
          </p>
        ) : (
          <p>
            <span className="font-semibold">Unidad detenida</span>
            {motorOn === false && " — Motor apagado"}
          </p>
        )}
        <p className="text-aragon-silver text-xs mt-0.5">{posicion.direccion}</p>
      </div>
    </div>
  );
}
