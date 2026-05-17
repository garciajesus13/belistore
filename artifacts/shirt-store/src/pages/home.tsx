import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { 
  useGetFeaturedProducts, 
  getGetFeaturedProductsQueryKey,
  useGetStoreStats,
  getGetStoreStatsQueryKey,
  useListProducts,
  getListProductsQueryKey
} from "@workspace/api-client-react";

function FadeInSection({ children, className = "" }: { children: React.ReactNode, className?: string }) {
  const [isVisible, setVisible] = useState(false);
  const domRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setVisible(true);
        }
      });
    }, { threshold: 0.1 });
    
    const current = domRef.current;
    if (current) observer.observe(current);
    return () => {
      if (current) observer.unobserve(current);
    };
  }, []);

  return (
    <div
      ref={domRef}
      className={`transition-opacity duration-[1500ms] ease-out ${isVisible ? 'opacity-100' : 'opacity-0'} ${className}`}
    >
      {children}
    </div>
  );
}

export default function Home() {
  const { data: featured } = useGetFeaturedProducts({ query: { queryKey: getGetFeaturedProductsQueryKey() } });
  const { data: stats } = useGetStoreStats({ query: { queryKey: getGetStoreStatsQueryKey() } });
  const { data: allProducts } = useListProducts({}, { query: { queryKey: getListProductsQueryKey({}) } });

  const heroImage = featured?.[0]?.imageUrl || "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&q=80&w=1000";
  
  const lifestyleImages = allProducts?.filter(p => !p.featured).slice(0, 3).map(p => p.imageUrl) || [];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40 mix-blend-luminosity"
          style={{ backgroundImage: `url(${heroImage})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d0d] via-transparent to-[#0d0d0d] opacity-90" />
        
        <div className="relative z-10 flex flex-col items-center text-center px-4">
          <h1 className="font-serif tracking-cinzel text-5xl md:text-7xl lg:text-8xl text-[#f0eae3] uppercase mb-4 leading-none">
            IMPRESIÓN DTF.<br/>
            ESTILO INMORTAL.
          </h1>
          <p className="text-[#e8e0d5] font-sans font-light tracking-widest uppercase mb-12 text-sm md:text-base">
            Prendas para los que permanecen.
          </p>
          <Link 
            href="/tienda" 
            className="border border-[#8b0000] text-[#f0eae3] px-10 py-4 uppercase tracking-widest text-sm hover:bg-[#8b0000] hover:text-[#f0eae3] transition-colors duration-500"
          >
            VER DISEÑOS
          </Link>
        </div>
      </section>

      {/* Stats Bar */}
      <div className="w-full border-y border-[#2a2a2a] bg-[#111111] py-4">
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center text-xs md:text-sm text-[#6b6b6b] uppercase tracking-widest">
          <span>{stats?.totalProducts || 0} DISEÑOS</span>
          <span>{stats?.totalCategories || 0} CATEGORÍAS</span>
          <span>IMPRESIÓN DTF</span>
        </div>
      </div>

      {/* Featured Products */}
      <section className="py-24 px-6 md:px-12 max-w-7xl mx-auto w-full">
        <FadeInSection>
          <h2 className="font-serif tracking-cinzel text-3xl text-[#f0eae3] text-center mb-16 uppercase">
            SELECCIÓN
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10">
            {featured?.slice(0, 6).map((product) => (
              <Link key={product.id} href={`/producto/${product.id}`} className="block group product-card-hover bg-[#111111] pb-6">
                <div className="aspect-[4/5] overflow-hidden bg-[#1a1a1a] mb-4">
                  <img 
                    src={product.imageUrl} 
                    alt={product.name}
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
                  />
                </div>
                <div className="px-4 text-center">
                  <h3 className="font-serif text-[#f0eae3] tracking-widest uppercase text-sm md:text-base mb-2">
                    {product.name}
                  </h3>
                  <div className="text-[#8b0000] font-sans font-medium text-sm mb-3">
                    ${product.price.toFixed(2)}
                  </div>
                  <div className="flex justify-center gap-2 text-[#6b6b6b] text-xs font-sans">
                    {product.sizes.map(size => (
                      <span key={size}>{size}</span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </FadeInSection>
      </section>

      {/* Lifestyle Section */}
      <section className="py-24 px-6 md:px-12 bg-[#111111]">
        <FadeInSection className="max-w-7xl mx-auto">
          <h2 className="font-serif tracking-cinzel text-3xl text-[#f0eae3] text-center mb-16 uppercase">
            LA MARCA EN MOVIMIENTO
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-1">
            {lifestyleImages.length > 0 ? lifestyleImages.map((img, i) => (
              <div key={i} className="aspect-square bg-[#1a1a1a] relative group overflow-hidden">
                <img 
                  src={img} 
                  alt="Lifestyle"
                  className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity duration-700 mix-blend-luminosity"
                />
              </div>
            )) : (
              // Fallbacks if not enough products
              Array.from({length: 3}).map((_, i) => (
                <div key={i} className="aspect-square bg-[#1a1a1a] relative group overflow-hidden">
                  <div className="absolute inset-0 bg-[#0d0d0d] opacity-50"></div>
                </div>
              ))
            )}
          </div>
          <div className="mt-16 text-center">
            <a 
              href="#"
              className="inline-block border border-[#2a2a2a] text-[#6b6b6b] px-8 py-3 uppercase tracking-widest text-xs hover:border-[#8b0000] hover:text-[#f0eae3] transition-colors duration-500"
            >
              SÍGUENOS @ESTILODT
            </a>
          </div>
        </FadeInSection>
      </section>
    </Layout>
  );
}
