import { getDracoSession, invalidateSession } from "./session";

export interface DracoUnit {
  id: number;
  movil_id: string;
  eco: string;
  placas: string;
  fecha: string;
  hora: string;
  lat: string;
  lng: string;
  spd: string;
  ubi: string;
  bateria: string;
  odom: string;
  conductor: string;
  fecha_equipo: string;
  signal_strength: string;
  title: string;
  icon: string;
  iconoahora: string;
  temp1: string;
  temp2: string;
  temp3: string;
}

interface DracoPositionsResponse {
  locations: DracoUnit[];
}

const DRACO_CLIENT_ID = process.env.DRACO_CLIENT_ID || "654";
const FETCH_TIMEOUT = 10_000;

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeout = FETCH_TIMEOUT
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
      cache: "no-store",
    });
  } finally {
    clearTimeout(timer);
  }
}

const DRACO_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
  Accept: "application/json, text/plain, */*",
  "X-Requested-With": "XMLHttpRequest",
};

function isUnauthenticated(res: Response, body?: unknown): boolean {
  if (res.status === 301 || res.status === 302 || res.status === 401) return true;
  if (body && typeof body === "object" && "message" in (body as Record<string, unknown>)) {
    return (body as Record<string, string>).message === "Unauthenticated.";
  }
  return false;
}

async function dracoFetch<T>(url: string): Promise<T> {
  const cookies = await getDracoSession();
  const res = await fetchWithTimeout(url, {
    headers: { Cookie: cookies, ...DRACO_HEADERS },
    redirect: "manual",
  });

  const body = await res.json();

  if (isUnauthenticated(res, body)) {
    console.log("[DRACO] Session expired, re-authenticating...");
    invalidateSession();
    const freshCookies = await getDracoSession();
    const retryRes = await fetchWithTimeout(url, {
      headers: { Cookie: freshCookies, ...DRACO_HEADERS },
      redirect: "manual",
    });
    return retryRes.json();
  }

  return body;
}

// Rate-limit cache: one response per 15 seconds
let positionsCache: { data: DracoUnit[]; ts: number } | null = null;
const CACHE_TTL = 15_000;

export async function getAllPositions(): Promise<DracoUnit[]> {
  if (positionsCache && Date.now() - positionsCache.ts < CACHE_TTL) {
    return positionsCache.data;
  }

  const data = await dracoFetch<DracoPositionsResponse>(
    `https://draco-kosmos.com/getallpositions?cliente=${DRACO_CLIENT_ID}`
  );

  const locations = data.locations ?? [];
  positionsCache = { data: locations, ts: Date.now() };
  return locations;
}

export async function getUnitPosition(
  movilId: string
): Promise<DracoUnit | null> {
  const locations = await getAllPositions();
  return locations.find((u) => u.movil_id === movilId) ?? null;
}
