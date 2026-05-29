export default function Footer() {
  return (
    <footer className="bg-aragon-blue text-white mt-auto">
      <div className="max-w-5xl mx-auto px-4 py-6 text-center">
        <p className="font-heading font-bold text-xs uppercase tracking-widest text-white/70 mb-1">
          Transportamos confianza, entregamos soluciones.
        </p>
        <p className="text-xs text-white/50">
          &copy; {new Date().getFullYear()} Transportes Aragón. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
