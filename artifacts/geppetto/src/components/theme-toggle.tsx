import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "p-2 text-foreground hover:text-primary transition-colors",
        className
      )}
    >
      {mounted && isDark ? (
        <Sun className="w-5 h-5 stroke-[1.5]" />
      ) : (
        <Moon className="w-5 h-5 stroke-[1.5]" />
      )}
    </button>
  );
}
