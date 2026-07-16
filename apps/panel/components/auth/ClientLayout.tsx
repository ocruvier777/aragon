"use client";

import { usePathname } from "next/navigation";
import ProtectedRoute from "./ProtectedRoute";

interface ClientLayoutProps {
  children: React.ReactNode;
}

const PUBLIC_ROUTES = ["/login", "/reset-password"];

export default function ClientLayout({ children }: ClientLayoutProps) {
  const pathname = usePathname();

  if (PUBLIC_ROUTES.includes(pathname)) {
    return <>{children}</>;
  }

  return <ProtectedRoute>{children}</ProtectedRoute>;
}
