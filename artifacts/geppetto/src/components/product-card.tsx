import { Link } from "wouter";
import { formatPrice } from "@/lib/utils";
import { motion } from "framer-motion";
import { useState } from "react";

export function ProductCard({ product, index = 0 }: { product: any, index?: number }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const imageSrc = product.images?.[0] || "/images/placeholder.png";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group relative flex flex-col gap-4"
    >
      <Link href={`/product/${product.id}`} className="block relative aspect-[4/5] overflow-hidden bg-muted rounded-md isolate">
        <div 
          className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10" 
        />
        <img
          src={imageSrc}
          alt={product.name}
          className={`object-cover w-full h-full transition-all duration-700 ease-out ${
            imageLoaded ? "scale-100 blur-0" : "scale-105 blur-md"
          } group-hover:scale-105`}
          onLoad={() => setImageLoaded(true)}
        />
        {product.featured && (
          <div className="absolute top-3 left-3 z-20 bg-background/90 backdrop-blur-sm px-3 py-1 text-xs uppercase tracking-widest text-foreground rounded-full">
            Featured
          </div>
        )}
      </Link>
      
      <div className="flex flex-col gap-1 px-1">
        <div className="flex justify-between items-start gap-4">
          <Link href={`/product/${product.id}`} className="font-serif text-lg text-foreground hover:text-primary transition-colors line-clamp-1">
            {product.name}
          </Link>
          <span className="text-muted-foreground">{formatPrice(product.unitAmount, product.currency)}</span>
        </div>
        {product.category && (
          <span className="text-sm text-muted-foreground uppercase tracking-wider">{product.category}</span>
        )}
      </div>
    </motion.div>
  );
}
