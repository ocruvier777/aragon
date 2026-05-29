import { Logo } from "@aragon/ui";
import Link from "next/link";

interface HeaderProps {
  guia?: string;
  admin?: boolean;
}

export default function Header({ guia, admin }: HeaderProps) {
  return (
    <header className="bg-aragon-blue">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/">
          <Logo variant="dark" size="sm" />
        </Link>
        <div className="flex items-center gap-3 text-white text-sm">
          {guia && (
            <span className="font-body font-semibold bg-white/10 px-3 py-1 rounded">
              {guia}
            </span>
          )}
          {admin && (
            <span className="font-body font-medium">Panel de Administración</span>
          )}
        </div>
      </div>
    </header>
  );
}
