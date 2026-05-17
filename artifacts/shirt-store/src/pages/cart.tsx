import { Link, useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { getSessionId } from "@/lib/session";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2, ShoppingBag, ChevronRight, Minus, Plus } from "lucide-react";
import {
  useGetCart,
  getGetCartQueryKey,
  useUpdateCartItem,
  useRemoveCartItem,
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

  const handleUpdate = (itemId: number, qty: number) => {
    if (qty < 1) return;
    updateMutation.mutate(
      { itemId, data: { quantity: qty } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) }) }
    );
  };

  const handleRemove = (itemId: number) => {
    removeMutation.mutate(
      { itemId },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) }) }
    );
  };

  return (
    <Layout>
      <div className="max-w-screen-lg mx-auto w-full px-6 md:px-12 py-10">

        {/* Header */}
        <div className="border-b border-[#1e1e1e] pb-6 mb-10">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 bg-[#8b0000] block" />
            <span className="font-mono text-[10px] text-[#8b0000] tracking-[0.25em] uppercase">// INVENTARIO :: CARRITO</span>
          </div>
          <h1 className="font-serif text-4xl text-[#f0eae3] uppercase tracking-wider">
            CARRITO
          </h1>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 gap-4">
            <div className="w-6 h-6 border border-[#8b0000] border-t-transparent animate-spin" />
            <span className="font-mono text-xs text-[#5a5050] tracking-widest uppercase">CARGANDO INVENTARIO...</span>
          </div>
        ) : !cart || cart.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-8">
            <ShoppingBag className="w-12 h-12 text-[#2a2020]" />
            <div className="text-center">
              <p className="font-serif text-xl text-[#3a3030] uppercase tracking-wider mb-2">INVENTARIO VACÍO</p>
              <p className="font-mono text-[10px] text-[#2a2020] tracking-widest uppercase">// NO HAY ITEMS EN EL CARRITO</p>
            </div>
            <Link href="/tienda" className="btn-ghost px-8 py-3 text-sm flex items-center gap-2">
              IR AL CATÁLOGO
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-10">

            {/* Items */}
            <div>
              {/* Column headers */}
              <div className="hidden md:grid grid-cols-[80px_1fr_130px_100px_40px] gap-4 font-mono text-[9px] text-[#3a3030] tracking-[0.2em] uppercase pb-3 mb-2 border-b border-[#1a1a1a]">
                <span></span>
                <span>PRODUCTO</span>
                <span className="text-center">CANT.</span>
                <span className="text-right">PRECIO</span>
                <span></span>
              </div>

              <div className="flex flex-col divide-y divide-[#1a1a1a]">
                {cart.items.map(item => (
                  <div key={item.id} className="grid grid-cols-[80px_1fr] md:grid-cols-[80px_1fr_130px_100px_40px] gap-4 items-center py-5">
                    {/* Image */}
                    <div className="w-20 h-20 bg-[#111111] border border-[#1e1e1e] overflow-hidden shrink-0">
                      <img src={item.imageUrl} alt={item.productName} className="w-full h-full object-cover" />
                    </div>

                    {/* Info */}
                    <div>
                      <h3 className="font-serif text-[#d4c9b8] tracking-wider uppercase text-sm mb-1 leading-tight">{item.productName}</h3>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[9px] text-[#5a5050] uppercase tracking-widest">TALLA: {item.size}</span>
                        <span className="font-mono text-[9px] text-[#3a3030]">//</span>
                        <span className="font-mono text-[9px] text-[#5a5050] uppercase tracking-widest">${item.price.toFixed(2)} c/u</span>
                      </div>
                      {/* Mobile price */}
                      <div className="md:hidden mt-2 font-mono text-[#8b0000] text-sm font-bold">
                        ${(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>

                    {/* Quantity */}
                    <div className="col-span-2 md:col-span-1 flex items-center justify-start md:justify-center gap-0 border border-[#1e1e1e] w-fit mx-0 md:mx-auto">
                      <button
                        onClick={() => handleUpdate(item.id, item.quantity - 1)}
                        disabled={updateMutation.isPending}
                        className="w-9 h-9 flex items-center justify-center text-[#5a5050] hover:text-[#f0eae3] hover:bg-[#161616] transition-colors border-r border-[#1e1e1e]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-10 text-center font-mono text-sm text-[#d4c9b8]">
                        {String(item.quantity).padStart(2, "0")}
                      </span>
                      <button
                        onClick={() => handleUpdate(item.id, item.quantity + 1)}
                        disabled={updateMutation.isPending}
                        className="w-9 h-9 flex items-center justify-center text-[#5a5050] hover:text-[#f0eae3] hover:bg-[#161616] transition-colors border-l border-[#1e1e1e]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Price */}
                    <div className="hidden md:block text-right font-mono text-[#8b0000] font-bold text-base">
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>

                    {/* Remove */}
                    <button
                      onClick={() => handleRemove(item.id)}
                      disabled={removeMutation.isPending}
                      className="justify-self-end text-[#3a3030] hover:text-[#8b0000] transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary panel */}
            <div className="bg-[#0e0e0e] border border-[#1e1e1e] p-6 h-fit">
              <div className="font-mono text-[9px] text-[#8b0000] tracking-[0.2em] uppercase mb-6 border-b border-[#1a1a1a] pb-4">
                // RESUMEN DE ORDEN
              </div>

              <div className="flex flex-col gap-3 mb-6">
                {cart.items.map(item => (
                  <div key={item.id} className="flex justify-between items-center">
                    <span className="font-mono text-[10px] text-[#5a5050] uppercase tracking-wide truncate max-w-[150px]">
                      {item.productName} ×{item.quantity}
                    </span>
                    <span className="font-mono text-[10px] text-[#5a5050]">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#1e1e1e] pt-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="font-serif text-[#d4c9b8] uppercase tracking-wider text-sm">TOTAL</span>
                  <span className="font-mono text-2xl text-[#f0eae3] font-bold">${cart.total.toFixed(2)}</span>
                </div>
                <div className="font-mono text-[9px] text-[#3a3030] mt-1 text-right tracking-widest">USD</div>
              </div>

              <button
                onClick={() => setLocation("/pago")}
                className="btn-horror w-full py-4 text-sm flex items-center justify-center gap-2"
              >
                PROCEDER AL PAGO
                <ChevronRight className="w-4 h-4" />
              </button>

              <Link href="/tienda" className="block mt-3 text-center font-mono text-[10px] text-[#3a3030] hover:text-[#5a5050] tracking-widest uppercase transition-colors">
                SEGUIR COMPRANDO
              </Link>
            </div>

          </div>
        )}
      </div>
    </Layout>
  );
}
