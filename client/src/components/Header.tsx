import { Search, Bell } from "lucide-react";

export function Header({ title }: { title: string }) {
  return (
    <header className="h-16 border-b border-white/5 bg-background/50 backdrop-blur-sm sticky top-0 z-40 flex items-center justify-between px-8">
      <h1 className="text-2xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60">
        {title}
      </h1>

      <div className="flex items-center gap-6">
        <div className="relative group">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input 
            type="text" 
            placeholder="SEARCH DATABASE..." 
            className="h-9 w-64 pl-10 pr-4 bg-white/5 border border-white/10 rounded-full text-sm font-mono text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
          />
        </div>

        <button className="relative w-9 h-9 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors group">
          <Bell className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
          <span className="absolute top-2 right-2.5 w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(39,199,255,0.8)] animate-pulse" />
        </button>
      </div>
    </header>
  );
}
