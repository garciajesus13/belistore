import { useState, useRef } from "react";
import { useRoute, useLocation, Link } from "wouter";
import { 
  useGetProduct, 
  useAddToCart,
  getGetProductQueryKey,
  getGetCartQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getSessionId } from "@/lib/session";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Terminal, Shield, Crosshair, Cpu, ArrowLeft } from "lucide-react";

export default function ProductDetail() {
  const [, params] = useRoute("/product/:id");
  const [, setLocation] = useLocation();
  const id = params?.id ? parseInt(params.id) : 0;
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const sessionId = getSessionId();
  
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState<number>(0);
  
  const { data: product, isLoading, isError } = useGetProduct(id, {
    query: {
      enabled: !!id,
      queryKey: getGetProductQueryKey(id)
    }
  });
  
  const addToCartMutation = useAddToCart();
  const mutateRef = useRef(addToCartMutation.mutate);
  mutateRef.current = addToCartMutation.mutate;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-4">
          <Terminal className="w-8 h-8 text-primary animate-pulse" />
          <span className="font-mono text-primary uppercase tracking-widest glitch-text" data-text="FETCHING_DATA...">FETCHING_DATA...</span>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="hud-border p-8 text-center max-w-md bg-card/30">
          <Shield className="w-12 h-12 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-serif text-white uppercase tracking-wider mb-2">ACCESS_DENIED</h2>
          <p className="text-muted-foreground font-mono text-sm mb-6">Product record corrupted or missing from database.</p>
          <Button asChild className="rounded-none border-primary text-primary font-mono uppercase tracking-widest hover:bg-primary/20" variant="outline">
            <Link href="/shop">[ RETURN_TO_ARMORY ]</Link>
          </Button>
        </div>
      </div>
    );
  }

  const images = [product.imageUrl];
  if (product.imageUrl2) images.push(product.imageUrl2);

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast({
        title: "SYS_ERROR",
        description: "PLEASE SELECT A SIZE PARAMETER",
        variant: "destructive",
      });
      return;
    }

    mutateRef.current(
      { data: { sessionId, productId: product.id, size: selectedSize, quantity } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({
            title: "SYS_SUCCESS",
            description: "ITEM ADDED TO INVENTORY",
            className: "bg-primary text-primary-foreground border-primary rounded-none font-mono",
          });
        },
        onError: () => {
          toast({
            title: "SYS_ERROR",
            description: "FAILED TO ADD ITEM",
            variant: "destructive",
          });
        }
      }
    );
  };

  return (
    <div className="flex flex-col gap-8 pb-12">
      <div className="flex items-center gap-4 border-b border-primary/30 pb-4">
        <Button variant="ghost" size="sm" asChild className="text-muted-foreground hover:text-primary rounded-none">
          <Link href="/shop" className="flex items-center gap-2 font-mono uppercase tracking-widest">
            <ArrowLeft className="w-4 h-4" /> [ BACK ]
          </Link>
        </Button>
        <div className="h-4 w-px bg-primary/30"></div>
        <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
          {product.category} // {product.id.toString().padStart(4, '0')}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Visual Feed */}
        <div className="flex flex-col gap-4">
          <div className="hud-border relative aspect-square bg-muted/20 overflow-hidden flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent pointer-events-none"></div>
            {product.featured && (
              <Badge className="absolute top-4 left-4 bg-secondary text-white rounded-none border-none uppercase tracking-widest font-mono z-10">
                [ RARE_DROP ]
              </Badge>
            )}
            {images[activeImage] ? (
              <img 
                src={images[activeImage]} 
                alt={product.name} 
                className="w-full h-full object-cover relative z-0 mix-blend-luminosity filter contrast-125"
              />
            ) : (
              <div className="text-muted-foreground font-mono">[NO_VISUAL_DATA]</div>
            )}
            
            {/* Scanline overlay */}
            <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(rgba(0,255,68,0.1)_1px,transparent_1px)] bg-[length:100%_4px] pointer-events-none z-10 opacity-30"></div>
          </div>
          
          {images.length > 1 && (
            <div className="flex gap-4">
              {images.map((img, idx) => (
                <button 
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`w-24 h-24 hud-border overflow-hidden relative ${activeImage === idx ? 'border-primary ring-1 ring-primary' : 'border-primary/30 opacity-60 hover:opacity-100'}`}
                >
                  <img src={img} alt={`View ${idx+1}`} className="w-full h-full object-cover mix-blend-luminosity" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Intel */}
        <div className="flex flex-col">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-white mb-2 uppercase leading-tight">{product.name}</h1>
          <div className="font-mono text-2xl text-primary mb-8 tracking-widest">${product.price.toFixed(2)}</div>
          
          <div className="hud-border p-6 bg-card/30 mb-8">
            <div className="flex items-center gap-2 text-primary font-mono text-sm uppercase tracking-widest mb-4 pb-2 border-b border-primary/30">
              <Crosshair className="w-4 h-4" />
              <span>SPECIFICATIONS</span>
            </div>
            <p className="text-muted-foreground font-mono leading-relaxed text-sm mb-6">
              {product.description}
            </p>
            
            {product.tags && product.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2">
                {product.tags.map(tag => (
                  <span key={tag} className="text-[10px] uppercase font-mono tracking-widest px-2 py-1 bg-primary/10 text-primary border border-primary/30">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-6 mb-8">
            <div>
              <div className="flex justify-between items-end mb-3">
                <span className="font-mono text-sm uppercase tracking-widest text-white">SELECT_SIZE:</span>
                <span className="font-mono text-[10px] text-muted-foreground">[MEASUREMENT_DATA]</span>
              </div>
              <div className="grid grid-cols-4 gap-3">
                {product.sizes.map(size => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`font-mono text-sm uppercase tracking-wider py-3 border transition-colors ${
                      selectedSize === size 
                        ? 'border-primary bg-primary text-primary-foreground shadow-[0_0_10px_rgba(0,255,68,0.5)]' 
                        : 'border-primary/30 bg-transparent text-muted-foreground hover:border-primary/80 hover:text-white'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="font-mono text-sm uppercase tracking-widest text-white mb-3 block">QUANTITY:</span>
              <div className="flex items-center">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 border border-primary/30 bg-card text-white hover:bg-primary/20 flex items-center justify-center font-mono"
                >-</button>
                <div className="w-16 h-10 border-t border-b border-primary/30 bg-background text-primary font-mono flex items-center justify-center">
                  {quantity}
                </div>
                <button 
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 border border-primary/30 bg-card text-white hover:bg-primary/20 flex items-center justify-center font-mono"
                >+</button>
              </div>
            </div>
          </div>

          {product.inStock ? (
            <Button 
              onClick={handleAddToCart}
              disabled={addToCartMutation.isPending}
              className="w-full py-8 rounded-none bg-primary text-primary-foreground hover:bg-secondary font-mono text-lg tracking-widest uppercase border border-primary hover:border-secondary transition-all group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-white/20 w-0 group-hover:w-full transition-all duration-300 ease-out z-0"></div>
              <span className="relative z-10 flex items-center gap-2">
                {addToCartMutation.isPending ? (
                  <><Cpu className="w-5 h-5 animate-spin" /> PROCESSING...</>
                ) : (
                  <><Terminal className="w-5 h-5" /> [ ADD_TO_INVENTORY ]</>
                )}
              </span>
            </Button>
          ) : (
            <Button 
              disabled 
              variant="outline"
              className="w-full py-8 rounded-none border-destructive text-destructive font-mono text-lg tracking-widest uppercase opacity-80"
            >
              [ ASSET_DEPLETED ]
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
