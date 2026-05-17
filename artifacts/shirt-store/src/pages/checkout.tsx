import { useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  useGetCart, 
  useCreateOrder,
  getGetCartQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getSessionId } from "@/lib/session";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Terminal, CreditCard, ShieldCheck } from "lucide-react";

const checkoutSchema = z.object({
  name: z.string().min(2, "REQUIRED: OPERATIVE NAME INVALID"),
  email: z.string().email("REQUIRED: INVALID COMM_LINK"),
  address: z.string().min(5, "REQUIRED: DROP_ZONE INVALID"),
});

export default function Checkout() {
  const [, setLocation] = useLocation();
  const sessionId = getSessionId();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: cart, isLoading } = useGetCart(
    { sessionId }, 
    { query: { enabled: !!sessionId, queryKey: getGetCartQueryKey({ sessionId }) } }
  );

  const createOrderMutation = useCreateOrder();
  const mutateRef = useRef(createOrderMutation.mutate);
  mutateRef.current = createOrderMutation.mutate;

  const form = useForm<z.infer<typeof checkoutSchema>>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: "",
      email: "",
      address: "",
    },
  });

  useEffect(() => {
    if (!isLoading && (!cart || !cart.items || cart.items.length === 0)) {
      setLocation("/cart");
    }
  }, [cart, isLoading, setLocation]);

  const onSubmit = (values: z.infer<typeof checkoutSchema>) => {
    mutateRef.current(
      { 
        data: { 
          sessionId, 
          name: values.name, 
          email: values.email, 
          address: values.address 
        } 
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({
            title: "TRANSACTION_COMPLETE",
            description: "ORDER SECURED. AWAIT DEPLOYMENT.",
            className: "bg-primary text-primary-foreground border-primary rounded-none font-mono",
          });
          // For now just clear and go home. Real app might have an order success page.
          setLocation("/"); 
        },
        onError: () => {
          toast({
            title: "TRANSACTION_FAILED",
            description: "ERROR COMMUNICATING WITH MAINFRAME",
            variant: "destructive",
          });
        }
      }
    );
  };

  if (isLoading || !cart || cart.items.length === 0) {
    return <div className="h-[50vh] flex items-center justify-center font-mono text-primary animate-pulse">[PROCESSING_DATA...]</div>;
  }

  return (
    <div className="flex flex-col gap-8 pb-12 max-w-5xl mx-auto">
      <div className="flex items-center gap-3 border-b border-primary/30 pb-4">
        <CreditCard className="w-8 h-8 text-primary" />
        <div>
          <h1 className="text-3xl font-serif font-bold text-white uppercase tracking-wider">SECURE_CHECKOUT</h1>
          <p className="font-mono text-xs text-muted-foreground uppercase tracking-widest mt-1">CONNECTION_ENCRYPTED // AES-256</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Form */}
        <div className="hud-border p-6 bg-card/30">
          <div className="flex items-center gap-2 text-primary font-mono text-sm uppercase tracking-widest mb-6 border-b border-primary/30 pb-2">
            <Terminal className="w-4 h-4" />
            <span>OPERATIVE_DETAILS</span>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-mono text-muted-foreground uppercase tracking-widest text-xs">OPERATIVE_NAME</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="ENTER_DESIGNATION..." 
                        className="rounded-none border-primary/50 bg-background/50 font-mono focus-visible:ring-primary focus-visible:border-primary text-white h-12"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage className="font-mono text-[10px] text-destructive uppercase" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-mono text-muted-foreground uppercase tracking-widest text-xs">COMM_LINK [EMAIL]</FormLabel>
                    <FormControl>
                      <Input 
                        type="email"
                        placeholder="SECURE@LINK.NET" 
                        className="rounded-none border-primary/50 bg-background/50 font-mono focus-visible:ring-primary focus-visible:border-primary text-white h-12"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage className="font-mono text-[10px] text-destructive uppercase" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-mono text-muted-foreground uppercase tracking-widest text-xs">DROP_ZONE [ADDRESS]</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="ENTER_COORDINATES..." 
                        className="rounded-none border-primary/50 bg-background/50 font-mono focus-visible:ring-primary focus-visible:border-primary text-white h-12"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage className="font-mono text-[10px] text-destructive uppercase" />
                  </FormItem>
                )}
              />

              <div className="pt-6 border-t border-primary/30 mt-8">
                <Button 
                  type="submit" 
                  disabled={createOrderMutation.isPending}
                  className="w-full py-8 rounded-none bg-primary text-primary-foreground hover:bg-secondary font-mono text-lg tracking-widest uppercase border border-primary hover:border-secondary transition-all"
                >
                  {createOrderMutation.isPending ? (
                    "[ TRANSMITTING_FUNDS... ]"
                  ) : (
                    "[ FINALIZE_TRANSACTION ]"
                  )}
                </Button>
                <div className="mt-4 flex items-center justify-center gap-2 text-xs font-mono text-muted-foreground">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  <span>TRANSMISSION_SECURE</span>
                </div>
              </div>
            </form>
          </Form>
        </div>

        {/* Order Summary */}
        <div>
          <div className="hud-border p-6 bg-primary/5 sticky top-24">
            <h3 className="font-serif font-bold text-xl text-white uppercase tracking-wider mb-6 border-b border-primary/30 pb-2">ACQUISITION_MANIFEST</h3>
            
            <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
              {cart.items.map(item => (
                <div key={item.id} className="flex justify-between items-center text-sm font-mono pb-4 border-b border-primary/10 last:border-0">
                  <div className="flex-1 pr-4">
                    <div className="text-white uppercase tracking-wider line-clamp-1">{item.productName}</div>
                    <div className="text-muted-foreground text-xs mt-1">SZ:{item.size} QTY:{item.quantity}</div>
                  </div>
                  <div className="text-primary font-bold tracking-widest">
                    ${(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            <div className="h-px bg-primary/30 my-4"></div>
            
            <div className="flex justify-between items-end pt-2">
              <span className="text-white font-bold tracking-widest uppercase font-mono">TOTAL_FUNDS_REQ</span>
              <span className="text-3xl text-primary font-bold font-mono">${cart.total.toFixed(2)}</span>
            </div>
            
            <div className="mt-8 p-4 border border-primary/20 bg-background/50">
              <p className="font-mono text-[10px] text-muted-foreground uppercase leading-relaxed text-justify">
                BY FINALIZING THIS TRANSACTION, THE OPERATIVE AGREES TO ALL VOID_MERCH PROTOCOLS. DEPLOYMENT TIMELINES VARY BY SECTOR. ALL ACQUISITIONS ARE FINAL UNLESS CORRUPTED DURING TRANSIT.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
