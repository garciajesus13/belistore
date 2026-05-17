import { useState } from "react";
import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { Search } from "lucide-react";
import { 
  useGetCategories, 
  getGetCategoriesQueryKey,
  useListProducts,
  getListProductsQueryKey
} from "@workspace/api-client-react";

export default function Shop() {
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: categories } = useGetCategories({ query: { queryKey: getGetCategoriesQueryKey() } });
  
  const params: any = {};
  if (activeCategory) params.category = activeCategory;
  if (searchQuery) params.search = searchQuery;

  const { data: products, isLoading } = useListProducts(params, { 
    query: { queryKey: getListProductsQueryKey(params) } 
  });

  return (
    <Layout>
      <div className="max-w-7xl mx-auto w-full px-6 md:px-12 py-12">
        {/* Header & Filters */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-8 mb-16">
          <div className="w-full md:w-auto">
            <h1 className="font-serif tracking-cinzel text-3xl text-[#f0eae3] uppercase mb-8">
              TIENDA
            </h1>
            <div className="flex flex-wrap gap-8 border-b border-[#2a2a2a] pb-2">
              <button
                onClick={() => setActiveCategory("")}
                className={`font-serif tracking-widest text-sm uppercase pb-2 -mb-[3px] transition-colors duration-300 ${!activeCategory ? 'text-[#f0eae3] border-b-2 border-[#8b0000]' : 'text-[#6b6b6b] hover:text-[#e8e0d5]'}`}
              >
                TODOS
              </button>
              {categories?.map((cat) => (
                <button
                  key={cat.name}
                  onClick={() => setActiveCategory(cat.name)}
                  className={`font-serif tracking-widest text-sm uppercase pb-2 -mb-[3px] transition-colors duration-300 ${activeCategory === cat.name ? 'text-[#f0eae3] border-b-2 border-[#8b0000]' : 'text-[#6b6b6b] hover:text-[#e8e0d5]'}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="relative w-full md:w-64">
            <input
              type="text"
              placeholder="BUSCAR..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent border-0 border-b border-[#2a2a2a] text-[#e8e0d5] text-sm tracking-widest placeholder:text-[#6b6b6b] focus:ring-0 focus:border-[#8b0000] pb-2 px-0 transition-colors"
            />
            <Search className="absolute right-0 bottom-2 w-4 h-4 text-[#6b6b6b]" />
          </div>
        </div>

        {/* Product Grid */}
        {isLoading ? (
          <div className="flex justify-center items-center h-64 text-[#6b6b6b] font-serif tracking-widest">
            CARGANDO...
          </div>
        ) : products?.length === 0 ? (
          <div className="flex justify-center items-center h-64 text-[#6b6b6b] font-serif tracking-widest">
            NO SE ENCONTRARON PRODUCTOS.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
            {products?.map((product) => (
              <Link key={product.id} href={`/producto/${product.id}`} className="block group product-card-hover bg-[#111111] pb-6">
                <div className="aspect-[4/5] overflow-hidden bg-[#1a1a1a] mb-4">
                  <img 
                    src={product.imageUrl} 
                    alt={product.name}
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
                  />
                </div>
                <div className="px-4 text-center">
                  <h3 className="font-serif text-[#f0eae3] tracking-widest uppercase text-xs md:text-sm mb-2">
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
        )}
      </div>
    </Layout>
  );
}
