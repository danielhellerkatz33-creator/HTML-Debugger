import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Users, 
  Trophy, 
  CalendarDays, 
  Building2, 
  Settings,
  Upload
} from "lucide-react";
import { motion } from "framer-motion";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: Users, label: "Roster", href: "/roster" },
  { icon: Trophy, label: "Titles", href: "/titles" },
  { icon: CalendarDays, label: "Calendar", href: "/calendar" },
  { icon: Building2, label: "Office", href: "/office" },
  { icon: Upload, label: "Bilder Import", href: "/upload" },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="w-64 h-screen border-r border-white/5 bg-card/50 backdrop-blur-xl fixed left-0 top-0 flex flex-col z-50">
      <div className="h-16 flex items-center px-6 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-md bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center shadow-[0_0_15px_rgba(39,199,255,0.3)]">
            <span className="font-bold text-black font-mono">PDC</span>
          </div>
          <span className="font-sans font-bold text-lg tracking-wider text-white">MANAGER</span>
        </div>
      </div>

      <nav className="flex-1 py-6 px-4 space-y-1">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href} className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 group relative overflow-hidden",
              isActive 
                ? "text-white" 
                : "text-muted-foreground hover:text-white hover:bg-white/5"
            )}>
              {isActive && (
                <motion.div 
                  layoutId="sidebar-active"
                  className="absolute inset-0 bg-primary/10 border-l-2 border-primary"
                  initial={false}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <item.icon className={cn(
                "w-5 h-5 relative z-10 transition-colors", 
                isActive ? "text-primary" : "text-muted-foreground group-hover:text-primary/70"
              )} />
              <span className="relative z-10 font-sans tracking-wide uppercase">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5">
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-colors cursor-pointer group">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-xs font-bold text-white shadow-lg">
            GM
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-white group-hover:text-primary transition-colors">Admin User</span>
            <span className="text-[10px] text-muted-foreground font-mono">SYSTEM_ADMIN</span>
          </div>
          <Settings className="w-4 h-4 ml-auto text-muted-foreground group-hover:animate-spin" />
        </div>
      </div>
    </div>
  );
}
