import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingCart, Menu, X, Terminal, Cpu } from "lucide-react";
import { useGetCart } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/session";
import { Button } from "@/components/ui/button";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const sessionId = getSessionId();
  
  const { data: cart } = useGetCart({ sessionId }, { 
    query: { 
      queryKey: ["cart", sessionId],
      enabled: !!sessionId 
    } 
  });

  const cartItemCount = cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;

  useEffect(() => {
    // Force dark mode
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <div className="min-h-[100dvh] flex flex-col w-full overflow-x-hidden">
      {/* HUD Header */}
      <header className="sticky top-0 z-50 w-full border-b border-primary/30 bg-background/90 backdrop-blur-md">
        <div className="absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-50"></div>
        
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2 group">
              <Terminal className="w-6 h-6 text-primary group-hover:text-secondary transition-colors" />
              <span className="font-serif font-bold text-xl tracking-widest text-primary group-hover:text-secondary transition-colors glitch-text" data-text="VOID">
                VOID<span className="text-muted-foreground text-sm tracking-normal">_MERCH</span>
              </span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm uppercase tracking-wider">
            <Link href="/" className={`hover:text-primary transition-colors ${location === "/" ? "text-primary border-b border-primary" : "text-muted-foreground"}`}>
              [ SYS_HOME ]
            </Link>
            <Link href="/shop" className={`hover:text-primary transition-colors ${location === "/shop" ? "text-primary border-b border-primary" : "text-muted-foreground"}`}>
              [ ARMORY ]
            </Link>
            <Link href="/cart" className="flex items-center gap-2 hover:text-primary transition-colors text-muted-foreground">
              <ShoppingCart className="w-4 h-4" />
              <span>[ INVENTORY: {cartItemCount} ]</span>
            </Link>
          </nav>

          {/* Mobile Nav Toggle */}
          <button 
            className="md:hidden text-primary p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Nav Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-16 left-0 w-full bg-background border-b border-primary/30 hud-border py-4 px-4 flex flex-col gap-4">
            <Link href="/" onClick={() => setMobileMenuOpen(false)} className="text-primary hover:text-secondary py-2 border-b border-muted">
              [ SYS_HOME ]
            </Link>
            <Link href="/shop" onClick={() => setMobileMenuOpen(false)} className="text-primary hover:text-secondary py-2 border-b border-muted">
              [ ARMORY ]
            </Link>
            <Link href="/cart" onClick={() => setMobileMenuOpen(false)} className="text-primary hover:text-secondary py-2 flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" />
              <span>[ INVENTORY: {cartItemCount} ]</span>
            </Link>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full container mx-auto px-4 py-8">
        {children}
      </main>

      {/* HUD Footer */}
      <footer className="border-t border-primary/30 bg-background/90 py-8 mt-auto relative overflow-hidden">
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-full bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiNmZmYiLz48cmVjdCB3aWR0aD0iMiIgaGVpZ2h0PSIyIiBmaWxsPSIjMDAwIi8+PC9zdmc+')]"></div>
        </div>
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground uppercase tracking-widest">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4" />
            <span>SYSTEM_ONLINE // VOID_MERCH_V1.0</span>
          </div>
          <div>
            <p>&copy; {new Date().getFullYear()} VOID CORPORATION. ALL RIGHTS RESERVED.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
