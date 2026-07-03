import * as React from "react"
import { Link, useLocation } from "wouter"
import { cn } from "@/lib/utils"
import { Camera, Image as ImageIcon, Sparkles } from "lucide-react"

export function Shell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation()

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <aside className="w-full md:w-64 border-r border-border bg-card flex-shrink-0 flex flex-col">
        <div className="p-6 md:p-8 flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-serif text-xl tracking-tight font-semibold">Studio</span>
        </div>
        
        <nav className="flex-1 px-4 md:px-6 space-y-2 pb-8">
          <Link 
            href="/" 
            className={cn(
              "flex items-center gap-3 px-4 py-3 text-sm transition-colors duration-200",
              location === "/" 
                ? "bg-secondary text-secondary-foreground font-medium" 
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
            )}
          >
            <Camera className="w-4 h-4" />
            <span>Création</span>
          </Link>
          
          <Link 
            href="/galerie" 
            className={cn(
              "flex items-center gap-3 px-4 py-3 text-sm transition-colors duration-200",
              location === "/galerie" 
                ? "bg-secondary text-secondary-foreground font-medium" 
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
            )}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Galerie</span>
          </Link>
        </nav>
        
        <div className="p-6 border-t border-border mt-auto">
          <p className="text-xs text-muted-foreground">Fashion AI Studio &copy; 2024</p>
        </div>
      </aside>
      
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
