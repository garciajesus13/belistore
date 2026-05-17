import { Link } from "wouter";
import { 
  useGetFeaturedProducts, 
  useGetStoreStats,
  getGetFeaturedProductsQueryKey,
  getGetStoreStatsQueryKey
} from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { Terminal, ShieldAlert, Cpu, Database } from "lucide-react";

export default function Home() {
  const { data: featuredProducts, isLoading: loadingFeatured } = useGetFeaturedProducts({
    query: { queryKey: getGetFeaturedProductsQueryKey() }
  });
  
  const { data: stats } = useGetStoreStats({
    query: { queryKey: getGetStoreStatsQueryKey() }
  });

  return (
    <div className="flex flex-col gap-16 pb-12">
      {/* Hero Section */}
      <section className="relative min-h-[70vh] flex items-center hud-border p-8 overflow-hidden bg-card/50">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent z-10" />
          <img 
            src="https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop" 
            alt="Gaming aesthetic" 
            className="w-full h-full object-cover opacity-30 mix-blend-luminosity"
          />
        </div>
        
        <div className="relative z-10 max-w-2xl flex flex-col gap-6">
          <div className="flex items-center gap-2 text-primary font-mono text-sm uppercase tracking-widest">
            <Terminal className="w-4 h-4" />
            <span>sys.init() // connection established</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-serif font-bold leading-tight glitch-text text-white" data-text="EQUIP FOR THE VOID">
            EQUIP FOR<br/>THE VOID
          </h1>
          
          <p className="text-muted-foreground text-lg md:text-xl max-w-xl font-mono">
            Underground apparel for digital operatives. High-spec threads. Limited drops. No respawns.
          </p>
          
          <div className="flex flex-wrap gap-4 mt-4">
            <Button asChild size="lg" className="rounded-none bg-primary text-primary-foreground hover:bg-secondary font-mono tracking-widest uppercase border border-primary hover:border-secondary transition-all">
              <Link href="/shop">[ INITIALIZE_SHOP ]</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-none font-mono tracking-widest uppercase border-primary text-primary hover:bg-primary/20">
              <Link href="#featured">[ VIEW_INTEL ]</Link>
            </Button>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-4 right-4 text-xs font-mono text-primary/50 text-right hidden md:block">
          <p>LOC: SEC_7</p>
          <p>STAT: ONLINE</p>
          <p>DEF: ACTIVE</p>
        </div>
        <div className="absolute bottom-4 right-4 w-32 h-32 border-r-2 border-b-2 border-primary/30"></div>
        <div className="absolute top-4 left-4 w-8 h-8 border-l-2 border-t-2 border-primary/50"></div>
      </section>

      {/* Stats Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="hud-border p-6 flex flex-col items-center justify-center text-center gap-2 bg-card/30">
          <Database className="w-8 h-8 text-secondary mb-2" />
          <span className="font-serif text-4xl text-white font-bold">{stats?.totalProducts || "..."}</span>
          <span className="text-xs font-mono text-muted-foreground tracking-widest uppercase">Unique_Assets</span>
        </div>
        <div className="hud-border p-6 flex flex-col items-center justify-center text-center gap-2 bg-card/30">
          <ShieldAlert className="w-8 h-8 text-primary mb-2" />
          <span className="font-serif text-4xl text-white font-bold">{stats?.featuredCount || "..."}</span>
          <span className="text-xs font-mono text-muted-foreground tracking-widest uppercase">Rare_Drops</span>
        </div>
        <div className="hud-border p-6 flex flex-col items-center justify-center text-center gap-2 bg-card/30">
          <Cpu className="w-8 h-8 text-secondary mb-2" />
          <span className="font-serif text-4xl text-white font-bold">{stats?.totalCategories || "..."}</span>
          <span className="text-xs font-mono text-muted-foreground tracking-widest uppercase">Classes</span>
        </div>
      </section>

      {/* Featured Products */}
      <section id="featured" className="flex flex-col gap-8">
        <div className="flex items-center gap-4 border-b border-primary/30 pb-4">
          <h2 className="text-2xl font-serif font-bold text-white tracking-wider uppercase">High_Value_Targets</h2>
          <div className="h-px bg-primary/50 flex-1"></div>
          <Link href="/shop" className="text-xs font-mono text-primary hover:text-secondary uppercase tracking-widest">
            [ VIEW_ALL ]
          </Link>
        </div>

        {loadingFeatured ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="aspect-[3/4] hud-border animate-pulse bg-muted/20"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredProducts?.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
      
      {/* Brand Mood */}
      <section className="hud-border p-8 md:p-12 bg-card/50 relative overflow-hidden flex flex-col md:flex-row items-center gap-8 mt-8">
        <div className="flex-1 z-10">
          <h3 className="text-3xl font-serif font-bold mb-4 text-white">THE DIRECTIVE</h3>
          <p className="text-muted-foreground font-mono leading-relaxed mb-6">
            We don't make clothes for the mainstream. We forge equipment for those who inhabit the digital void. Every piece is precision-crafted for long sessions, high stakes, and pure performance. Connect to the grid. Equip the merch.
          </p>
          <div className="flex items-center gap-4 text-xs font-mono text-primary uppercase">
            <span className="flex items-center gap-1"><Terminal className="w-3 h-3" /> SECURE_COMMS</span>
            <span className="flex items-center gap-1"><Terminal className="w-3 h-3" /> NO_TRACKING</span>
            <span className="flex items-center gap-1"><Terminal className="w-3 h-3" /> RAW_DATA</span>
          </div>
        </div>
        <div className="w-full md:w-1/3 aspect-square relative hud-border z-10 bg-black flex items-center justify-center overflow-hidden">
           <div className="absolute inset-0 opacity-50 bg-[radial-gradient(circle_at_center,var(--tw-gradient-stops))] from-primary/40 via-background to-background"></div>
           <Terminal className="w-24 h-24 text-primary animate-pulse" />
        </div>
      </section>
    </div>
  );
}
