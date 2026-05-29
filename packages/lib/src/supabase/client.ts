import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

/**
 * Singleton del cliente de navegador (ssr). Comparte cookies con el middleware
 * y los server clients, de modo que la sesión iniciada desde el cliente queda
 * disponible para la protección server-side.
 */
export const supabase = createClient();
