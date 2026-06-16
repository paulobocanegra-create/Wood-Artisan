import { useGetProduct, getGetProductQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { useCart } from "@/hooks/use-cart";
import { useState } from "react";
import { formatPrice } from "@/lib/utils";
import { motion } from "framer-motion";
import { ChevronLeft, Plus, Minus, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: product, isLoading } = useGetProduct(id, {
    query: { enabled: !!id, queryKey: getGetProductQueryKey(id) }
  });
  
  const { addItem } = useCart();
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAddToCart = () => {
    if (!product) return;
    setAdding(true);
    
    // Simulate slight delay for satisfying feedback
    setTimeout(() => {
      addItem({
        id: product.id,
        name: product.name,
        image: product.images?.[0] || "/images/placeholder.png",
        priceId: product.priceId,
        unitAmount: product.unitAmount,
        currency: product.currency
      }, quantity);
      
      setAdding(false);
      setAdded(true);
      toast({
        title: "Added to cart",
        description: `${quantity} × ${product.name} has been added to your bag.`,
      });
      
      setTimeout(() => setAdded(false), 2000);
    }, 400);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 md:py-24 animate-pulse flex flex-col md:flex-row gap-12">
        <div className="w-full md:w-1/2 aspect-square bg-muted rounded-md" />
        <div className="w-full md:w-1/2 space-y-6">
          <div className="h-8 bg-muted w-2/3 rounded" />
          <div className="h-6 bg-muted w-1/4 rounded" />
          <div className="space-y-3 mt-8">
            <div className="h-4 bg-muted w-full rounded" />
            <div className="h-4 bg-muted w-5/6 rounded" />
            <div className="h-4 bg-muted w-full rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h2 className="font-serif text-2xl mb-4">Piece not found</h2>
        <Link href="/shop" className="text-primary uppercase tracking-widest text-sm hover:underline">
          Return to Shop
        </Link>
      </div>
    );
  }

  const imageSrc = product.images?.[0] || "/images/placeholder.png";

  return (
    <div className="container mx-auto px-4 md:px-6 py-12 md:py-20">
      <Link href="/shop" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 text-sm uppercase tracking-widest transition-colors">
        <ChevronLeft className="w-4 h-4" /> Back to Shop
      </Link>

      <div className="flex flex-col md:flex-row gap-12 lg:gap-24">
        {/* Images */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full md:w-1/2"
        >
          <div className="aspect-square bg-card overflow-hidden">
            <img 
              src={imageSrc} 
              alt={product.name} 
              className="w-full h-full object-cover"
            />
          </div>
        </motion.div>

        {/* Product Info */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="w-full md:w-1/2 flex flex-col"
        >
          {product.category && (
            <span className="text-muted-foreground uppercase tracking-widest text-sm mb-4">
              {product.category}
            </span>
          )}
          
          <h1 className="text-3xl md:text-5xl font-serif text-foreground mb-4">
            {product.name}
          </h1>
          
          <p className="text-2xl text-muted-foreground mb-8">
            {formatPrice(product.unitAmount, product.currency)}
          </p>
          
          <div className="prose prose-sm prose-slate dark:prose-invert mb-10 text-muted-foreground leading-relaxed">
            {product.description ? (
              <p>{product.description}</p>
            ) : (
              <p>A beautiful handcrafted piece from the Geppetto workshop.</p>
            )}
          </div>
          
          <div className="grid grid-cols-2 gap-y-6 gap-x-8 mb-12 border-t border-border pt-8">
            {product.wood && (
              <div>
                <span className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">Wood Type</span>
                <span className="text-foreground">{product.wood}</span>
              </div>
            )}
            {product.dimensions && (
              <div>
                <span className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">Dimensions</span>
                <span className="text-foreground">{product.dimensions}</span>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-auto">
            <div className="flex items-center border border-border">
              <button 
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="p-4 text-foreground hover:bg-muted transition-colors disabled:opacity-50"
                disabled={quantity <= 1}
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-12 text-center text-lg">{quantity}</span>
              <button 
                onClick={() => setQuantity(quantity + 1)}
                className="p-4 text-foreground hover:bg-muted transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            
            <button
              onClick={handleAddToCart}
              disabled={adding || added}
              className="flex-1 bg-foreground text-background py-4 px-8 uppercase tracking-widest text-sm hover:bg-primary hover:text-primary-foreground transition-all flex items-center justify-center gap-2 disabled:opacity-90"
            >
              {adding ? (
                "Adding..."
              ) : added ? (
                <>
                  <Check className="w-5 h-5" /> Added to Bag
                </>
              ) : (
                "Add to Bag"
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
