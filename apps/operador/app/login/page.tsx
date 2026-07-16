"use client";

import { useState, FormEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@aragon/lib/supabase/client";
import { useAuth } from "@/components/auth/AuthProvider";
import { Logo, Button, Input } from "@aragon/ui";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && user) {
      router.replace("/");
    }
  }, [user, authLoading, router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(
        authError.message === "Invalid login credentials"
          ? "Credenciales inválidas. Verifica tu correo y contraseña."
          : authError.message
      );
      setLoading(false);
      return;
    }

    router.replace("/");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-aragon-blue via-[#0d2d54] to-[#112d4e] flex items-center justify-center px-4">
      <div className="relative w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <Logo variant="dark" size="lg" />
          <p className="mt-4 text-white/50 text-sm font-body tracking-wide text-center">
            App de operadores
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-2xl shadow-black/20 p-6">
          <div className="text-center mb-6">
            <h1 className="font-heading font-extrabold text-lg uppercase tracking-wide text-aragon-blue">
              Iniciar Sesión
            </h1>
            <p className="text-aragon-silver text-sm mt-1">
              Accede para ver tus viajes
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Correo electrónico"
              type="email"
              placeholder="operador@aragon.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              inputMode="email"
            />

            <Input
              label="Contraseña"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />

            {error && (
              <div className="bg-aragon-red/10 border border-aragon-red/20 rounded-md px-4 py-3">
                <p className="text-sm text-aragon-red font-medium">{error}</p>
              </div>
            )}

            <Button type="submit" loading={loading} className="w-full" size="lg">
              Entrar
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
