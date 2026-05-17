import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { ChevronRight, AlertTriangle, Layers } from "lucide-react";
import {
  useGetFeaturedProducts,
  getGetFeaturedProductsQueryKey,
  useGetStoreStats,
  getGetStoreStatsQueryKey,
  useListProducts,
  getListProductsQueryKey,
} from "@workspace/api-client-react";

function FadeInSection({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"} ${className}`}
    >
      {children}
    </div>
  );
}

function SectionLabel({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-3 mb-3">
      <span className="w-2 h-2 bg-[#8b0000] block shrink-0" />
      <span className="font-mono text-[10px] text-[#8b0000] tracking-[0.25em] uppercase">{text}</span>
    </div>
  );
}

export default function Home() {
  const { data: featured } = useGetFeaturedProducts({ query: { queryKey: getGetFeaturedProductsQueryKey() } });
  const { data: stats } = useGetStoreStats({ query: { queryKey: getGetStoreStatsQueryKey() } });
  const { data: allProducts } = useListProducts({}, { query: { queryKey: getListProductsQueryKey({}) } });

  const heroImage = featured?.[0]?.imageUrl || "https://images.unsplash.com/photo-1503341338985-95571a3d8a14?auto=format&fit=crop&q=80&w=1400";
  const lifestyleProducts = allProducts?.filter(p => !p.featured).slice(0, 6) || [];

  return (
    <Layout>

      {/* ── HERO ── */}
      <section className="relative min-h-[92vh] flex items-end overflow-hidden">
        {/* Background image */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${heroImage})` }}
        />
        {/* Dark overlay layers */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-[#0a0a0a]/60" />

        {/* Decorative corner elements */}
        <div className="absolute top-6 left-6 w-12 h-12 border-l border-t border-[#8b0000]/50" />
        <div className="absolute top-6 right-6 w-12 h-12 border-r border-t border-[#8b0000]/30" />
        <div className="absolute bottom-6 right-6 w-12 h-12 border-r border-b border-[#8b0000]/30" />

        {/* Status indicators */}
        <div className="absolute top-6 right-16 flex flex-col items-end gap-1">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8b0000] animate-pulse" />
            <span className="font-mono text-[9px] text-[#5a5050] tracking-widest uppercase">SYSTEM ONLINE</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#3a3030]" />
            <span className="font-mono text-[9px] text-[#3a3030] tracking-widest uppercase">ENV: BELISTORE</span>
          </div>
        </div>

        {/* Hero content */}
        <div className="relative z-10 w-full max-w-screen-xl mx-auto px-6 md:px-12 pb-20 md:pb-28">
          <div className="font-mono text-[10px] text-[#8b0000] tracking-[0.3em] uppercase mb-6 flex items-center gap-2">
            <AlertTriangle className="w-3 h-3" />
            COLECCIÓN ACTIVA 2025
          </div>

          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl text-[#f0eae3] uppercase leading-[0.9] mb-4 max-w-2xl">
            IMPRESIÓN<br />
            <span className="text-[#8b0000]">DTF.</span>
          </h1>
          <h2 className="font-serif text-3xl md:text-5xl lg:text-6xl text-[#d4c9b8] uppercase leading-tight mb-8 max-w-2xl">
            DISEÑOS QUE<br />PERMANECEN.
          </h2>

          <p className="font-sans font-light text-[#7a7070] tracking-[0.15em] uppercase text-sm mb-10 max-w-sm">
            Prendas oscuras y claras. Impresión de alta definición. Estilo sin concesiones.
          </p>

          <div className="flex gap-4 flex-wrap">
            <Link href="/tienda" className="btn-horror inline-flex items-center gap-3 px-8 py-4 text-sm">
              VER COLECCIÓN
              <ChevronRight className="w-4 h-4" />
            </Link>
            <Link href="/tienda" className="btn-ghost inline-flex items-center gap-3 px-8 py-4 text-sm">
              CUSTOM DTF
            </Link>
          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <div className="w-full bg-[#0e0e0e] border-y border-[#1e1e1e] py-4 px-6">
        <div className="max-w-screen-xl mx-auto flex flex-wrap justify-between items-center gap-4">
          <div className="stat-item flex items-center gap-3">
            <span className="text-[#3a3030]">//</span>
            <span><span>{stats?.totalProducts || 0}</span> DISEÑOS DISPONIBLES</span>
          </div>
          <div className="w-px h-4 bg-[#1e1e1e] hidden md:block" />
          <div className="stat-item flex items-center gap-3">
            <span className="text-[#3a3030]">//</span>
            <span><span>{stats?.totalCategories || 0}</span> CATEGORÍAS</span>
          </div>
          <div className="w-px h-4 bg-[#1e1e1e] hidden md:block" />
          <div className="stat-item flex items-center gap-3">
            <span className="text-[#3a3030]">//</span>
            <span><span>{stats?.featuredCount || 0}</span> DESTACADOS</span>
          </div>
          <div className="w-px h-4 bg-[#1e1e1e] hidden md:block" />
          <div className="stat-item flex items-center gap-3">
            <span className="text-[#3a3030]">//</span>
            <span>IMPRESIÓN DTF <span>HD</span></span>
          </div>
        </div>
      </div>

      {/* ── FEATURED ── */}
      <section className="py-20 md:py-28 px-6 md:px-12 max-w-screen-xl mx-auto w-full">
        <FadeInSection>
          <SectionLabel text="// ARCHIVO :: DESTACADOS" />
          <div className="section-heading mb-14">
            <h2 className="font-serif text-3xl md:text-4xl text-[#f0eae3] uppercase tracking-widest whitespace-nowrap px-4">
              SELECCIÓN ACTIVA
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            {featured?.slice(0, 6).map((product, i) => (
              <FadeInSection key={product.id} delay={i * 80}>
                <Link href={`/producto/${product.id}`} className="block group product-card corner-bracket bg-[#111111]">
                  <div className="aspect-[4/5] overflow-hidden bg-[#161616] relative">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    {product.tags?.includes("limited") && (
                      <div className="absolute top-2 left-2 bg-[#8b0000] px-2 py-0.5">
                        <span className="font-mono text-[9px] text-[#f0eae3] tracking-widest uppercase">LIMITED</span>
                      </div>
                    )}
                  </div>
                  <div className="p-4 border-t border-[#1e1e1e]">
                    <div className="font-mono text-[9px] text-[#5a5050] tracking-widest uppercase mb-1">{product.category}</div>
                    <h3 className="font-serif text-[#f0eae3] tracking-wide uppercase text-sm mb-2 truncate">
                      {product.name}
                    </h3>
                    <div className="flex justify-between items-center">
                      <span className="text-[#8b0000] font-mono font-bold text-base">
                        ${product.price.toFixed(2)}
                      </span>
                      <div className="flex gap-1">
                        {product.sizes.slice(0, 3).map(s => (
                          <span key={s} className="font-mono text-[9px] text-[#3a3030] uppercase">{s}</span>
                        ))}
                        {product.sizes.length > 3 && <span className="font-mono text-[9px] text-[#3a3030]">+</span>}
                      </div>
                    </div>
                  </div>
                </Link>
              </FadeInSection>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link href="/tienda" className="btn-ghost inline-flex items-center gap-2 px-10 py-4 text-sm">
              VER TODO EL CATÁLOGO
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </FadeInSection>
      </section>

      {/* ── WHY DTF SECTION ── */}
      <section className="bg-[#0e0e0e] border-y border-[#1e1e1e] py-20 px-6 md:px-12">
        <FadeInSection className="max-w-screen-xl mx-auto">
          <SectionLabel text="// TECNOLOGÍA" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[#1e1e1e]">
            {[
              { icon: "01", title: "Impresión DTF HD", body: "Transferencia directa en película. Colores vivos sobre telas oscuras o claras. Lavado resistente hasta 50 ciclos." },
              { icon: "02", title: "Diseños Propios", body: "Arte original o custom. Sube tu diseño y lo convertimos en prenda. Sin mínimos de pedido." },
              { icon: "03", title: "Todas las Telas", body: "Algodón, polyester, mezclas. Prendas oscuras y claras. Los diseños brillan en cualquier base." },
            ].map(card => (
              <div key={card.icon} className="bg-[#0e0e0e] p-8 group">
                <div className="font-mono text-[#8b0000] text-2xl mb-6 opacity-60 group-hover:opacity-100 transition-opacity">
                  {card.icon}
                </div>
                <h3 className="font-serif text-[#f0eae3] uppercase tracking-wider text-base mb-3">{card.title}</h3>
                <p className="font-sans font-light text-[#5a5050] text-sm leading-relaxed">{card.body}</p>
              </div>
            ))}
          </div>
        </FadeInSection>
      </section>

      {/* ── LIFESTYLE GRID ── */}
      <section className="py-20 md:py-28 px-6 md:px-12 max-w-screen-xl mx-auto w-full">
        <FadeInSection>
          <SectionLabel text="// GALERÍA :: EN MOVIMIENTO" />
          <div className="flex justify-between items-end mb-10">
            <div className="section-heading flex-1 mr-6">
              <h2 className="font-serif text-3xl md:text-4xl text-[#f0eae3] uppercase tracking-widest whitespace-nowrap px-4">
                LA MARCA
              </h2>
            </div>
            <a href="#" className="shrink-0 font-mono text-[10px] text-[#5a5050] hover:text-[#d4c9b8] tracking-widest uppercase transition-colors flex items-center gap-1">
              <Layers className="w-3 h-3" />
              @BELISTORE
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-1">
            {lifestyleProducts.map((product, i) => (
              <Link key={product.id} href={`/producto/${product.id}`} className="aspect-square bg-[#111111] relative group overflow-hidden block">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-80 group-hover:opacity-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-400">
                  <div className="font-serif text-[#f0eae3] text-xs tracking-wider uppercase truncate">{product.name}</div>
                  <div className="font-mono text-[#8b0000] text-xs">${product.price.toFixed(2)}</div>
                </div>
                <div className="absolute top-2 right-2 font-mono text-[9px] text-[#3a3030] opacity-0 group-hover:opacity-100 transition-opacity">
                  {String(i + 1).padStart(2, "0")}
                </div>
              </Link>
            ))}
          </div>
        </FadeInSection>
      </section>

    </Layout>
  );
}
