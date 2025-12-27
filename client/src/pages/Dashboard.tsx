import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { usePlayers } from "@/hooks/use-players";
import { useLogs } from "@/hooks/use-logs";
import { motion } from "framer-motion";
import { 
  Users, 
  Activity, 
  UserMinus, 
  TrendingUp,
  Plus,
  Calendar as CalendarIcon,
  FileText
} from "lucide-react";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";

function KPICard({ title, value, icon: Icon, trend, color }: any) {
  return (
    <div className="cyber-panel rounded-xl p-6 hover:translate-y-[-2px] transition-transform duration-300">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-lg bg-${color}-500/10 border border-${color}-500/20`}>
          <Icon className={`w-6 h-6 text-${color}-400`} />
        </div>
        {trend && (
          <span className="text-xs font-mono text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded border border-emerald-400/20">
            {trend}
          </span>
        )}
      </div>
      <h3 className="text-3xl font-bold text-white mb-1 font-mono tracking-tighter">{value}</h3>
      <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">{title}</p>
    </div>
  );
}

export default function Dashboard() {
  const { data: players } = usePlayers();
  const { data: logs } = useLogs();

  const activePlayers = players?.filter(p => p.status === 'Active') || [];
  const injuredPlayers = players?.filter(p => p.status === 'Injured') || [];
  const avgOverall = players?.length 
    ? Math.round(players.reduce((acc, p) => acc + p.overall, 0) / players.length) 
    : 0;

  return (
    <div className="min-h-screen bg-background text-foreground pl-64">
      <Sidebar />
      <Header title="Mission Control" />

      <main className="p-8 space-y-8">
        {/* KPI Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard 
            title="Total Roster" 
            value={players?.length || 0} 
            icon={Users} 
            color="blue"
          />
          <KPICard 
            title="Active Talent" 
            value={activePlayers.length} 
            icon={Activity} 
            trend="+2 This Month"
            color="cyan"
          />
          <KPICard 
            title="Medical Bay" 
            value={injuredPlayers.length} 
            icon={UserMinus} 
            color="red"
          />
          <KPICard 
            title="Avg. Overall" 
            value={avgOverall} 
            icon={TrendingUp} 
            color="emerald"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="cyber-panel rounded-xl p-6 lg:col-span-2">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
              <span className="w-1 h-6 bg-primary rounded-full" />
              Quick Protocols
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Link href="/roster" className="group p-4 bg-white/5 border border-white/5 hover:border-primary/50 hover:bg-primary/5 rounded-xl transition-all cursor-pointer flex flex-col items-center gap-3 text-center">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Plus className="w-5 h-5 text-primary" />
                </div>
                <span className="text-sm font-bold text-white group-hover:text-primary">New Signing</span>
              </Link>
              <Link href="/calendar" className="group p-4 bg-white/5 border border-white/5 hover:border-teal-500/50 hover:bg-teal-500/5 rounded-xl transition-all cursor-pointer flex flex-col items-center gap-3 text-center">
                <div className="w-10 h-10 rounded-full bg-teal-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <CalendarIcon className="w-5 h-5 text-teal-400" />
                </div>
                <span className="text-sm font-bold text-white group-hover:text-teal-400">Book Event</span>
              </Link>
              <Link href="/titles" className="group p-4 bg-white/5 border border-white/5 hover:border-yellow-500/50 hover:bg-yellow-500/5 rounded-xl transition-all cursor-pointer flex flex-col items-center gap-3 text-center">
                <div className="w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <TrendingUp className="w-5 h-5 text-yellow-400" />
                </div>
                <span className="text-sm font-bold text-white group-hover:text-yellow-400">Vacancy</span>
              </Link>
              <Link href="/office" className="group p-4 bg-white/5 border border-white/5 hover:border-purple-500/50 hover:bg-purple-500/5 rounded-xl transition-all cursor-pointer flex flex-col items-center gap-3 text-center">
                <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <FileText className="w-5 h-5 text-purple-400" />
                </div>
                <span className="text-sm font-bold text-white group-hover:text-purple-400">Reports</span>
              </Link>
            </div>
          </div>

          {/* Activity Log */}
          <div className="cyber-panel rounded-xl p-6 h-[400px] flex flex-col">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <span className="w-1 h-6 bg-teal-400 rounded-full" />
              System Logs
            </h2>
            <div className="overflow-y-auto space-y-4 pr-2 flex-1 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
              {logs?.length === 0 ? (
                <div className="text-center text-muted-foreground py-10 font-mono text-sm">
                  NO LOGS DETECTED
                </div>
              ) : (
                logs?.map((log) => (
                  <div key={log.id} className="flex gap-3 text-sm pb-3 border-b border-white/5 last:border-0">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0 shadow-[0_0_5px_rgba(39,199,255,0.8)]" />
                    <div className="space-y-1">
                      <p className="text-white font-medium leading-snug">{log.message}</p>
                      <p className="text-xs text-muted-foreground font-mono">
                        {log.createdAt && formatDistanceToNow(log.createdAt, { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
