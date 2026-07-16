"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@aragon/lib/supabase/client";
import { Logo, Button, Input } from "@aragon/ui";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    // supabase-js auto-detecta el fragment #access_token=...&type=recovery al montar
    // y crea la sesión por su cuenta. Nos suscribimos al evento y también consultamos
    // getSession por si el hash ya se procesó antes de que este componente montara.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") {
        setReady(true);
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setReady(true);
        return;
      }
      // Fallback: si el auto-detect no funcionó, intentamos manualmente con el hash.
      const hash = window.location.hash.replace(/^#/, "");
      const params = new URLSearchParams(hash);
      const access_token = params.get("access_token");
      const refresh_token = params.get("refresh_token");
      if (!access_token || !refresh_token) {
        setError(
          "Link de recuperación inválido o vencido. Solicita uno nuevo desde Supabase."
        );
        return;
      }
      supabase.auth
        .setSession({ access_token, refresh_token })
        .then(({ error }) => {
          if (error) setError(error.message);
          else setReady(true);
        });
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (password !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setLoading(true);
    const { error: updErr } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (updErr) {
      setError(updErr.message);
      return;
    }
    setDone(true);
    setTimeout(() => router.replace("/"), 1500);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-aragon-blue via-[#0d2d54] to-[#112d4e] flex items-center justify-center px-4">
      <div className="relative w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <Logo variant="dark" size="lg" />
          <p className="mt-4 text-white/50 text-sm font-body tracking-wide text-center">
            Recuperación de contraseña
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-2xl shadow-black/20 p-8">
          <div className="text-center mb-6">
            <h1 className="font-heading font-extrabold text-xl uppercase tracking-wide text-aragon-blue">
              Nueva contraseña
            </h1>
            {ready && !done && (
              <p className="text-aragon-silver text-sm mt-1">
                Define tu nueva contraseña para el panel.
              </p>
            )}
          </div>

          {error && (
            <div className="bg-aragon-red/10 border border-aragon-red/20 rounded-md px-4 py-3 mb-4">
              <p className="text-sm text-aragon-red font-medium">{error}</p>
            </div>
          )}

          {done ? (
            <p className="text-center text-aragon-green text-sm">
              Contraseña actualizada. Redirigiendo…
            </p>
          ) : !ready && !error ? (
            <p className="text-center text-aragon-silver text-sm">
              Validando link…
            </p>
          ) : ready ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Nueva contraseña"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
              />
              <Input
                label="Confirmar contraseña"
                type="password"
                placeholder="••••••••"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                autoComplete="new-password"
              />
              <Button
                type="submit"
                loading={loading}
                className="w-full"
                size="lg"
              >
                Guardar contraseña
              </Button>
            </form>
          ) : null}
        </div>
      </div>
    </div>
  );
}
