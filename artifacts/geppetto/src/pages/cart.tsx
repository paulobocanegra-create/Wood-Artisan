import { useCart } from "@/hooks/use-cart";
import { Link } from "wouter";
import { formatPrice } from "@/lib/utils";
import { useCreateCheckout } from "@workspace/api-client-react";
import { Trash2, Plus, Minus, ArrowRight, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function Cart() {
  const { items, updateQuantity, removeItem, subtotal } = useCart();
  const createCheckout = useCreateCheckout();

  const handleCheckout = () => {
    if (items.length === 0) return;
    
    createCheckout.mutate(
      {
        data: {
          items: items.map((item) => ({
            priceId: item.priceId,
            quantity: item.quantity,
          })),
        },
      },
      {
        onSuccess: (data) => {
          // Stripe Checkout cannot load inside an iframe (it blocks framing),
          // so when the storefront is running framed (e.g. the Replit preview)
          // open Checkout in a new top-level tab. In a normal top-level tab
          // (production) redirect in place.
          const isFramed = window.self !== window.top;
          if (isFramed) {
            window.open(data.url, "_blank", "noopener,noreferrer");
          } else {
            window.location.href = data.url;
          }
        },
      }
    );
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 flex flex-col items-center justify-center min-h-[60vh]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="w-24 h-24 bg-card rounded-full flex items-center justify-center mx-auto mb-6 text-muted-foreground">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>
          </div>
          <h2 className="font-serif text-3xl text-foreground mb-4">Your bag is empty</h2>
          <p className="text-muted-foreground mb-8">Pieces added to your cart will appear here.</p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 bg-foreground text-background px-8 py-4 uppercase tracking-widest text-sm hover:bg-primary hover:text-primary-foreground transition-all"
          >
            Continue Browsing
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 md:px-6 py-12 md:py-20">
      <h1 className="text-3xl md:text-4xl font-serif text-foreground mb-12">Your Bag</h1>

      <div className="flex flex-col lg:flex-row gap-12 lg:gap-24">
        {/* Cart Items */}
        <div className="w-full lg:w-2/3">
          <div className="border-t border-border">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0, transition: { duration: 0.2 } }}
                  className="py-8 border-b border-border flex flex-col sm:flex-row gap-6 items-start sm:items-center"
                >
                  <Link href={`/product/${item.id}`} className="shrink-0">
                    <div className="w-24 h-32 bg-card overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  </Link>
                  
                  <div className="flex-1 flex flex-col gap-2">
                    <div className="flex justify-between items-start">
                      <Link href={`/product/${item.id}`} className="font-serif text-xl hover:text-primary transition-colors">
                        {item.name}
                      </Link>
                      <span className="text-lg text-muted-foreground hidden sm:block">
                        {formatPrice(item.unitAmount * item.quantity, item.currency)}
                      </span>
                    </div>
                    
                    <span className="text-muted-foreground text-sm">
                      {formatPrice(item.unitAmount, item.currency)} each
                    </span>

                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center border border-border">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-2 text-foreground hover:bg-muted transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-10 text-center text-sm">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-2 text-foreground hover:bg-muted transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <span className="text-lg text-foreground sm:hidden">
                          {formatPrice(item.unitAmount * item.quantity, item.currency)}
                        </span>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1 text-sm uppercase tracking-widest"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span className="hidden sm:inline">Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Order Summary */}
        <div className="w-full lg:w-1/3">
          <div className="bg-card p-8 sticky top-28">
            <h2 className="font-serif text-2xl text-foreground mb-6">Order Summary</h2>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal, items[0]?.currency || "USD")}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="border-t border-border pt-4 flex justify-between text-foreground font-medium text-lg">
                <span>Total</span>
                <span>{formatPrice(subtotal, items[0]?.currency || "USD")}</span>
              </div>
            </div>
            
            <button
              onClick={handleCheckout}
              disabled={createCheckout.isPending}
              className="w-full bg-foreground text-background py-4 px-6 uppercase tracking-widest text-sm hover:bg-primary hover:text-primary-foreground transition-all flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {createCheckout.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Processing
                </>
              ) : (
                <>
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
            
            <p className="text-center text-xs text-muted-foreground mt-6">
              Secure checkout provided by Stripe
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
