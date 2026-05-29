"use client";

import { usePathname } from "next/navigation";
import ProtectedRoute from "./ProtectedRoute";

interface ClientLayoutProps {
  children: React.ReactNode;
}

export default function ClientLayout({ children }: ClientLayoutProps) {
  const pathname = usePathname();

  // Login page should be accessible without authentication
  if (pathname === "/login") {
    return <>{children}</>;
  }

  // All other pages are protected
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
