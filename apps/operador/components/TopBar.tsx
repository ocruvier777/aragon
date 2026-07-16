"use client";

import { useRouter } from "next/navigation";
import { Logo } from "@aragon/ui";
import { useAuth } from "@/components/auth/AuthProvider";

export default function TopBar() {
  const router = useRouter();
  const { user, signOut } = useAuth();

  async function handleSignOut() {
    await signOut();
    router.replace("/login");
  }

  return (
    <header className="bg-aragon-blue sticky top-0 z-20">
      <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
        <Logo variant="dark" size="sm" />
        <div className="flex items-center gap-2">
          <span className="text-white/50 text-xs truncate max-w-[120px]">
            {user?.email}
          </span>
          <button
            onClick={handleSignOut}
            className="text-white/70 hover:text-white text-xs px-2 py-1 rounded hover:bg-white/10 transition-colors"
          >
            Salir
          </button>
        </div>
      </div>
    </header>
  );
}
