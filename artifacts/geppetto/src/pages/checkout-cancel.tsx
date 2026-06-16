import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

export function CheckoutCancel() {
  return (
    <div className="container mx-auto px-4 py-24 min-h-[70vh] flex flex-col items-center justify-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-md"
      >
        <div className="w-20 h-20 bg-muted text-muted-foreground rounded-full flex items-center justify-center mx-auto mb-6">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </div>
        <h1 className="text-3xl md:text-4xl font-serif text-foreground mb-4">Checkout Canceled</h1>
        <p className="text-muted-foreground text-lg mb-10 leading-relaxed">
          Your order has not been placed and no charges were made. Your items are still in your bag.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/cart"
            className="inline-flex items-center justify-center gap-2 bg-foreground text-background px-8 py-4 uppercase tracking-widest text-sm hover:bg-primary hover:text-primary-foreground transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Return to Bag
          </Link>
          <Link
            href="/shop"
            className="inline-flex items-center justify-center gap-2 border border-border bg-transparent text-foreground px-8 py-4 uppercase tracking-widest text-sm hover:border-primary hover:text-primary transition-all"
          >
            Browse Shop
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
