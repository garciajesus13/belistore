import { ReactNode } from "react";
import { Link } from "wouter";
import { ShoppingCart } from "lucide-react";
import { useGetCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/session";

export function Layout({ children }: { children: ReactNode }) {
  const sessionId = getSessionId();
  const { data: cart } = useGetCart(
    { sessionId },
    { query: { enabled: !!sessionId, queryKey: getGetCartQueryKey({ sessionId }) } }
  );

  const cartItemCount = cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;

  return (
    <div className="min-h-[100dvh] flex flex-col w-full">
      <header className="sticky top-0 z-50 bg-[#0d0d0d] border-b border-[#2a2a2a] py-4 px-6 md:px-12 flex justify-between items-center">
        <Link href="/" className="font-serif tracking-cinzel text-xl text-[#f0eae3] uppercase hover:opacity-80 transition-opacity">
          Estilo Inmortal
        </Link>
        <div className="flex items-center gap-6">
          <nav className="hidden md:flex gap-6">
            <Link href="/tienda" className="text-sm tracking-widest text-[#e8e0d5] hover:text-[#8b0000] transition-colors">
              TIENDA
            </Link>
            <Link href="/tienda" className="text-sm tracking-widest text-[#e8e0d5] hover:text-[#8b0000] transition-colors">
              CUSTOM
            </Link>
            <Link href="/" className="text-sm tracking-widest text-[#e8e0d5] hover:text-[#8b0000] transition-colors">
              CONTACTO
            </Link>
          </nav>
          <Link href="/carrito" className="flex items-center gap-2 hover:text-[#8b0000] transition-colors">
            <ShoppingCart className="w-5 h-5" />
            <span className="text-sm font-sans">{cartItemCount}</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 w-full flex flex-col">
        {children}
      </main>

      <footer className="bg-[#0d0d0d] border-t border-[#2a2a2a] py-12 px-6 md:px-12 mt-auto">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="font-serif tracking-cinzel text-[#f0eae3] text-lg uppercase">
            Estilo Inmortal
          </div>
          <div className="flex gap-6 text-[#6b6b6b] text-sm">
            <Link href="/tienda" className="hover:text-[#e8e0d5] transition-colors">Tienda</Link>
            <Link href="/tienda" className="hover:text-[#e8e0d5] transition-colors">Custom</Link>
            <Link href="/" className="hover:text-[#e8e0d5] transition-colors">Contacto</Link>
            <Link href="/" className="hover:text-[#e8e0d5] transition-colors">Política de privacidad</Link>
          </div>
        </div>
        <div className="mt-12 text-center text-xs text-[#6b6b6b]">
          &copy; {new Date().getFullYear()} Estilo Inmortal. Todos los derechos reservados.
        </div>
      </footer>
    </div>
  );
}
