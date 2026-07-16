"use client";

import { Logo } from "@aragon/ui";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";

const navItems = [
  { href: "/cotizador", label: "Cotizaciones" },
  { href: "/cotizador/tarifario", label: "Tarifario" },
  { href: "/cotizador/clientes", label: "Clientes" },
  { href: "/admin", label: "Envíos" },
  { href: "/admin/operadores", label: "Operadores" },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();

  async function handleSignOut() {
    await signOut();
    router.replace("/login");
  }

  return (
    <header className="bg-aragon-blue">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/">
          <Logo variant="dark" size="sm" />
        </Link>
        <nav className="flex items-center gap-1">
          {navItems.map((item) => {
            const isActive =
              item.href === "/cotizador"
                ? pathname === "/cotizador" ||
                  pathname.startsWith("/cotizador/cotizaciones")
                : item.href === "/admin"
                  ? pathname === "/admin" ||
                    pathname.startsWith("/admin/envios")
                  : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 rounded text-sm font-body font-medium transition-colors
                  ${isActive
                    ? "bg-white/20 text-white"
                    : "text-white/70 hover:text-white hover:bg-white/10"
                  }`}
              >
                {item.label}
              </Link>
            );
          })}

          {user && (
            <>
              <span className="mx-2 w-px h-5 bg-white/20" />
              <span className="text-white/50 text-xs font-body truncate max-w-[160px]">
                {user.email}
              </span>
              <button
                onClick={handleSignOut}
                className="px-3 py-1.5 rounded text-sm font-body font-medium text-white/70 hover:text-white hover:bg-white/10 transition-colors"
              >
                Cerrar sesión
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
