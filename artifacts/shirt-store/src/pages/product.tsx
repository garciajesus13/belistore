import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { getSessionId } from "@/lib/session";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useGetProduct, 
  getGetProductQueryKey,
  useAddToCart,
  getGetCartQueryKey
} from "@workspace/api-client-react";

export default function ProductDetail() {
  const params = useParams();
  const id = Number(params.id);
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const sessionId = getSessionId();

  const [selectedSize, setSelectedSize] = useState<string>("");
  const [quantity, setQuantity] = useState(1);

  const { data: product, isLoading } = useGetProduct(id, {
    query: { enabled: !!id, queryKey: getGetProductQueryKey(id) }
  });

  const addToCartMutation = useAddToCart();

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-[60vh] text-[#6b6b6b] font-serif tracking-widest uppercase">
          CARGANDO...
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-[60vh] text-[#6b6b6b] font-serif tracking-widest uppercase">
          PRODUCTO NO ENCONTRADO
        </div>
      </Layout>
    );
  }

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert("Por favor selecciona una talla.");
      return;
    }
    
    addToCartMutation.mutate(
      {
        data: {
          sessionId,
          productId: product.id,
          size: selectedSize,
          quantity
        }
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          setLocation("/carrito");
        }
      }
    );
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 md:py-24 grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-24">
        
        {/* Left: Image */}
        <div className="aspect-[4/5] bg-[#1a1a1a] overflow-hidden">
          <img 
            src={product.imageUrl} 
            alt={product.name} 
            className="w-full h-full object-cover mix-blend-luminosity opacity-90"
          />
        </div>

        {/* Right: Details */}
        <div className="flex flex-col justify-center">
          <h1 className="font-serif tracking-cinzel text-3xl md:text-5xl text-[#f0eae3] uppercase mb-4">
            {product.name}
          </h1>
          <div className="text-2xl text-[#8b0000] font-sans font-medium mb-8">
            ${product.price.toFixed(2)}
          </div>
          
          <p className="text-[#e8e0d5] font-sans font-light leading-relaxed mb-10 text-sm md:text-base">
            {product.description}
          </p>

          <div className="mb-8">
            <span className="block text-[#6b6b6b] font-serif tracking-widest uppercase text-sm mb-4">Talla</span>
            <div className="flex gap-4">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`w-12 h-12 flex items-center justify-center font-sans text-sm transition-colors border ${
                    selectedSize === size 
                      ? 'border-[#8b0000] bg-[#8b0000] text-[#f0eae3]' 
                      : 'border-[#2a2a2a] text-[#6b6b6b] hover:border-[#6b6b6b]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-10">
            <span className="block text-[#6b6b6b] font-serif tracking-widest uppercase text-sm mb-4">Cantidad</span>
            <div className="flex items-center border border-[#2a2a2a] w-min">
              <button 
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-12 h-12 text-[#6b6b6b] hover:text-[#f0eae3] transition-colors flex items-center justify-center"
              >
                -
              </button>
              <div className="w-12 text-center text-[#e8e0d5] font-sans">
                {quantity}
              </div>
              <button 
                onClick={() => setQuantity(quantity + 1)}
                className="w-12 h-12 text-[#6b6b6b] hover:text-[#f0eae3] transition-colors flex items-center justify-center"
              >
                +
              </button>
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={addToCartMutation.isPending}
            className="w-full bg-[#8b0000] text-[#f0eae3] font-serif tracking-widest uppercase py-5 hover:bg-[#6b0000] transition-colors disabled:opacity-50"
          >
            {addToCartMutation.isPending ? "AÑADIENDO..." : "AÑADIR AL CARRITO"}
          </button>

          {product.tags && product.tags.length > 0 && (
            <div className="mt-12 flex flex-wrap gap-3">
              {product.tags.map(tag => (
                <span key={tag} className="text-xs text-[#6b6b6b] uppercase tracking-widest border border-[#2a2a2a] px-3 py-1">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
