import { useState } from "react";
import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { Search, X } from "lucide-react";
import {
  useGetCategories,
  getGetCategoriesQueryKey,
  useListProducts,
  getListProductsQueryKey,
} from "@workspace/api-client-react";

export default function Shop() {
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: categories } = useGetCategories({ query: { queryKey: getGetCategoriesQueryKey() } });

  const params: Record<string, string> = {};
  if (activeCategory) params.category = activeCategory;
  if (searchQuery) params.search = searchQuery;

  const { data: products, isLoading } = useListProducts(params, {
    query: { queryKey: getListProductsQueryKey(params) },
  });

  return (
    <Layout>
      <div className="max-w-screen-xl mx-auto w-full px-6 md:px-12 py-10">

        {/* ── Page header ── */}
        <div className="mb-10 border-b border-[#1e1e1e] pb-8">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 bg-[#8b0000] block" />
            <span className="font-mono text-[10px] text-[#8b0000] tracking-[0.25em] uppercase">// ARCHIVO :: CATÁLOGO</span>
          </div>
          <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6">
            <h1 className="font-serif text-4xl md:text-5xl text-[#f0eae3] uppercase tracking-wider">
              TIENDA
            </h1>
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar diseño..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full md:w-72 bg-[#111111] border border-[#222222] text-[#d4c9b8] text-sm tracking-wider placeholder:text-[#3a3030] px-4 py-2.5 pr-10 font-sans focus:border-[#8b0000] transition-colors"
              />
              {searchQuery ? (
                <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5a5050] hover:text-[#d4c9b8]">
                  <X className="w-4 h-4" />
                </button>
              ) : (
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3a3030]" />
              )}
            </div>
          </div>
        </div>

        {/* ── Category filter ── */}
        <div className="flex flex-wrap gap-1 mb-10">
          <button
            onClick={() => setActiveCategory("")}
            className={`px-4 py-2 font-mono text-xs tracking-[0.15em] uppercase transition-colors border ${
              !activeCategory
                ? "bg-[#8b0000] border-[#6b0000] text-[#f0eae3]"
                : "bg-[#111111] border-[#1e1e1e] text-[#5a5050] hover:text-[#d4c9b8] hover:border-[#2a2a2a]"
            }`}
          >
            TODOS ({products?.length || 0})
          </button>
          {categories?.map(cat => (
            <button
              key={cat.name}
              onClick={() => setActiveCategory(cat.name)}
              className={`px-4 py-2 font-mono text-xs tracking-[0.15em] uppercase transition-colors border ${
                activeCategory === cat.name
                  ? "bg-[#8b0000] border-[#6b0000] text-[#f0eae3]"
                  : "bg-[#111111] border-[#1e1e1e] text-[#5a5050] hover:text-[#d4c9b8] hover:border-[#2a2a2a]"
              }`}
            >
              {cat.name} ({cat.count})
            </button>
          ))}
        </div>

        {/* ── Grid ── */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 gap-4">
            <div className="w-6 h-6 border border-[#8b0000] border-t-transparent animate-spin" />
            <span className="font-mono text-xs text-[#5a5050] tracking-widest uppercase">CARGANDO ARCHIVO...</span>
          </div>
        ) : !products?.length ? (
          <div className="flex flex-col items-center justify-center h-64 gap-4">
            <span className="font-mono text-xs text-[#5a5050] tracking-widest uppercase">
              // ARCHIVO VACÍO — sin resultados para "{searchQuery || activeCategory}"
            </span>
            <button onClick={() => { setSearchQuery(""); setActiveCategory(""); }} className="font-mono text-xs text-[#8b0000] hover:text-[#c00000] uppercase tracking-widest">
              [ LIMPIAR FILTROS ]
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
            {products.map((product, i) => (
              <Link key={product.id} href={`/producto/${product.id}`} className="block group product-card corner-bracket bg-[#111111]">
                <div className="aspect-[4/5] overflow-hidden bg-[#161616] relative">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute top-2 left-2 font-mono text-[9px] text-[#3a3030]">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  {!product.inStock && (
                    <div className="absolute inset-0 bg-[#0a0a0a]/60 flex items-center justify-center">
                      <span className="font-mono text-[10px] text-[#5a5050] tracking-widest uppercase border border-[#2a2a2a] px-3 py-1">AGOTADO</span>
                    </div>
                  )}
                </div>
                <div className="p-3 border-t border-[#1e1e1e]">
                  <div className="font-mono text-[9px] text-[#5a5050] tracking-widest uppercase mb-1 truncate">{product.category}</div>
                  <h3 className="font-serif text-[#d4c9b8] tracking-wide uppercase text-xs mb-2 truncate group-hover:text-[#f0eae3] transition-colors">
                    {product.name}
                  </h3>
                  <div className="flex justify-between items-center">
                    <span className="text-[#8b0000] font-mono font-bold text-sm">
                      ${product.price.toFixed(2)}
                    </span>
                    <div className="flex gap-1 flex-wrap">
                      {product.sizes.slice(0, 3).map(s => (
                        <span key={s} className="font-mono text-[9px] text-[#3a3030] leading-none">{s}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

      </div>
    </Layout>
  );
}
