import { useState } from "react";
import { 
  useListProducts, 
  useGetCategories,
  getListProductsQueryKey,
  getGetCategoriesQueryKey
} from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Filter, X } from "lucide-react";

export default function Shop() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | undefined>(undefined);
  
  const { data: categories } = useGetCategories({
    query: { queryKey: getGetCategoriesQueryKey() }
  });
  
  const { data: products, isLoading } = useListProducts(
    { search: search || undefined, category: activeCategory },
    { query: { queryKey: getListProductsQueryKey({ search: search || undefined, category: activeCategory }) } }
  );

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* Shop Header & Controls */}
      <div className="flex flex-col md:flex-row gap-6 items-start md:items-end justify-between border-b border-primary/30 pb-6">
        <div>
          <h1 className="text-4xl font-serif font-bold text-white uppercase tracking-wider mb-2">ARMORY</h1>
          <p className="text-muted-foreground font-mono text-sm">Browse all available equipment.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
            <Input 
              placeholder="SEARCH_DB..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 rounded-none border-primary/50 bg-background font-mono focus-visible:ring-primary focus-visible:border-primary text-white"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 flex flex-col gap-6 flex-shrink-0">
          <div className="hud-border p-4 bg-card/30">
            <div className="flex items-center gap-2 text-primary font-mono text-sm uppercase tracking-widest mb-4 border-b border-primary/30 pb-2">
              <Filter className="w-4 h-4" />
              <span>CLASSES</span>
            </div>
            
            <div className="flex flex-col gap-2">
              <button 
                onClick={() => setActiveCategory(undefined)}
                className={`text-left text-sm font-mono tracking-wider p-2 transition-colors flex items-center justify-between ${!activeCategory ? 'bg-primary/20 text-primary border-l-2 border-primary' : 'text-muted-foreground hover:text-white hover:bg-card'}`}
              >
                <span>[ ALL_ASSETS ]</span>
              </button>
              
              {categories?.map(cat => (
                <button 
                  key={cat.name}
                  onClick={() => setActiveCategory(cat.name)}
                  className={`text-left text-sm font-mono tracking-wider p-2 transition-colors flex items-center justify-between ${activeCategory === cat.name ? 'bg-primary/20 text-primary border-l-2 border-primary' : 'text-muted-foreground hover:text-white hover:bg-card'}`}
                >
                  <span className="uppercase">{cat.name}</span>
                  <span className="text-[10px] bg-background px-1 border border-muted-foreground/30">{cat.count}</span>
                </button>
              ))}
            </div>
          </div>
          
          <div className="hud-border p-4 bg-primary/10 border-primary/50 text-center">
            <p className="text-xs font-mono text-primary mb-2">SYSTEM_NOTICE</p>
            <p className="text-[10px] font-mono text-muted-foreground">INVENTORY IS LIVE. STOCK FLUCTUATES BASED ON DEMAND.</p>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="aspect-[3/4] hud-border animate-pulse bg-muted/20"></div>
              ))}
            </div>
          ) : products && products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="hud-border p-12 text-center bg-card/30 flex flex-col items-center justify-center">
              <X className="w-12 h-12 text-destructive mb-4" />
              <h3 className="text-xl font-serif text-white mb-2 uppercase">NO_RECORDS_FOUND</h3>
              <p className="text-muted-foreground font-mono text-sm mb-6">Modify search parameters to query the database again.</p>
              <Button 
                onClick={() => { setSearch(""); setActiveCategory(undefined); }}
                variant="outline"
                className="rounded-none font-mono uppercase tracking-widest border-primary text-primary hover:bg-primary/20"
              >
                [ RESET_QUERY ]
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
