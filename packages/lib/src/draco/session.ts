interface DracoSession {
  cookies: string;
  expiresAt: number;
}

let cachedSession: DracoSession | null = null;

const BROWSER_HEADERS: Record<string, string> = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
};

function extractCookies(res: Response): string {
  // getSetCookie() may be empty when Next.js patches fetch,
  // so fall back to get('set-cookie') and split manually
  const fromMethod = res.headers.getSetCookie?.();
  if (fromMethod && fromMethod.length > 0) {
    return fromMethod.map((c) => c.split(";")[0]).join("; ");
  }

  const raw = res.headers.get("set-cookie");
  if (!raw) return "";

  // Split combined header on boundaries: ", <name>=" where name is a typical cookie name
  const parts = raw.split(/,\s*(?=[A-Za-z_-]+=)/);
  return parts.map((c) => c.split(";")[0].trim()).join("; ");
}

function mergeCookies(...parts: string[]): string {
  const map = new Map<string, string>();
  for (const part of parts) {
    for (const pair of part.split("; ").filter(Boolean)) {
      const eqIdx = pair.indexOf("=");
      const key = eqIdx > -1 ? pair.substring(0, eqIdx) : pair;
      map.set(key, pair);
    }
  }
  return [...map.values()].join("; ");
}

async function login(): Promise<string> {
  // 1. GET root page to get CSRF token + initial cookies
  const loginPageRes = await fetch("https://draco-kosmos.com/", {
    headers: BROWSER_HEADERS,
    cache: "no-store",
  });
  const html = await loginPageRes.text();

  const csrfMatch = html.match(/name="_token"\s+value="([^"]+)"/);
  if (!csrfMatch) {
    throw new Error(
      "No se encontró el CSRF token en la página de login de Draco"
    );
  }
  const csrfToken = csrfMatch[1];
  let cookies = extractCookies(loginPageRes);
  // 2. POST login
  const loginRes = await fetch("https://draco-kosmos.com/login", {
    method: "POST",
    headers: {
      ...BROWSER_HEADERS,
      "Content-Type": "application/x-www-form-urlencoded",
      Cookie: cookies,
      Referer: "https://draco-kosmos.com/",
    },
    body: new URLSearchParams({
      _token: csrfToken,
      email: process.env.DRACO_EMAIL!,
      password: process.env.DRACO_PASSWORD!,
    }),
    redirect: "manual",
    cache: "no-store",
  });

  cookies = mergeCookies(cookies, extractCookies(loginRes));

  if (loginRes.headers.get("location") !== "https://draco-kosmos.com/home") {
    throw new Error(
      `Login a Draco falló: redirect a ${loginRes.headers.get("location")} en lugar de /home`
    );
  }

  // 3. Follow redirect to /home to complete session establishment
  const homeRes = await fetch("https://draco-kosmos.com/home", {
    headers: { ...BROWSER_HEADERS, Cookie: cookies },
    redirect: "manual",
    cache: "no-store",
  });

  cookies = mergeCookies(cookies, extractCookies(homeRes));

  if (!cookies) {
    throw new Error("Login a Draco no devolvió cookies de sesión");
  }

  return cookies;
}

export async function getDracoSession(): Promise<string> {
  if (cachedSession && Date.now() < cachedSession.expiresAt) {
    return cachedSession.cookies;
  }

  let cookies: string;
  try {
    cookies = await login();
  } catch (err) {
    console.error("Draco login falló, reintentando:", err);
    cookies = await login();
  }

  cachedSession = {
    cookies,
    expiresAt: Date.now() + 30 * 60 * 1000,
  };

  return cookies;
}

export function invalidateSession() {
  cachedSession = null;
}
