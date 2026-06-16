import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useGetOrderSummary, getGetOrderSummaryQueryKey } from "@workspace/api-client-react";
import { useCart } from "@/hooks/use-cart";
import { formatPrice } from "@/lib/utils";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export function CheckoutSuccess() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const sessionId = searchParams.get("session_id");
  const { clearCart } = useCart();

  const { data: order, isLoading, isError } = useGetOrderSummary(sessionId || "", {
    query: {
      enabled: !!sessionId,
      queryKey: getGetOrderSummaryQueryKey(sessionId || "")
    }
  });

  useEffect(() => {
    if (sessionId) {
      clearCart();
    }
  }, [sessionId, clearCart]);

  if (!sessionId || isError) {
    return (
      <div className="container mx-auto px-4 py-24 text-center min-h-[60vh] flex flex-col items-center justify-center">
        <h2 className="font-serif text-2xl mb-4 text-foreground">Order session not found</h2>
        <p className="text-muted-foreground mb-8">We couldn't retrieve your order details.</p>
        <Link href="/shop" className="text-primary uppercase tracking-widest text-sm hover:underline">
          Return to Shop
        </Link>
      </div>
    );
  }

  if (isLoading || !order) {
    return (
      <div className="container mx-auto px-4 py-24 text-center min-h-[60vh] flex flex-col items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-16 h-16 bg-muted rounded-full mb-6" />
          <div className="h-8 bg-muted w-64 rounded mb-4" />
          <div className="h-4 bg-muted w-48 rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16 md:py-24 max-w-3xl">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card p-8 md:p-12 border border-border text-center mb-12"
      >
        <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h1 className="text-3xl md:text-4xl font-serif text-foreground mb-4">Order Confirmed</h1>
        <p className="text-muted-foreground text-lg mb-2">Thank you for your purchase.</p>
        {order.customerEmail && (
          <p className="text-muted-foreground">
            A confirmation email has been sent to <span className="text-foreground">{order.customerEmail}</span>.
          </p>
        )}
      </motion.div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="space-y-8"
      >
        <h2 className="font-serif text-2xl text-foreground border-b border-border pb-4">Order Details</h2>
        
        <div className="space-y-6">
          {order.lines.map((line, i) => (
            <div key={i} className="flex justify-between items-center text-lg">
              <div className="flex gap-4 items-center">
                <span className="text-muted-foreground">{line.quantity} ×</span>
                <span className="text-foreground">{line.name}</span>
              </div>
              <span className="text-muted-foreground">
                {formatPrice(line.amountTotal, order.currency)}
              </span>
            </div>
          ))}
        </div>
        
        <div className="border-t border-border pt-6 flex justify-between items-center text-xl font-medium text-foreground">
          <span>Total Paid</span>
          <span>{order.amountTotal ? formatPrice(order.amountTotal, order.currency) : "—"}</span>
        </div>
        
        <div className="pt-12 text-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-primary uppercase tracking-widest text-sm hover:text-primary/80 transition-colors"
          >
            Continue Shopping <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
