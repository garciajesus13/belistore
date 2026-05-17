import { Link } from "wouter";
import { Product } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/product/${product.id}`} className="block group">
      <div className="hud-border bg-card p-4 transition-all duration-300 hover:border-secondary hover:shadow-[0_0_15px_rgba(255,0,255,0.3)] relative overflow-hidden h-full flex flex-col">
        {/* Scanning line effect on hover */}
        <div className="absolute top-0 left-0 w-full h-[2px] bg-secondary opacity-0 group-hover:opacity-100 group-hover:animate-[scan_2s_linear_infinite] z-10 pointer-events-none"></div>
        
        <div className="relative aspect-square mb-4 overflow-hidden bg-muted border border-primary/20 flex items-center justify-center">
          {product.imageUrl ? (
            <img 
              src={product.imageUrl} 
              alt={product.name} 
              className="object-cover w-full h-full opacity-80 group-hover:opacity-100 transition-opacity mix-blend-luminosity filter contrast-125"
            />
          ) : (
            <div className="text-muted-foreground font-mono text-xs">[IMG_MISSING]</div>
          )}
          
          {product.featured && (
            <div className="absolute top-2 right-2">
              <Badge className="bg-primary text-primary-foreground border-none rounded-none uppercase text-[10px] tracking-wider animate-pulse">
                [ RARE_DROP ]
              </Badge>
            </div>
          )}
          
          {!product.inStock && (
            <div className="absolute inset-0 bg-background/80 flex items-center justify-center backdrop-blur-sm">
              <span className="text-destructive font-bold uppercase tracking-widest border border-destructive px-2 py-1 rotate-12">
                DEPLETED
              </span>
            </div>
          )}
        </div>
        
        <div className="flex flex-col flex-1">
          <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1 flex justify-between">
            <span>// {product.category}</span>
            <span>ID:{product.id.toString().padStart(4, '0')}</span>
          </div>
          <h3 className="font-serif font-bold text-lg leading-tight mb-2 group-hover:text-secondary transition-colors line-clamp-2">
            {product.name}
          </h3>
          <div className="mt-auto pt-4 flex items-center justify-between border-t border-primary/20">
            <span className="font-mono text-xl text-primary">${product.price.toFixed(2)}</span>
            <span className="text-xs text-muted-foreground uppercase group-hover:text-primary transition-colors">
              [ INSPECT ]
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
