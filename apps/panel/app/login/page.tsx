"use client";

import { useState, FormEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@aragon/lib/supabase/client";
import { useAuth } from "@/components/auth/AuthProvider";
import { Logo } from "@aragon/ui";
import { Button } from "@aragon/ui";
import { Input } from "@aragon/ui";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  // If already authenticated, redirect to dashboard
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

  // Show loading state while checking existing session
  if (authLoading) {
    return (
      <div className="min-h-screen bg-aragon-blue flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Logo variant="dark" size="lg" />
          <svg
            className="animate-spin h-5 w-5 text-white/50"
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-aragon-blue via-[#0d2d54] to-[#112d4e] flex items-center justify-center px-4">
      {/* Subtle decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-white/[0.02] rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-white/[0.02] rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo and tagline */}
        <div className="flex flex-col items-center mb-8">
          <Logo variant="dark" size="lg" />
          <p className="mt-4 text-white/50 text-sm font-body tracking-wide text-center">
            Transportamos confianza, entregamos soluciones.
          </p>
        </div>

        {/* Login card */}
        <div className="bg-white rounded-xl shadow-2xl shadow-black/20 p-8">
          <div className="text-center mb-6">
            <h1 className="font-heading font-extrabold text-xl uppercase tracking-wide text-aragon-blue">
              Iniciar Sesión
            </h1>
            <p className="text-aragon-silver text-sm mt-1">
              Accede al cotizador de Aragón Logistics
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Correo electrónico"
              type="email"
              placeholder="tu@empresa.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              icon={
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              }
            />

            <Input
              label="Contraseña"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              icon={
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              }
            />

            {error && (
              <div className="bg-aragon-red/10 border border-aragon-red/20 rounded-md px-4 py-3">
                <p className="text-sm text-aragon-red font-medium">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              loading={loading}
              className="w-full"
              size="lg"
            >
              Entrar
            </Button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-white/30 text-xs mt-8 font-body">
          &copy; {new Date().getFullYear()} Aragón Logistics. Todos los derechos
          reservados.
        </p>
      </div>
    </div>
  );
}
