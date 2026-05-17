import { useState } from "react";
import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { getSessionId } from "@/lib/session";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle, ChevronRight } from "lucide-react";
import {
  useGetCart,
  getGetCartQueryKey,
  useCreateOrder,
} from "@workspace/api-client-react";

function Field({
  label, id, type = "text", value, onChange, required = true, multiline = false
}: {
  label: string; id: string; type?: string; value: string;
  onChange: (v: string) => void; required?: boolean; multiline?: boolean;
}) {
  const cls = "w-full bg-[#0a0a0a] border border-[#1e1e1e] text-[#d4c9b8] font-sans text-sm px-4 py-3 focus:border-[#8b0000] transition-colors placeholder:text-[#2a2a2a]";
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-mono text-[9px] text-[#5a5050] tracking-[0.25em] uppercase">{label}</label>
      {multiline ? (
        <textarea id={id} rows={3} required={required} value={value}
          onChange={e => onChange(e.target.value)} className={`${cls} resize-none`} />
      ) : (
        <input id={id} type={type} required={required} value={value}
          onChange={e => onChange(e.target.value)} className={cls} />
      )}
    </div>
  );
}

export default function Checkout() {
  const sessionId = getSessionId();
  const queryClient = useQueryClient();
  const [successOrderId, setSuccessOrderId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ name: "", email: "", address: "" });

  const { data: cart } = useGetCart(
    { sessionId },
    { query: { enabled: !!sessionId, queryKey: getGetCartQueryKey({ sessionId }) } }
  );

  const createOrderMutation = useCreateOrder();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart || cart.items.length === 0) return;
    createOrderMutation.mutate(
      { data: { sessionId, ...formData } },
      {
        onSuccess: (order) => {
          setSuccessOrderId(order.id);
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
        },
      }
    );
  };

  if (successOrderId) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto w-full px-6 py-24 text-center">
          <div className="w-16 h-16 border border-[#2a6a2a] flex items-center justify-center mx-auto mb-8">
            <CheckCircle className="w-8 h-8 text-[#4a9a4a]" />
          </div>
          <div className="font-mono text-[10px] text-[#4a9a4a] tracking-[0.3em] uppercase mb-4">
            // STATUS :: ORDEN CONFIRMADA
          </div>
          <h1 className="font-serif text-4xl md:text-5xl text-[#f0eae3] uppercase tracking-wider mb-4">
            PEDIDO CONFIRMADO
          </h1>
          <p className="font-mono text-sm text-[#5a5050] tracking-widest uppercase mb-2">
            ORDEN #{String(successOrderId).padStart(5, "0")}
          </p>
          <p className="font-sans font-light text-[#5a5050] text-sm mb-12">
            Te hemos enviado un correo de confirmación. Procesaremos tu pedido en las próximas 24–48 horas.
          </p>
          <Link href="/tienda" className="btn-ghost inline-flex items-center gap-2 px-10 py-4 text-sm">
            VOLVER AL CATÁLOGO
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </Layout>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
          <span className="font-mono text-xs text-[#5a5050] tracking-widest uppercase">// CARRITO VACÍO</span>
          <Link href="/tienda" className="btn-ghost px-6 py-3 text-xs">IR AL CATÁLOGO</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-screen-xl mx-auto w-full px-6 md:px-12 py-10">

        {/* Header */}
        <div className="border-b border-[#1e1e1e] pb-6 mb-10">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 bg-[#8b0000] block" />
            <span className="font-mono text-[10px] text-[#8b0000] tracking-[0.25em] uppercase">// PROTOCOLO :: PAGO</span>
          </div>
          <h1 className="font-serif text-4xl text-[#f0eae3] uppercase tracking-wider">FINALIZAR PEDIDO</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-12">

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="font-mono text-[9px] text-[#5a5050] tracking-[0.2em] uppercase mb-2">// DATOS DE ENVÍO</div>

            <Field label="Nombre Completo" id="name" value={formData.name}
              onChange={v => setFormData(p => ({ ...p, name: v }))} />
            <Field label="Correo Electrónico" id="email" type="email" value={formData.email}
              onChange={v => setFormData(p => ({ ...p, email: v }))} />
            <Field label="Dirección de Envío" id="address" value={formData.address}
              onChange={v => setFormData(p => ({ ...p, address: v }))} multiline />

            <div className="mt-4">
              <button
                type="submit"
                disabled={createOrderMutation.isPending}
                className="btn-horror w-full py-5 text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
                {createOrderMutation.isPending ? "PROCESANDO ORDEN..." : "CONFIRMAR PEDIDO"}
              </button>
              <p className="mt-3 font-mono text-[9px] text-[#2a2020] tracking-widest text-center uppercase">
                Al confirmar aceptas los términos y condiciones
              </p>
            </div>
          </form>

          {/* Order summary */}
          <div className="bg-[#0e0e0e] border border-[#1e1e1e] p-6 h-fit">
            <div className="font-mono text-[9px] text-[#8b0000] tracking-[0.2em] uppercase mb-6 border-b border-[#1a1a1a] pb-4">
              // RESUMEN DE ORDEN :: {cart.items.length} ITEM{cart.items.length !== 1 ? "S" : ""}
            </div>

            <div className="flex flex-col gap-4 mb-6">
              {cart.items.map(item => (
                <div key={item.id} className="flex items-center gap-4">
                  <div className="relative w-16 h-16 bg-[#111111] border border-[#1e1e1e] shrink-0 overflow-hidden">
                    <img src={item.imageUrl} alt={item.productName} className="w-full h-full object-cover" />
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-[#8b0000] flex items-center justify-center">
                      <span className="font-mono text-[9px] text-[#f0eae3]">{item.quantity}</span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-serif text-[#d4c9b8] text-xs uppercase tracking-wider truncate">{item.productName}</div>
                    <div className="font-mono text-[9px] text-[#5a5050] tracking-widest uppercase mt-0.5">TALLA: {item.size}</div>
                  </div>
                  <div className="font-mono text-[#8b0000] text-sm font-bold shrink-0">
                    ${(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-[#1e1e1e] pt-4 space-y-2">
              <div className="flex justify-between font-mono text-[10px] text-[#5a5050] uppercase tracking-widest">
                <span>Subtotal</span>
                <span>${cart.total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-mono text-[10px] text-[#5a5050] uppercase tracking-widest">
                <span>Envío</span>
                <span>A calcular</span>
              </div>
              <div className="flex justify-between items-baseline border-t border-[#1a1a1a] pt-3 mt-2">
                <span className="font-serif text-[#f0eae3] uppercase tracking-wider">TOTAL</span>
                <span className="font-mono text-2xl text-[#f0eae3] font-bold">${cart.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
