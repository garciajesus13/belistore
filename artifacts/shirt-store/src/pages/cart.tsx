import { useRef } from "react";
import { Link, useLocation } from "wouter";
import { 
  useGetCart, 
  useUpdateCartItem,
  useRemoveCartItem,
  getGetCartQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getSessionId } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Trash2, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Cart() {
  const [, setLocation] = useLocation();
  const sessionId = getSessionId();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: cart, isLoading } = useGetCart(
    { sessionId }, 
    { query: { enabled: !!sessionId, queryKey: getGetCartQueryKey({ sessionId }) } }
  );

  const updateMutation = useUpdateCartItem();
  const removeMutation = useRemoveCartItem();
  
  const updateRef = useRef(updateMutation.mutate);
  updateRef.current = updateMutation.mutate;
  
  const removeRef = useRef(removeMutation.mutate);
  removeRef.current = removeMutation.mutate;

  const handleUpdateQuantity = (itemId: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    updateRef.current(
      { itemId, data: { quantity: newQuantity } },
      {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) })
      }
    );
  };

  const handleRemove = (itemId: number) => {
    removeRef.current(
      { itemId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({
            title: "SYS_UPDATE",
            description: "ITEM REMOVED FROM INVENTORY",
            className: "bg-background text-white border-muted-foreground rounded-none font-mono",
          });
        }
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-serif font-bold text-white uppercase tracking-wider mb-6">INVENTORY</h1>
        <div className="animate-pulse space-y-4">
          {[1,2].map(i => (
            <div key={i} className="h-32 bg-card/30 hud-border"></div>
          ))}
        </div>
      </div>
    );
  }

  const hasItems = cart && cart.items && cart.items.length > 0;

  return (
    <div className="flex flex-col gap-8 pb-12 max-w-5xl mx-auto">
      <div className="flex items-center justify-between border-b border-primary/30 pb-4">
        <h1 className="text-3xl font-serif font-bold text-white uppercase tracking-wider flex items-center gap-3">
          <ShoppingCart className="text-primary w-8 h-8" />
          INVENTORY_DATA
        </h1>
        <span className="font-mono text-primary text-sm tracking-widest uppercase">
          {cart?.items?.length || 0} ASSETS_SECURED
        </span>
      </div>

      {!hasItems ? (
        <div className="hud-border p-16 text-center bg-card/30 flex flex-col items-center justify-center">
          <ShoppingCart className="w-16 h-16 text-muted-foreground mb-6 opacity-50" />
          <h2 className="text-2xl font-serif text-white uppercase tracking-wider mb-4">INVENTORY_EMPTY</h2>
          <p className="text-muted-foreground font-mono mb-8 max-w-md mx-auto">
            You have no assets currently loaded in your inventory cache. Return to the armory to acquire equipment.
          </p>
          <Button asChild size="lg" className="rounded-none bg-primary text-primary-foreground hover:bg-secondary font-mono tracking-widest uppercase border border-primary hover:border-secondary transition-all">
            <Link href="/shop">[ ACCESS_ARMORY ]</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 flex flex-col gap-4">
            {cart.items.map((item) => (
              <div key={item.id} className="hud-border p-4 bg-card/30 flex flex-col sm:flex-row gap-6 relative group">
                <div className="w-24 h-24 bg-muted/20 border border-primary/20 flex-shrink-0 flex items-center justify-center overflow-hidden">
                   {item.imageUrl ? (
                     <img src={item.imageUrl} alt={item.productName} className="w-full h-full object-cover mix-blend-luminosity opacity-80 group-hover:opacity-100 transition-opacity" />
                   ) : (
                     <span className="font-mono text-[10px] text-muted-foreground">IMG_ERR</span>
                   )}
                </div>
                
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <Link href={`/product/${item.productId}`} className="font-serif font-bold text-lg text-white hover:text-primary uppercase tracking-wider transition-colors line-clamp-1">
                        {item.productName}
                      </Link>
                      <div className="font-mono text-xs text-muted-foreground uppercase tracking-widest mt-1">
                        SIZE: <span className="text-primary">{item.size}</span> // ID:{item.productId.toString().padStart(4, '0')}
                      </div>
                    </div>
                    <div className="font-mono text-primary font-bold tracking-widest">
                      ${item.price.toFixed(2)}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-1 border border-primary/30 p-1">
                      <button 
                        onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1 || updateMutation.isPending}
                        className="w-6 h-6 flex items-center justify-center text-white hover:text-primary disabled:opacity-50 font-mono"
                      >-</button>
                      <span className="w-8 text-center font-mono text-sm">{item.quantity}</span>
                      <button 
                        onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                        disabled={updateMutation.isPending}
                        className="w-6 h-6 flex items-center justify-center text-white hover:text-primary font-mono"
                      >+</button>
                    </div>
                    
                    <button 
                      onClick={() => handleRemove(item.id)}
                      disabled={removeMutation.isPending}
                      className="text-muted-foreground hover:text-destructive flex items-center gap-2 text-xs font-mono tracking-widest uppercase transition-colors"
                    >
                      <Trash2 className="w-4 h-4" /> <span className="hidden sm:inline">[ PURGE ]</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="lg:col-span-1">
            <div className="hud-border p-6 bg-card/50 sticky top-24">
              <h3 className="font-serif font-bold text-xl text-white uppercase tracking-wider mb-6 border-b border-primary/30 pb-2">TRANSACTION_SUMMARY</h3>
              
              <div className="flex flex-col gap-4 font-mono text-sm mb-6">
                <div className="flex justify-between text-muted-foreground uppercase">
                  <span>SUBTOTAL</span>
                  <span className="text-white">${cart.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground uppercase">
                  <span>SHIPPING</span>
                  <span className="text-primary">CALCULATED_NEXT</span>
                </div>
                <div className="flex justify-between text-muted-foreground uppercase">
                  <span>TAX</span>
                  <span className="text-primary">CALCULATED_NEXT</span>
                </div>
                
                <div className="h-px bg-primary/30 my-2"></div>
                
                <div className="flex justify-between items-end">
                  <span className="text-white font-bold tracking-widest uppercase">ESTIMATED_TOTAL</span>
                  <span className="text-2xl text-primary font-bold">${cart.total.toFixed(2)}</span>
                </div>
              </div>
              
              <Button asChild className="w-full py-6 rounded-none bg-primary text-primary-foreground hover:bg-secondary font-mono text-sm tracking-widest uppercase border border-primary hover:border-secondary transition-all">
                <Link href="/checkout" className="flex items-center justify-center gap-2">
                  [ PROCEED_TO_CHECKOUT ] <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
