export interface FleetUnit {
  nombre: string;
  eco: string;
  placas: string;
  movil_id: string;
  draco_id: number;
  propietario: string;
}

export const FLEET_UNITS: FleetUnit[] = [
  {
    nombre: "NP300-01",
    eco: "LH36357",
    placas: "LH-36-357",
    movil_id: "1880053564",
    draco_id: 21677,
    propietario: "Oscar",
  },
  {
    nombre: "NP300-02",
    eco: "KU4762A",
    placas: "KU4762A",
    movil_id: "1880051134",
    draco_id: 20011,
    propietario: "Honorio",
  },
  {
    nombre: "NP300-03",
    eco: "LG93143",
    placas: "LG93143",
    movil_id: "1880026289",
    draco_id: 15735,
    propietario: "Honorio",
  },
  {
    nombre: "NP300-04",
    eco: "KV4251A",
    placas: "KV4251A",
    movil_id: "008904047",
    draco_id: 2437,
    propietario: "Guero",
  },
];

export function findUnitByMovilId(movilId: string): FleetUnit | undefined {
  return FLEET_UNITS.find((u) => u.movil_id === movilId);
}

export function findUnitByNombre(nombre: string): FleetUnit | undefined {
  return FLEET_UNITS.find((u) => u.nombre === nombre);
}
