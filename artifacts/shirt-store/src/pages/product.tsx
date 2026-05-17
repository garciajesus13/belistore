import { useState } from "react";
import { useParams, useLocation, Link } from "wouter";
import { Layout } from "@/components/layout";
import { getSessionId } from "@/lib/session";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ShoppingBag, Package, Minus, Plus } from "lucide-react";
import {
  useGetProduct,
  getGetProductQueryKey,
  useAddToCart,
  getGetCartQueryKey,
} from "@workspace/api-client-react";

export default function ProductDetail() {
  const params = useParams();
  const id = Number(params.id);
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const sessionId = getSessionId();

  const [selectedSize, setSelectedSize] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const { data: product, isLoading } = useGetProduct(id, {
    query: { enabled: !!id, queryKey: getGetProductQueryKey(id) },
  });

  const addToCartMutation = useAddToCart();

  const handleAddToCart = () => {
    if (!selectedSize) return;
    addToCartMutation.mutate(
      { data: { sessionId, productId: product!.id, size: selectedSize, quantity } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          setAdded(true);
          setTimeout(() => setAdded(false), 2000);
        },
      }
    );
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <div className="w-6 h-6 border border-[#8b0000] border-t-transparent animate-spin" />
          <span className="font-mono text-xs text-[#5a5050] tracking-widest uppercase">CARGANDO FICHA...</span>
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
          <span className="font-mono text-xs text-[#5a5050] tracking-widest uppercase">// ERROR :: PRODUCTO NO ENCONTRADO</span>
          <Link href="/tienda" className="btn-ghost px-6 py-3 text-xs">VOLVER AL CATÁLOGO</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-screen-xl mx-auto px-6 md:px-12 py-10">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-10 font-mono text-[10px] text-[#3a3030] tracking-widest uppercase">
          <Link href="/" className="hover:text-[#5a5050] transition-colors">BELISTORE</Link>
          <span>/</span>
          <Link href="/tienda" className="hover:text-[#5a5050] transition-colors">TIENDA</Link>
          <span>/</span>
          <span className="text-[#5a5050]">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-20">

          {/* ── LEFT: Image ── */}
          <div className="relative">
            <div className="corner-bracket aspect-[3/4] bg-[#111111] overflow-hidden border border-[#1e1e1e]">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {/* Item number */}
            <div className="absolute bottom-4 left-4 font-mono text-[10px] text-[#3a3030] tracking-widest uppercase">
              ID::{String(product.id).padStart(4, "0")}
            </div>
            {/* Category badge */}
            <div className="absolute top-4 left-4 bg-[#0a0a0a]/80 border border-[#1e1e1e] px-3 py-1">
              <span className="font-mono text-[9px] text-[#5a5050] tracking-widest uppercase">{product.category}</span>
            </div>
          </div>

          {/* ── RIGHT: Details ── */}
          <div className="flex flex-col">

            {/* Name + price */}
            <div className="border-b border-[#1e1e1e] pb-6 mb-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-1.5 h-1.5 bg-[#8b0000] block" />
                <span className="font-mono text-[9px] text-[#8b0000] tracking-[0.2em] uppercase">
                  {product.inStock ? "EN STOCK" : "AGOTADO"}
                </span>
              </div>
              <h1 className="font-serif text-3xl md:text-4xl text-[#f0eae3] uppercase tracking-wider mb-4 leading-tight">
                {product.name}
              </h1>
              <div className="flex items-baseline gap-4">
                <span className="font-mono text-3xl text-[#8b0000] font-bold">${product.price.toFixed(2)}</span>
                <span className="font-mono text-[10px] text-[#3a3030] tracking-widest uppercase">USD</span>
              </div>
            </div>

            {/* Description */}
            <p className="font-sans font-light text-[#7a7070] text-sm leading-relaxed mb-8">
              {product.description}
            </p>

            {/* Size selector */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-3">
                <span className="font-mono text-[10px] text-[#5a5050] tracking-[0.2em] uppercase">TALLA</span>
                {!selectedSize && (
                  <span className="font-mono text-[9px] text-[#8b0000] tracking-widest uppercase animate-pulse">
                    SELECCIONA UNA TALLA
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map(size => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`w-12 h-12 font-mono text-xs tracking-wider uppercase transition-all border ${
                      selectedSize === size
                        ? "bg-[#8b0000] border-[#6b0000] text-[#f0eae3] shadow-[0_0_12px_rgba(139,0,0,0.4)]"
                        : "bg-[#111111] border-[#222222] text-[#5a5050] hover:border-[#8b0000] hover:text-[#d4c9b8]"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="mb-8">
              <span className="block font-mono text-[10px] text-[#5a5050] tracking-[0.2em] uppercase mb-3">CANTIDAD</span>
              <div className="flex items-center gap-0 border border-[#222222] w-fit">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-11 h-11 flex items-center justify-center text-[#5a5050] hover:text-[#f0eae3] hover:bg-[#161616] transition-colors border-r border-[#222222]"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="w-14 text-center font-mono text-sm text-[#d4c9b8]">
                  {String(quantity).padStart(2, "0")}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-11 h-11 flex items-center justify-center text-[#5a5050] hover:text-[#f0eae3] hover:bg-[#161616] transition-colors border-l border-[#222222]"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Add to cart */}
            <button
              onClick={handleAddToCart}
              disabled={!product.inStock || addToCartMutation.isPending || !selectedSize}
              className={`w-full py-4 font-serif tracking-[0.2em] uppercase text-sm flex items-center justify-center gap-3 transition-all ${
                added
                  ? "bg-[#1a3a1a] border border-[#2a6a2a] text-[#8aff8a]"
                  : "btn-horror disabled:opacity-40 disabled:cursor-not-allowed"
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              {added
                ? "AÑADIDO AL INVENTARIO"
                : addToCartMutation.isPending
                  ? "PROCESANDO..."
                  : !selectedSize
                    ? "SELECCIONA TALLA"
                    : "AÑADIR AL CARRITO"
              }
            </button>

            <div className="mt-4 text-center">
              <button onClick={() => { handleAddToCart(); setTimeout(() => setLocation("/carrito"), 300); }} className="font-mono text-[10px] text-[#5a5050] hover:text-[#d4c9b8] tracking-widest uppercase transition-colors underline underline-offset-4 decoration-[#3a3030]">
                AÑADIR Y VER CARRITO
              </button>
            </div>

            {/* Info strip */}
            <div className="mt-8 bg-[#0e0e0e] border border-[#1e1e1e] p-4 flex items-start gap-3">
              <Package className="w-4 h-4 text-[#5a5050] shrink-0 mt-0.5" />
              <div>
                <div className="font-mono text-[10px] text-[#5a5050] tracking-widest uppercase mb-1">IMPRESIÓN DTF</div>
                <p className="font-sans font-light text-[#3a3030] text-xs leading-relaxed">
                  Impresión de alta definición directa sobre la prenda. Los colores se mantienen en lavados repetidos.
                </p>
              </div>
            </div>

            {/* Tags */}
            {product.tags && product.tags.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {product.tags.map(tag => (
                  <span key={tag} className="tag-chip">{tag}</span>
                ))}
              </div>
            )}

          </div>
        </div>
      </div>
    </Layout>
  );
}
