import { useState } from "react";
import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { getSessionId } from "@/lib/session";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useGetCart, 
  getGetCartQueryKey,
  useCreateOrder
} from "@workspace/api-client-react";

export default function Checkout() {
  const sessionId = getSessionId();
  const queryClient = useQueryClient();
  const [successOrderId, setSuccessOrderId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    address: ""
  });

  const { data: cart } = useGetCart(
    { sessionId },
    { query: { enabled: !!sessionId, queryKey: getGetCartQueryKey({ sessionId }) } }
  );

  const createOrderMutation = useCreateOrder();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart || cart.items.length === 0) return;

    createOrderMutation.mutate(
      {
        data: {
          sessionId,
          name: formData.name,
          email: formData.email,
          address: formData.address
        }
      },
      {
        onSuccess: (order) => {
          setSuccessOrderId(order.id);
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
        }
      }
    );
  };

  if (successOrderId) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto w-full px-6 py-24 text-center">
          <h1 className="font-serif tracking-cinzel text-3xl md:text-5xl text-[#f0eae3] uppercase mb-6">
            PEDIDO CONFIRMADO
          </h1>
          <p className="text-[#6b6b6b] font-sans text-sm md:text-base mb-12">
            Tu orden #{successOrderId} ha sido procesada. Te hemos enviado un correo de confirmación.
          </p>
          <Link href="/tienda" className="inline-block border border-[#2a2a2a] text-[#e8e0d5] px-8 py-3 uppercase tracking-widest text-sm hover:border-[#8b0000] hover:text-[#f0eae3] transition-colors">
            VOLVER A LA TIENDA
          </Link>
        </div>
      </Layout>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto w-full px-6 py-24 text-center text-[#6b6b6b] font-serif tracking-widest uppercase">
          Tu carrito está vacío.
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-5xl mx-auto w-full px-6 md:px-12 py-12 md:py-24 grid grid-cols-1 md:grid-cols-2 gap-16">
        
        {/* Form */}
        <div>
          <h1 className="font-serif tracking-cinzel text-2xl text-[#f0eae3] uppercase mb-10 border-b border-[#2a2a2a] pb-4">
            DETALLES DE ENVÍO
          </h1>
          
          <form onSubmit={handleSubmit} className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
              <label className="text-[#6b6b6b] font-serif tracking-widest text-xs uppercase">Nombre Completo</label>
              <input 
                required
                type="text"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="bg-transparent border-0 border-b border-[#2a2a2a] text-[#e8e0d5] font-sans focus:ring-0 focus:border-[#8b0000] px-0 pb-2 transition-colors"
              />
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="text-[#6b6b6b] font-serif tracking-widest text-xs uppercase">Correo Electrónico</label>
              <input 
                required
                type="email"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
                className="bg-transparent border-0 border-b border-[#2a2a2a] text-[#e8e0d5] font-sans focus:ring-0 focus:border-[#8b0000] px-0 pb-2 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[#6b6b6b] font-serif tracking-widest text-xs uppercase">Dirección de Envío</label>
              <textarea 
                required
                rows={3}
                value={formData.address}
                onChange={e => setFormData({...formData, address: e.target.value})}
                className="bg-transparent border-0 border-b border-[#2a2a2a] text-[#e8e0d5] font-sans focus:ring-0 focus:border-[#8b0000] px-0 pb-2 resize-none transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={createOrderMutation.isPending}
              className="mt-4 w-full bg-[#8b0000] text-[#f0eae3] font-serif tracking-widest uppercase py-4 hover:bg-[#6b0000] transition-colors disabled:opacity-50"
            >
              {createOrderMutation.isPending ? "PROCESANDO..." : "CONFIRMAR PEDIDO"}
            </button>
          </form>
        </div>

        {/* Order Summary */}
        <div className="bg-[#111111] p-8 border border-[#2a2a2a] h-fit">
          <h2 className="font-serif tracking-cinzel text-xl text-[#f0eae3] uppercase mb-8 border-b border-[#2a2a2a] pb-4">
            RESUMEN
          </h2>
          
          <div className="flex flex-col gap-6 mb-8 border-b border-[#2a2a2a] pb-8">
            {cart.items.map(item => (
              <div key={item.id} className="flex justify-between items-center gap-4">
                <div className="flex items-center gap-4">
                  <div className="relative w-16 h-16 bg-[#1a1a1a]">
                    <img src={item.imageUrl} alt={item.productName} className="w-full h-full object-cover" />
                    <span className="absolute -top-2 -right-2 w-5 h-5 bg-[#2a2a2a] text-[#e8e0d5] text-xs flex items-center justify-center rounded-full">
                      {item.quantity}
                    </span>
                  </div>
                  <div>
                    <div className="font-serif text-[#f0eae3] tracking-widest text-xs uppercase">{item.productName}</div>
                    <div className="text-[#6b6b6b] text-xs font-sans mt-1">Talla: {item.size}</div>
                  </div>
                </div>
                <div className="text-[#8b0000] font-sans font-medium text-sm">
                  ${(item.price * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center text-lg">
            <span className="font-serif tracking-widest text-[#f0eae3] uppercase">Total</span>
            <span className="font-sans font-bold text-[#f0eae3]">${cart.total.toFixed(2)}</span>
          </div>
        </div>

      </div>
    </Layout>
  );
}
