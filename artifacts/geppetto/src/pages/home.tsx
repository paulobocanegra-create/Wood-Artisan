import { useListFeaturedProducts, useListCategories, useGetCatalogSummary } from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ProductCard } from "@/components/product-card";
import { ArrowRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export function Home() {
  const { data: featuredProducts, isLoading: featuredLoading } = useListFeaturedProducts();
  const { data: categories, isLoading: categoriesLoading } = useListCategories();
  const { data: summary } = useGetCatalogSummary();

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative h-[85vh] w-full flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <video
            src="/videos/hero.mp4"
            poster="/images/hero.png"
            autoPlay
            loop
            muted
            playsInline
            aria-label="Geppetto Atelier"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/20" />
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto flex flex-col items-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-4xl md:text-6xl lg:text-7xl font-serif text-white mb-6 drop-shadow-md"
          >
            Crafted for a Lifetime
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="text-lg md:text-xl text-white/90 font-light max-w-2xl mx-auto mb-10 drop-shadow-sm"
          >
            Heirloom-quality wood pieces, hand-carved in our Mediterranean workshop. Sun-drenched, unhurried, and rooted in tradition.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
          >
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 bg-white text-foreground px-8 py-4 uppercase tracking-widest text-sm hover:bg-primary hover:text-primary-foreground transition-all duration-300"
            >
              Explore Collection
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Brand Story */}
      <section className="py-24 bg-card">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="aspect-square relative overflow-hidden"
            >
              <img 
                src="/images/brand-story.png" 
                alt="Master carpenter working"
                className="w-full h-full object-cover"
              />
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="flex flex-col gap-6"
            >
              <h2 className="text-3xl md:text-4xl font-serif text-foreground">The Art of Patience</h2>
              <p className="text-muted-foreground text-lg leading-relaxed">
                In a world obsessed with speed, we choose the slow path. Every piece of aged oak and walnut is selected by hand, carved with intention, and finished to honor its natural grain. 
              </p>
              <p className="text-muted-foreground text-lg leading-relaxed">
                The smell of sawdust, the warmth of the Mediterranean sun, the steady rhythm of hand tools—this is what goes into the furniture that will live in your home for generations.
              </p>
              
              {summary && (
                <div className="grid grid-cols-2 gap-8 mt-8 border-t border-border pt-8">
                  <div>
                    <p className="text-3xl font-serif text-foreground">{summary.totalProducts}</p>
                    <p className="text-sm uppercase tracking-wider text-muted-foreground">Unique Pieces</p>
                  </div>
                  <div>
                    <p className="text-3xl font-serif text-foreground">
                      {summary.minPrice ? formatPrice(summary.minPrice, summary.currency) : "—"}
                    </p>
                    <p className="text-sm uppercase tracking-wider text-muted-foreground">Starting At</p>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Pieces */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-serif text-foreground mb-4">Featured Pieces</h2>
              <p className="text-muted-foreground">Highlights from the workshop floor.</p>
            </div>
            <Link href="/shop" className="hidden md:flex items-center gap-2 text-primary hover:text-primary/80 transition-colors uppercase tracking-widest text-sm">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          {featuredLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="animate-pulse flex flex-col gap-4">
                  <div className="aspect-[4/5] bg-muted rounded-md" />
                  <div className="h-4 bg-muted w-2/3 rounded" />
                  <div className="h-4 bg-muted w-1/3 rounded" />
                </div>
              ))}
            </div>
          ) : featuredProducts?.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredProducts.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          ) : (
            <div className="text-center py-24 text-muted-foreground">
              <p>No featured products available at the moment.</p>
            </div>
          )}
          
          <div className="mt-12 flex justify-center md:hidden">
            <Link href="/shop" className="inline-flex items-center gap-2 bg-foreground text-background px-6 py-3 uppercase tracking-widest text-sm hover:bg-primary hover:text-primary-foreground transition-all">
              View All Collection
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-24 bg-card border-t border-border">
        <div className="container mx-auto px-4 md:px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-serif text-foreground mb-12">Browse by Category</h2>
          
          {categoriesLoading ? (
            <div className="flex flex-wrap justify-center gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 w-32 bg-muted animate-pulse rounded-full" />
              ))}
            </div>
          ) : categories?.length ? (
            <div className="flex flex-wrap justify-center gap-4">
              {categories.map((cat, i) => (
                <motion.div
                  key={cat.name}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Link
                    href={`/shop?category=${encodeURIComponent(cat.name)}`}
                    className="inline-flex items-center justify-center px-6 py-3 border border-border bg-background hover:border-primary hover:text-primary transition-colors text-sm uppercase tracking-widest"
                  >
                    {cat.name} <span className="ml-2 text-muted-foreground">({cat.count})</span>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
