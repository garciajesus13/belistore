import { Link, useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { getSessionId } from "@/lib/session";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { 
  useGetCart, 
  getGetCartQueryKey,
  useUpdateCartItem,
  useRemoveCartItem
} from "@workspace/api-client-react";

export default function Cart() {
  const sessionId = getSessionId();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const { data: cart, isLoading } = useGetCart(
    { sessionId },
    { query: { enabled: !!sessionId, queryKey: getGetCartQueryKey({ sessionId }) } }
  );

  const updateMutation = useUpdateCartItem();
  const removeMutation = useRemoveCartItem();

  const handleUpdateQuantity = (itemId: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    updateMutation.mutate(
      { itemId, data: { quantity: newQuantity } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
        }
      }
    );
  };

  const handleRemove = (itemId: number) => {
    removeMutation.mutate(
      { itemId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
        }
      }
    );
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto w-full px-6 md:px-12 py-12 md:py-24">
        <h1 className="font-serif tracking-cinzel text-3xl text-[#f0eae3] uppercase mb-12 border-b border-[#2a2a2a] pb-6">
          CARRITO
        </h1>

        {isLoading ? (
          <div className="text-center py-24 text-[#6b6b6b] font-serif tracking-widest uppercase">
            CARGANDO...
          </div>
        ) : !cart || cart.items.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-[#6b6b6b] font-serif tracking-widest uppercase mb-8">
              Tu carrito está vacío.
            </p>
            <Link href="/tienda" className="inline-block border border-[#8b0000] text-[#f0eae3] px-8 py-3 uppercase tracking-widest text-sm hover:bg-[#8b0000] transition-colors">
              IR A LA TIENDA
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-12">
            <div className="w-full">
              {/* Header hidden on mobile */}
              <div className="hidden md:grid grid-cols-[100px_1fr_120px_100px_50px] gap-6 text-[#6b6b6b] font-serif tracking-widest uppercase text-xs pb-4 border-b border-[#2a2a2a]">
                <span>Producto</span>
                <span></span>
                <span className="text-center">Cantidad</span>
                <span className="text-right">Precio</span>
                <span></span>
              </div>

              <div className="flex flex-col gap-8 md:gap-0">
                {cart.items.map((item) => (
                  <div key={item.id} className="grid grid-cols-[80px_1fr] md:grid-cols-[100px_1fr_120px_100px_50px] gap-6 items-center py-6 border-b border-[#2a2a2a]">
                    <img src={item.imageUrl} alt={item.productName} className="w-full aspect-square object-cover bg-[#1a1a1a]" />
                    
                    <div>
                      <h3 className="font-serif text-[#f0eae3] tracking-widest uppercase text-sm mb-1">{item.productName}</h3>
                      <p className="text-[#6b6b6b] text-xs font-sans">Talla: {item.size}</p>
                      <div className="md:hidden mt-2 text-[#8b0000] font-sans font-medium text-sm">
                        ${(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>

                    <div className="col-span-2 md:col-span-1 flex items-center border border-[#2a2a2a] w-min md:mx-auto">
                      <button 
                        onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                        disabled={updateMutation.isPending}
                        className="w-10 h-10 text-[#6b6b6b] hover:text-[#f0eae3] transition-colors flex items-center justify-center"
                      >-</button>
                      <div className="w-10 text-center text-[#e8e0d5] font-sans text-sm">
                        {item.quantity}
                      </div>
                      <button 
                        onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                        disabled={updateMutation.isPending}
                        className="w-10 h-10 text-[#6b6b6b] hover:text-[#f0eae3] transition-colors flex items-center justify-center"
                      >+</button>
                    </div>

                    <div className="hidden md:block text-[#8b0000] font-sans font-medium text-sm text-right">
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>

                    <button 
                      onClick={() => handleRemove(item.id)}
                      disabled={removeMutation.isPending}
                      className="text-[#6b6b6b] hover:text-[#8b0000] transition-colors justify-self-end"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-end gap-6">
              <div className="flex justify-between w-full md:w-80 border-b border-[#2a2a2a] pb-4">
                <span className="font-serif tracking-widest text-[#6b6b6b] uppercase">Subtotal</span>
                <span className="font-sans font-medium text-xl text-[#f0eae3]">${cart.total.toFixed(2)}</span>
              </div>
              <button
                onClick={() => setLocation("/pago")}
                className="w-full md:w-80 bg-[#8b0000] text-[#f0eae3] font-serif tracking-widest uppercase py-4 hover:bg-[#6b0000] transition-colors"
              >
                PROCEDER AL PAGO
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
