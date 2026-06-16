import { Link, useLocation } from "wouter";
import { useCart } from "@/hooks/use-cart";
import { ShoppingBag, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { totalItems } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    setMobileMenuOpen(false);
  }, [location]);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background selection:bg-primary/20">
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-50 transition-all duration-300 ease-in-out border-b border-transparent",
          isScrolled ? "bg-background/95 backdrop-blur-md border-border shadow-sm py-3" : "bg-transparent py-5"
        )}
      >
        <div className="container mx-auto px-4 md:px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <span className="font-serif text-2xl font-light tracking-tight text-foreground group-hover:text-primary transition-colors">
              Geppetto
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <Link
              href="/"
              className={cn(
                "text-sm uppercase tracking-widest transition-colors hover:text-primary",
                location === "/" ? "text-primary font-medium" : "text-muted-foreground"
              )}
            >
              Atelier
            </Link>
            <Link
              href="/shop"
              className={cn(
                "text-sm uppercase tracking-widest transition-colors hover:text-primary",
                location === "/shop" ? "text-primary font-medium" : "text-muted-foreground"
              )}
            >
              Shop
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <ThemeToggle />

            <Link href="/cart" className="relative p-2 text-foreground hover:text-primary transition-colors">
              <ShoppingBag className="w-5 h-5 stroke-[1.5]" />
              {totalItems > 0 && (
                <span className="absolute top-0 right-0 w-4 h-4 bg-primary text-primary-foreground rounded-full text-[10px] font-medium flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>

            <button
              className="p-2 md:hidden text-foreground hover:text-primary"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 bg-background pt-24 px-6 md:hidden"
          >
            <nav className="flex flex-col gap-6 text-center">
              <Link
                href="/"
                className="text-2xl font-serif tracking-tight text-foreground hover:text-primary"
              >
                Atelier
              </Link>
              <Link
                href="/shop"
                className="text-2xl font-serif tracking-tight text-foreground hover:text-primary"
              >
                Shop
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 pt-20 flex flex-col">{children}</main>

      <footer className="bg-card border-t border-border mt-auto">
        <div className="container mx-auto px-4 md:px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left">
            <div>
              <span className="font-serif text-2xl font-light tracking-tight text-foreground block mb-4">
                Geppetto
              </span>
              <p className="text-muted-foreground leading-relaxed max-w-xs mx-auto md:mx-0">
                Handmade, heirloom-quality wood pieces crafted with intention in our sun-drenched Mediterranean workshop.
              </p>
            </div>
            <div>
              <h3 className="font-serif text-lg mb-4 text-foreground">Explore</h3>
              <ul className="space-y-3 text-muted-foreground">
                <li><Link href="/" className="hover:text-primary transition-colors">The Atelier</Link></li>
                <li><Link href="/shop" className="hover:text-primary transition-colors">Our Collection</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-serif text-lg mb-4 text-foreground">Connect</h3>
              <ul className="space-y-3 text-muted-foreground">
                <li><span className="hover:text-primary transition-colors cursor-pointer">Instagram</span></li>
                <li><span className="hover:text-primary transition-colors cursor-pointer">Journal</span></li>
                <li><span className="hover:text-primary transition-colors cursor-pointer">Contact</span></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border mt-16 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} Geppetto Atelier. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
