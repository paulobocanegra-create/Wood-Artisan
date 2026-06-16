import { useListProducts, useListCategories, getListProductsQueryKey } from "@workspace/api-client-react";
import { useLocation, useSearch } from "wouter";
import { ProductCard } from "@/components/product-card";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function Shop() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const categoryParam = searchParams.get("category") || undefined;
  
  const [, setLocation] = useLocation();

  const { data: products, isLoading: productsLoading } = useListProducts(
    { category: categoryParam },
    { query: { queryKey: getListProductsQueryKey({ category: categoryParam }) } }
  );
  
  const { data: categories } = useListCategories();

  const handleCategorySelect = (cat?: string) => {
    if (cat) {
      setLocation(`/shop?category=${encodeURIComponent(cat)}`);
    } else {
      setLocation(`/shop`);
    }
  };

  return (
    <div className="container mx-auto px-4 md:px-6 py-12 md:py-20 flex flex-col md:flex-row gap-12 items-start">
      {/* Sidebar Filter */}
      <aside className="w-full md:w-64 shrink-0 sticky top-28">
        <h2 className="font-serif text-2xl text-foreground mb-6">Collection</h2>
        <div className="flex flex-col gap-3">
          <button
            onClick={() => handleCategorySelect()}
            className={cn(
              "text-left uppercase tracking-widest text-sm transition-colors hover:text-primary py-1",
              !categoryParam ? "text-primary font-medium" : "text-muted-foreground"
            )}
          >
            All Pieces
          </button>
          {categories?.map((cat) => (
            <button
              key={cat.name}
              onClick={() => handleCategorySelect(cat.name)}
              className={cn(
                "text-left uppercase tracking-widest text-sm transition-colors hover:text-primary flex justify-between items-center py-1",
                categoryParam === cat.name ? "text-primary font-medium" : "text-muted-foreground"
              )}
            >
              <span>{cat.name}</span>
              <span className="text-xs opacity-60">{cat.count}</span>
            </button>
          ))}
        </div>
      </aside>

      {/* Main Grid */}
      <div className="flex-1 w-full">
        {productsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
             {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="animate-pulse flex flex-col gap-4">
                  <div className="aspect-[4/5] bg-muted rounded-md" />
                  <div className="h-4 bg-muted w-2/3 rounded" />
                  <div className="h-4 bg-muted w-1/3 rounded" />
                </div>
              ))}
          </div>
        ) : products?.length === 0 ? (
          <div className="py-24 text-center border border-dashed border-border bg-card">
            <h3 className="font-serif text-xl mb-2 text-foreground">No pieces found</h3>
            <p className="text-muted-foreground">Try adjusting your category filter.</p>
            <button 
              onClick={() => handleCategorySelect()}
              className="mt-6 uppercase tracking-widest text-sm text-primary hover:underline"
            >
              View all pieces
            </button>
          </div>
        ) : (
          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {products?.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
