import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingBag, Menu } from "lucide-react";
import { useGetCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/session";
import { useState } from "react";

export function Layout({ children }: { children: ReactNode }) {
  const sessionId = getSessionId();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: cart } = useGetCart(
    { sessionId },
    { query: { enabled: !!sessionId, queryKey: getGetCartQueryKey({ sessionId }) } }
  );

  const cartCount = cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;

  const navLinks = [
    { href: "/tienda", label: "Tienda" },
    { href: "/tienda", label: "Custom" },
    { href: "/", label: "Contacto" },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col w-full">

      {/* ── Top warning strip ── */}
      <div className="w-full bg-[#8b0000] py-1 px-6 flex justify-center">
        <span className="font-mono text-[10px] tracking-[0.3em] text-[#f0eae3] uppercase opacity-90">
          BELISTORE // IMPRESIÓN DTF // ENVÍOS A TODO EL PAÍS
        </span>
      </div>

      {/* ── Main header ── */}
      <header className="sticky top-0 z-50 bg-[#0c0c0c] border-b border-[#1e1e1e]">
        <div className="max-w-screen-xl mx-auto px-4 md:px-8 py-3 flex justify-between items-center">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-7 h-7 border border-[#8b0000] flex items-center justify-center">
              <span className="text-[#8b0000] font-mono text-[10px] font-bold leading-none">B</span>
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-serif text-lg text-[#f0eae3] tracking-[0.25em] uppercase group-hover:text-white transition-colors">
                BELISTORE
              </span>
              <span className="font-mono text-[9px] text-[#5a5050] tracking-[0.15em] uppercase">
                DTF PRINT WEAR
              </span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link
                key={link.label}
                href={link.href}
                className={`px-4 py-2 font-sans text-xs tracking-[0.2em] uppercase transition-colors duration-200 ${
                  location === link.href
                    ? "text-[#f0eae3] bg-[#1a1212]"
                    : "text-[#7a7070] hover:text-[#d4c9b8]"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Cart + mobile menu */}
          <div className="flex items-center gap-4">
            <Link href="/carrito" className="relative flex items-center gap-2 text-[#7a7070] hover:text-[#f0eae3] transition-colors group">
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 w-4 h-4 bg-[#8b0000] text-[#f0eae3] text-[9px] flex items-center justify-center font-mono">
                  {cartCount}
                </span>
              )}
              <span className="hidden md:block font-mono text-xs tracking-widest">
                [{cartCount.toString().padStart(2, "0")}]
              </span>
            </Link>
            <button
              className="md:hidden text-[#7a7070] hover:text-[#d4c9b8]"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[#1e1e1e] bg-[#0c0c0c]">
            {navLinks.map(link => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block px-6 py-3 font-sans text-xs tracking-[0.2em] uppercase text-[#7a7070] hover:text-[#d4c9b8] border-b border-[#1a1a1a] transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1 w-full flex flex-col">
        {children}
      </main>

      {/* ── Footer ── */}
      <footer className="bg-[#0c0c0c] border-t border-[#1e1e1e] mt-auto">
        <div className="max-w-screen-xl mx-auto px-6 md:px-12 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
            <div>
              <div className="font-serif text-[#f0eae3] text-lg tracking-[0.25em] uppercase mb-2">BELISTORE</div>
              <div className="font-mono text-[10px] text-[#5a5050] tracking-widest uppercase mb-4">DTF Print Wear</div>
              <p className="text-[#5a5050] text-xs leading-relaxed font-sans">
                Impresión de alta calidad sobre prendas oscuras y claras. Diseños que permanecen.
              </p>
            </div>
            <div>
              <div className="font-mono text-[10px] text-[#8b0000] tracking-[0.2em] uppercase mb-4">// NAVEGACIÓN</div>
              <div className="flex flex-col gap-2">
                {navLinks.map(link => (
                  <Link key={link.label} href={link.href} className="text-[#5a5050] text-xs uppercase tracking-widest hover:text-[#d4c9b8] transition-colors font-sans">
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] text-[#8b0000] tracking-[0.2em] uppercase mb-4">// LEGAL</div>
              <div className="flex flex-col gap-2">
                <Link href="/" className="text-[#5a5050] text-xs uppercase tracking-widest hover:text-[#d4c9b8] transition-colors font-sans">
                  Política de privacidad
                </Link>
                <Link href="/" className="text-[#5a5050] text-xs uppercase tracking-widest hover:text-[#d4c9b8] transition-colors font-sans">
                  Términos de uso
                </Link>
              </div>
            </div>
          </div>

          <div className="border-t border-[#1a1a1a] pt-6 flex justify-between items-center">
            <span className="font-mono text-[10px] text-[#3a3030] tracking-widest uppercase">
              &copy; {new Date().getFullYear()} BELISTORE
            </span>
            <span className="font-mono text-[10px] text-[#3a3030] tracking-widest uppercase">
              SYS_BUILD v2.0
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
