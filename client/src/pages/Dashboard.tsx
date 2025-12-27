import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { usePlayers } from "@/hooks/use-players";
import { useLogs } from "@/hooks/use-logs";
import { useGameState, useSimDay } from "@/hooks/use-game-state";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { 
  Users, 
  Activity, 
  Calendar as CalendarIcon,
  TrendingUp,
  Play,
  FastForward
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

function KPICard({ title, value, icon: Icon, color }: { title: string; value: string | number; icon: any; color: string }) {
  return (
    <div className="cyber-panel rounded-xl p-6" data-testid={`card-kpi-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-lg bg-${color}-500/10 border border-${color}-500/20`}>
          <Icon className={`w-6 h-6 text-${color}-400`} />
        </div>
      </div>
      <h3 className="text-3xl font-bold text-white mb-1 font-mono tracking-tighter" data-testid={`text-kpi-value-${title.toLowerCase().replace(/\s+/g, '-')}`}>{value}</h3>
      <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">{title}</p>
    </div>
  );
}

export default function Dashboard() {
  const { data: players } = usePlayers();
  const { data: logs } = useLogs();
  const { data: gameState, isLoading: stateLoading } = useGameState();
  const simDayMutation = useSimDay();

  const activePlayers = players?.filter(p => p.status === 'Active') || [];
  const avgOverall = players?.length 
    ? Math.round(players.reduce((acc, p) => acc + p.overall, 0) / players.length) 
    : 0;

  const currentDate = gameState?.currentDate 
    ? format(new Date(gameState.currentDate), "dd. MMMM yyyy", { locale: de })
    : "Loading...";

  const handleSimDay = () => {
    simDayMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-background text-foreground pl-64">
      <Sidebar />
      <Header title="Mission Control" />

      <main className="p-8 space-y-8">
        <div className="cyber-panel rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-4" data-testid="panel-simulation">
          <div className="flex items-center gap-6">
            <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
              <CalendarIcon className="w-8 h-8 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Aktuelles Datum</p>
              <h2 className="text-2xl font-bold text-white font-mono" data-testid="text-current-date">
                {stateLoading ? "Laden..." : currentDate}
              </h2>
              {gameState && (
                <p className="text-sm text-muted-foreground mt-1">
                  Saison {gameState.season} | Woche {gameState.weekNumber}
                </p>
              )}
            </div>
          </div>
          <div className="flex gap-3">
            <Button 
              onClick={handleSimDay}
              disabled={simDayMutation.isPending}
              className="bg-primary text-black font-bold px-6"
              data-testid="button-sim-day"
            >
              <Play className="w-4 h-4 mr-2" />
              {simDayMutation.isPending ? "Simuliere..." : "Sim Day"}
            </Button>
            <Button 
              variant="outline"
              className="border-white/10"
              data-testid="button-sim-week"
            >
              <FastForward className="w-4 h-4 mr-2" />
              Sim Week
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard 
            title="Roster" 
            value={players?.length || 0} 
            icon={Users} 
            color="blue"
          />
          <KPICard 
            title="Aktive Spieler" 
            value={activePlayers.length} 
            icon={Activity} 
            color="cyan"
          />
          <KPICard 
            title="Durchschn. Overall" 
            value={avgOverall} 
            icon={TrendingUp} 
            color="emerald"
          />
          <KPICard 
            title="Events" 
            value={0} 
            icon={CalendarIcon} 
            color="purple"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="cyber-panel rounded-xl p-6">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
              <span className="w-1 h-6 bg-primary rounded-full" />
              Quick Actions
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <Link href="/roster" className="group p-4 bg-white/5 border border-white/5 hover:border-primary/50 rounded-xl transition-all flex flex-col items-center gap-3 text-center" data-testid="link-roster">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <span className="text-sm font-bold text-white group-hover:text-primary">Roster</span>
              </Link>
              <Link href="/calendar" className="group p-4 bg-white/5 border border-white/5 hover:border-teal-500/50 rounded-xl transition-all flex flex-col items-center gap-3 text-center" data-testid="link-calendar">
                <div className="w-10 h-10 rounded-full bg-teal-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <CalendarIcon className="w-5 h-5 text-teal-400" />
                </div>
                <span className="text-sm font-bold text-white group-hover:text-teal-400">Kalender</span>
              </Link>
            </div>
          </div>

          <div className="cyber-panel rounded-xl p-6 max-h-[300px] flex flex-col">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <span className="w-1 h-6 bg-teal-400 rounded-full" />
              Activity Log
            </h2>
            <div className="overflow-y-auto space-y-3 pr-2 flex-1 scrollbar-thin" data-testid="panel-logs">
              {logs?.length === 0 ? (
                <div className="text-center text-muted-foreground py-10 font-mono text-sm">
                  Keine Logs vorhanden
                </div>
              ) : (
                logs?.slice(0, 10).map((log) => (
                  <div 
                    key={log.id} 
                    className={`p-3 rounded-lg border text-sm ${
                      log.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                      log.type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                      'bg-white/5 border-white/10 text-muted-foreground'
                    }`}
                    data-testid={`log-entry-${log.id}`}
                  >
                    {log.message}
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
