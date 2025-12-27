import { useState, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { usePlayers, useCreatePlayer, useUpdatePlayer, useDeletePlayer } from "@/hooks/use-players";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, 
  Trash2, 
  Edit2, 
  User,
  Save,
  X,
  Target,
  Brain,
  Zap,
  Heart,
  Star,
  Flag,
  Calendar,
  MapPin,
  FileText,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  SortAsc,
  SortDesc
} from "lucide-react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogClose
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPlayerSchema, type InsertPlayer, type Player } from "@shared/schema";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import clsx from "clsx";

function AttributeRow({ label, value }: { label: string; value: number }) {
  const getColor = (v: number) => {
    if (v >= 85) return "text-emerald-400";
    if (v >= 70) return "text-cyan-400";
    if (v >= 50) return "text-yellow-400";
    if (v >= 30) return "text-orange-400";
    return "text-red-400";
  };
  
  return (
    <div className="flex justify-between items-center py-0.5 border-b border-white/5 last:border-0">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={clsx("font-mono font-bold text-sm", getColor(value))}>{value}</span>
    </div>
  );
}

function AttributeSection({ title, icon: Icon, color, attributes }: { 
  title: string; 
  icon: any; 
  color: string;
  attributes: { label: string; value: number }[] 
}) {
  return (
    <div className="cyber-panel rounded-lg p-3">
      <h4 className={clsx("text-xs font-bold uppercase mb-2 flex items-center gap-1.5", color)}>
        <Icon className="w-3 h-3" /> {title}
      </h4>
      <div className="space-y-0">
        {attributes.map((attr) => (
          <AttributeRow key={attr.label} label={attr.label} value={attr.value} />
        ))}
      </div>
    </div>
  );
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

const countryToCode: Record<string, string> = {
  "England": "gb-eng",
  "Scotland": "gb-sct",
  "Schottland": "gb-sct",
  "Wales": "gb-wls",
  "Northern Ireland": "gb-nir",
  "Nordirland": "gb-nir",
  "United Kingdom": "gb",
  "Deutschland": "de",
  "Germany": "de",
  "Netherlands": "nl",
  "Niederlande": "nl",
  "Belgium": "be",
  "Belgien": "be",
  "Australia": "au",
  "Australien": "au",
  "Canada": "ca",
  "Kanada": "ca",
  "USA": "us",
  "United States": "us",
  "Ireland": "ie",
  "Irland": "ie",
  "Austria": "at",
  "Österreich": "at",
  "Switzerland": "ch",
  "Schweiz": "ch",
  "France": "fr",
  "Frankreich": "fr",
  "Spain": "es",
  "Spanien": "es",
  "Portugal": "pt",
  "Italy": "it",
  "Italien": "it",
  "Poland": "pl",
  "Polen": "pl",
  "Czech Republic": "cz",
  "Tschechien": "cz",
  "Hungary": "hu",
  "Ungarn": "hu",
  "Sweden": "se",
  "Schweden": "se",
  "Norway": "no",
  "Norwegen": "no",
  "Denmark": "dk",
  "Dänemark": "dk",
  "Finland": "fi",
  "Finnland": "fi",
  "Japan": "jp",
  "China": "cn",
  "South Africa": "za",
  "Südafrika": "za",
  "New Zealand": "nz",
  "Neuseeland": "nz",
  "Philippines": "ph",
  "Philippinen": "ph",
  "Lithuania": "lt",
  "Litauen": "lt",
  "Latvia": "lv",
  "Lettland": "lv",
  "Russia": "ru",
  "Russland": "ru",
  "Greece": "gr",
  "Griechenland": "gr",
  "Croatia": "hr",
  "Kroatien": "hr",
  "Slovenia": "si",
  "Slowenien": "si",
  "Slovakia": "sk",
  "Slowakei": "sk",
  "Romania": "ro",
  "Rumänien": "ro",
  "Bulgaria": "bg",
  "Bulgarien": "bg",
  "Singapore": "sg",
  "Singapur": "sg",
  "Hong Kong": "hk",
  "Hongkong": "hk",
  "Brazil": "br",
  "Brasilien": "br",
  "Gibraltar": "gi",
};

function CountryFlag({ country }: { country: string | null | undefined }) {
  if (!country) return null;
  const code = countryToCode[country] || null;
  if (!code) return null;
  return (
    <img 
      src={`https://flagcdn.com/16x12/${code}.png`}
      srcSet={`https://flagcdn.com/32x24/${code}.png 2x`}
      alt={country}
      className="inline-block mr-1.5"
      style={{ width: 16, height: 12 }}
    />
  );
}

type SortOption = "name" | "overall" | "ranking";

export default function Roster() {
  const { data: players, isLoading } = usePlayers();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("name");
  const [sortAsc, setSortAsc] = useState(true);

  const sortedPlayers = [...(players || [])].sort((a, b) => {
    let cmp = 0;
    if (sortBy === "name") {
      cmp = a.name.localeCompare(b.name);
    } else if (sortBy === "overall") {
      cmp = (b.overall || 0) - (a.overall || 0);
    } else if (sortBy === "ranking") {
      cmp = (a.ranking || 999) - (b.ranking || 999);
    }
    return sortAsc ? cmp : -cmp;
  });

  const selectedPlayer = sortedPlayers?.find(p => p.id === selectedId);
  const currentIndex = sortedPlayers?.findIndex(p => p.id === selectedId) ?? -1;
  
  useEffect(() => {
    if (!selectedId && players?.length && players.length > 0) {
      setSelectedId(players[0].id);
    }
  }, [players, selectedId]);

  const goToPrev = () => {
    if (sortedPlayers && currentIndex > 0) {
      setSelectedId(sortedPlayers[currentIndex - 1].id);
    }
  };

  const goToNext = () => {
    if (sortedPlayers && currentIndex < sortedPlayers.length - 1) {
      setSelectedId(sortedPlayers[currentIndex + 1].id);
    }
  };

  const toggleSort = (option: SortOption) => {
    if (sortBy === option) {
      setSortAsc(!sortAsc);
    } else {
      setSortBy(option);
      setSortAsc(option === "name");
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground pl-64 overflow-hidden h-screen flex flex-col">
      <Sidebar />
      <Header title="Roster" />

      <main className="flex-1 flex overflow-hidden">
        <div className="w-72 border-r border-white/5 bg-background/50 flex flex-col">
          <div className="p-3 border-b border-white/5 bg-card/20 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                {players?.length || 0} Spieler
              </span>
              <Button 
                size="sm" 
                onClick={() => setIsCreateOpen(true)}
                className="bg-primary/10 text-primary border border-primary/20"
                data-testid="button-add-player"
              >
                <Plus className="w-4 h-4 mr-1" /> Neu
              </Button>
            </div>
            <div className="flex gap-1">
              <Button
                size="sm"
                variant={sortBy === "name" ? "default" : "ghost"}
                onClick={() => toggleSort("name")}
                className="flex-1 text-xs h-7"
                data-testid="sort-name"
              >
                Name {sortBy === "name" && (sortAsc ? <SortAsc className="w-3 h-3 ml-1" /> : <SortDesc className="w-3 h-3 ml-1" />)}
              </Button>
              <Button
                size="sm"
                variant={sortBy === "overall" ? "default" : "ghost"}
                onClick={() => toggleSort("overall")}
                className="flex-1 text-xs h-7"
                data-testid="sort-overall"
              >
                OVR {sortBy === "overall" && (sortAsc ? <SortAsc className="w-3 h-3 ml-1" /> : <SortDesc className="w-3 h-3 ml-1" />)}
              </Button>
              <Button
                size="sm"
                variant={sortBy === "ranking" ? "default" : "ghost"}
                onClick={() => toggleSort("ranking")}
                className="flex-1 text-xs h-7"
                data-testid="sort-ranking"
              >
                Rank {sortBy === "ranking" && (sortAsc ? <SortAsc className="w-3 h-3 ml-1" /> : <SortDesc className="w-3 h-3 ml-1" />)}
              </Button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin p-2 space-y-1">
            {isLoading ? (
              <div className="text-center p-8 text-muted-foreground animate-pulse">Laden...</div>
            ) : players?.length === 0 ? (
              <div className="text-center p-8 text-muted-foreground">
                <User className="w-10 h-10 mx-auto mb-4 opacity-50" />
                <p>Noch keine Spieler</p>
                <p className="text-xs mt-2">Klicke "Neu"</p>
              </div>
            ) : (
              sortedPlayers?.map((player) => (
                <div
                  key={player.id}
                  onClick={() => setSelectedId(player.id)}
                  className={clsx(
                    "p-2 rounded-md border cursor-pointer transition-all duration-150 flex items-center gap-3 group",
                    selectedId === player.id 
                      ? "bg-primary/15 border-primary/40" 
                      : "bg-card/30 border-white/5 hover:border-white/20"
                  )}
                  data-testid={`player-card-${player.id}`}
                >
                  <div className="w-10 h-10 rounded bg-white/5 flex items-center justify-center border border-white/10 flex-shrink-0">
                    {player.avatar ? (
                      <img src={player.avatar} alt={player.name} className="w-full h-full object-contain rounded" />
                    ) : (
                      <User className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <h4 className={clsx("text-sm font-bold truncate", selectedId === player.id ? "text-primary" : "text-white")}>
                        {player.name}
                      </h4>
                      <span className="text-xs font-mono font-bold bg-white/10 px-1 py-0.5 rounded text-white ml-1">
                        {player.overall}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate flex items-center">
                      <CountryFlag country={player.nationality} />
                      {player.nationality || "Unknown"}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex-1 overflow-hidden flex flex-col">
          {selectedPlayer ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedPlayer.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 overflow-y-auto"
              >
                <div className="bg-gradient-to-b from-card/60 to-transparent border-b border-white/5">
                  <div className="p-4 flex gap-6">
                    <div className="w-40 h-48 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {selectedPlayer.avatar ? (
                        <img src={selectedPlayer.avatar} alt={selectedPlayer.name} className="w-full h-full object-contain" />
                      ) : (
                        <User className="w-20 h-20 text-muted-foreground/50" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h2 className="text-2xl font-bold text-white">{selectedPlayer.name}</h2>
                          <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <CountryFlag country={selectedPlayer.nationality} />
                              {selectedPlayer.nationality || "-"}
                            </span>
                            <span>|</span>
                            <span>{selectedPlayer.hand === 'R' ? 'Rechtshaender' : 'Linkshaender'}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            onClick={goToPrev}
                            disabled={currentIndex <= 0}
                            data-testid="button-prev-player"
                          >
                            <ChevronLeft className="w-5 h-5" />
                          </Button>
                          <span className="text-xs text-muted-foreground font-mono">
                            {currentIndex + 1}/{sortedPlayers?.length || 0}
                          </span>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            onClick={goToNext}
                            disabled={currentIndex >= (players?.length || 1) - 1}
                            data-testid="button-next-player"
                          >
                            <ChevronRight className="w-5 h-5" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => setIsEditOpen(true)}
                            className="ml-2 border-white/10"
                            data-testid="button-edit-player"
                          >
                            <Edit2 className="w-4 h-4 mr-1" /> Bearbeiten
                          </Button>
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-3 text-xs">
                        <div className="cyber-panel rounded p-2">
                          <p className="text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" /> Geburtsort</p>
                          <p className="font-medium text-white mt-0.5">{selectedPlayer.birthplace || "-"}</p>
                        </div>
                        <div className="cyber-panel rounded p-2">
                          <p className="text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3" /> Geburtstag</p>
                          <p className="font-medium text-white mt-0.5">{formatDate(selectedPlayer.birthday)}</p>
                        </div>
                        <div className="cyber-panel rounded p-2">
                          <p className="text-muted-foreground">Debuet</p>
                          <p className="font-medium text-white mt-0.5">{formatDate(selectedPlayer.debut)}</p>
                        </div>
                        <div className="cyber-panel rounded p-2">
                          <p className="text-muted-foreground">Karriereende</p>
                          <p className="font-medium text-white mt-0.5">{formatDate(selectedPlayer.plannedRetirement)}</p>
                        </div>
                      </div>

                      <div className="flex gap-4 mt-3">
                        <div className="text-center cyber-panel rounded px-4 py-2">
                          <p className="text-2xl font-bold text-primary font-mono">{selectedPlayer.overall}</p>
                          <p className="text-[10px] text-muted-foreground uppercase">Overall</p>
                        </div>
                        <div className="text-center cyber-panel rounded px-4 py-2">
                          <p className="text-2xl font-bold text-white font-mono">#{selectedPlayer.ranking || '-'}</p>
                          <p className="text-[10px] text-muted-foreground uppercase">Ranking</p>
                        </div>
                        <div className="text-center cyber-panel rounded px-4 py-2">
                          <p className="text-2xl font-bold text-emerald-400 font-mono">{selectedPlayer.prizeMoney?.toLocaleString() || 0}</p>
                          <p className="text-[10px] text-muted-foreground uppercase">Preisgeld</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <AttributeSection 
                    title="Scoring" 
                    icon={Target} 
                    color="text-cyan-400"
                    attributes={[
                      { label: "Scoring Power", value: selectedPlayer.scoringPower || 50 },
                      { label: "Triple Precision", value: selectedPlayer.triplePrecision || 50 },
                      { label: "Throw Consistency", value: selectedPlayer.throwConsistency || 50 },
                      { label: "First Dart", value: selectedPlayer.firstDart || 50 },
                      { label: "Tempo Stability", value: selectedPlayer.tempoStability || 50 },
                    ]}
                  />
                  
                  <AttributeSection 
                    title="Checkout" 
                    icon={Zap} 
                    color="text-teal-400"
                    attributes={[
                      { label: "Double Rate", value: selectedPlayer.doubleRate || 50 },
                      { label: "Key Doubles", value: selectedPlayer.keyDoubles || 50 },
                      { label: "Checkout IQ", value: selectedPlayer.checkoutIQ || 50 },
                      { label: "High Finish", value: selectedPlayer.highFinish || 50 },
                      { label: "Match Dart", value: selectedPlayer.matchDart || 50 },
                    ]}
                  />
                  
                  <AttributeSection 
                    title="Mental" 
                    icon={Brain} 
                    color="text-purple-400"
                    attributes={[
                      { label: "Nerves", value: selectedPlayer.nerves || 50 },
                      { label: "Focus", value: selectedPlayer.focus || 50 },
                      { label: "Momentum", value: selectedPlayer.momentum || 50 },
                      { label: "Resilience", value: selectedPlayer.resilience || 50 },
                      { label: "Confidence", value: selectedPlayer.confidence || 50 },
                      { label: "Preparation", value: selectedPlayer.preparation || 50 },
                    ]}
                  />
                  
                  <AttributeSection 
                    title="Physical" 
                    icon={Heart} 
                    color="text-rose-400"
                    attributes={[
                      { label: "Stamina", value: selectedPlayer.stamina || 50 },
                      { label: "Adaptability", value: selectedPlayer.adaptability || 50 },
                      { label: "Rhythm Read", value: selectedPlayer.rhythmRead || 50 },
                      { label: "Stage", value: selectedPlayer.stage || 50 },
                      { label: "Training Discipline", value: selectedPlayer.trainingDiscipline || 50 },
                      { label: "Injury Resistance", value: selectedPlayer.injuryResistance || 50 },
                      { label: "Form Stability", value: selectedPlayer.formStability || 50 },
                      { label: "Experience", value: selectedPlayer.experience || 50 },
                      { label: "Professionalism", value: selectedPlayer.professionalism || 50 },
                    ]}
                  />
                </div>

                <div className="px-4 pb-4">
                  <div className="cyber-panel rounded-lg p-3">
                    <h4 className="text-xs font-bold text-amber-400 uppercase mb-2 flex items-center gap-1.5">
                      <Star className="w-3 h-3" /> Special Traits
                    </h4>
                    <div className="grid grid-cols-4 gap-x-6 gap-y-1">
                      <AttributeRow label="Clutch Player" value={selectedPlayer.clutchPlayer || 50} />
                      <AttributeRow label="Fast Starter" value={selectedPlayer.fastStarter || 50} />
                      <AttributeRow label="Comeback Mentality" value={selectedPlayer.comebackMentality || 50} />
                      <AttributeRow label="Crowd Player" value={selectedPlayer.crowdPlayer || 50} />
                      <AttributeRow label="Rhythm Breaker" value={selectedPlayer.rhythmBreaker || 50} />
                      <AttributeRow label="Streaky" value={selectedPlayer.streaky || 50} />
                      <AttributeRow label="TV Performer" value={selectedPlayer.tvPerformer || 50} />
                      <AttributeRow label="Big Stage Choker" value={selectedPlayer.bigStageChoker || 50} />
                    </div>
                  </div>
                </div>

                {selectedPlayer.notes && (
                  <div className="px-4 pb-4">
                    <div className="cyber-panel rounded-lg p-3">
                      <h4 className="text-xs font-bold text-muted-foreground uppercase mb-2 flex items-center gap-1.5">
                        <FileText className="w-3 h-3" /> Notizen
                      </h4>
                      <p className="text-sm text-white/80 whitespace-pre-wrap">{selectedPlayer.notes}</p>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <div className="text-center">
                <User className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <p>Waehle einen Spieler aus der Liste</p>
              </div>
            </div>
          )}
        </div>
      </main>

      <PlayerDialog 
        open={isCreateOpen} 
        onOpenChange={setIsCreateOpen} 
        player={null}
      />
      
      <PlayerDialog 
        open={isEditOpen} 
        onOpenChange={setIsEditOpen} 
        player={selectedPlayer || null}
      />
    </div>
  );
}

function PlayerDialog({ open, onOpenChange, player }: { open: boolean, onOpenChange: (v: boolean) => void, player: Player | null }) {
  const { toast } = useToast();
  const createMutation = useCreatePlayer();
  const updateMutation = useUpdatePlayer();
  const deleteMutation = useDeletePlayer();

  const defaultValues: InsertPlayer = {
    name: "",
    nationality: "England",
    birthplace: "",
    birthday: "",
    debut: "",
    plannedRetirement: "",
    hand: "R",
    notes: "",
    status: "Active",
    overall: 50,
    ranking: 999,
    prizeMoney: 0,
    scoringPower: 50,
    triplePrecision: 50,
    throwConsistency: 50,
    firstDart: 50,
    tempoStability: 50,
    doubleRate: 50,
    keyDoubles: 50,
    checkoutIQ: 50,
    highFinish: 50,
    matchDart: 50,
    nerves: 50,
    focus: 50,
    momentum: 50,
    resilience: 50,
    confidence: 50,
    preparation: 50,
    stamina: 50,
    adaptability: 50,
    rhythmRead: 50,
    stage: 50,
    trainingDiscipline: 50,
    injuryResistance: 50,
    formStability: 50,
    experience: 50,
    professionalism: 50,
    clutchPlayer: 50,
    fastStarter: 50,
    comebackMentality: 50,
    crowdPlayer: 50,
    rhythmBreaker: 50,
    streaky: 50,
    tvPerformer: 50,
    bigStageChoker: 50,
  };

  const form = useForm<InsertPlayer>({
    resolver: zodResolver(insertPlayerSchema),
    defaultValues: player ? {
      ...defaultValues,
      name: player.name,
      nationality: player.nationality || "England",
      birthplace: player.birthplace || "",
      birthday: player.birthday || "",
      debut: player.debut || "",
      plannedRetirement: player.plannedRetirement || "",
      hand: player.hand || "R",
      notes: player.notes || "",
      status: player.status || "Active",
      overall: player.overall || 50,
      ranking: player.ranking || 999,
      prizeMoney: player.prizeMoney || 0,
      scoringPower: player.scoringPower || 50,
      triplePrecision: player.triplePrecision || 50,
      throwConsistency: player.throwConsistency || 50,
      firstDart: player.firstDart || 50,
      tempoStability: player.tempoStability || 50,
      doubleRate: player.doubleRate || 50,
      keyDoubles: player.keyDoubles || 50,
      checkoutIQ: player.checkoutIQ || 50,
      highFinish: player.highFinish || 50,
      matchDart: player.matchDart || 50,
      nerves: player.nerves || 50,
      focus: player.focus || 50,
      momentum: player.momentum || 50,
      resilience: player.resilience || 50,
      confidence: player.confidence || 50,
      preparation: player.preparation || 50,
      stamina: player.stamina || 50,
      adaptability: player.adaptability || 50,
      rhythmRead: player.rhythmRead || 50,
      stage: player.stage || 50,
      trainingDiscipline: player.trainingDiscipline || 50,
      injuryResistance: player.injuryResistance || 50,
      formStability: player.formStability || 50,
      experience: player.experience || 50,
      professionalism: player.professionalism || 50,
      clutchPlayer: player.clutchPlayer || 50,
      fastStarter: player.fastStarter || 50,
      comebackMentality: player.comebackMentality || 50,
      crowdPlayer: player.crowdPlayer || 50,
      rhythmBreaker: player.rhythmBreaker || 50,
      streaky: player.streaky || 50,
      tvPerformer: player.tvPerformer || 50,
      bigStageChoker: player.bigStageChoker || 50,
    } : defaultValues,
  });

  useEffect(() => {
    if (player) {
      form.reset({
        ...defaultValues,
        name: player.name,
        nationality: player.nationality || "England",
        birthplace: player.birthplace || "",
        birthday: player.birthday || "",
        debut: player.debut || "",
        plannedRetirement: player.plannedRetirement || "",
        hand: player.hand || "R",
        notes: player.notes || "",
        status: player.status || "Active",
        overall: player.overall || 50,
        ranking: player.ranking || 999,
        prizeMoney: player.prizeMoney || 0,
        scoringPower: player.scoringPower || 50,
        triplePrecision: player.triplePrecision || 50,
        throwConsistency: player.throwConsistency || 50,
        firstDart: player.firstDart || 50,
        tempoStability: player.tempoStability || 50,
        doubleRate: player.doubleRate || 50,
        keyDoubles: player.keyDoubles || 50,
        checkoutIQ: player.checkoutIQ || 50,
        highFinish: player.highFinish || 50,
        matchDart: player.matchDart || 50,
        nerves: player.nerves || 50,
        focus: player.focus || 50,
        momentum: player.momentum || 50,
        resilience: player.resilience || 50,
        confidence: player.confidence || 50,
        preparation: player.preparation || 50,
        stamina: player.stamina || 50,
        adaptability: player.adaptability || 50,
        rhythmRead: player.rhythmRead || 50,
        stage: player.stage || 50,
        trainingDiscipline: player.trainingDiscipline || 50,
        injuryResistance: player.injuryResistance || 50,
        formStability: player.formStability || 50,
        experience: player.experience || 50,
        professionalism: player.professionalism || 50,
        clutchPlayer: player.clutchPlayer || 50,
        fastStarter: player.fastStarter || 50,
        comebackMentality: player.comebackMentality || 50,
        crowdPlayer: player.crowdPlayer || 50,
        rhythmBreaker: player.rhythmBreaker || 50,
        streaky: player.streaky || 50,
        tvPerformer: player.tvPerformer || 50,
        bigStageChoker: player.bigStageChoker || 50,
      });
    } else {
      form.reset(defaultValues);
    }
  }, [player, form]);

  const onSubmit = async (data: InsertPlayer) => {
    try {
      if (player) {
        await updateMutation.mutateAsync({ id: player.id, ...data });
        toast({ title: "Erfolg", description: "Spieler aktualisiert" });
      } else {
        await createMutation.mutateAsync(data);
        toast({ title: "Erfolg", description: "Spieler erstellt" });
      }
      onOpenChange(false);
    } catch (e) {
      toast({ title: "Fehler", description: "Speichern fehlgeschlagen", variant: "destructive" });
    }
  };

  const handleDelete = async () => {
    if (!player) return;
    try {
      await deleteMutation.mutateAsync(player.id);
      toast({ title: "Erfolg", description: "Spieler geloescht" });
      onOpenChange(false);
    } catch (e) {
      toast({ title: "Fehler", description: "Loeschen fehlgeschlagen", variant: "destructive" });
    }
  };

  const AttrInput = ({ name, label }: { name: keyof InsertPlayer; label: string }) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="space-y-0.5">
          <FormLabel className="text-[10px] text-muted-foreground">{label}</FormLabel>
          <FormControl>
            <Input 
              type="number" 
              {...field}
              value={field.value as number || 50}
              onChange={e => field.onChange(parseInt(e.target.value) || 50)} 
              className="h-7 bg-black/20 border-white/10 text-center font-mono text-xs" 
              data-testid={`input-${name}`}
            />
          </FormControl>
        </FormItem>
      )}
    />
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-white/10 text-white max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{player ? "Spieler bearbeiten" : "Neuer Spieler"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <Tabs defaultValue="info" className="w-full">
              <TabsList className="w-full grid grid-cols-4 bg-black/20">
                <TabsTrigger value="info">Info</TabsTrigger>
                <TabsTrigger value="scoring">Scoring & Checkout</TabsTrigger>
                <TabsTrigger value="mental">Mental & Physical</TabsTrigger>
                <TabsTrigger value="traits">Special Traits</TabsTrigger>
              </TabsList>

              <TabsContent value="info" className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name *</FormLabel>
                        <FormControl>
                          <Input {...field} className="bg-black/20" data-testid="input-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="nationality"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nationalitaet</FormLabel>
                        <FormControl>
                          <Input {...field} value={field.value || ""} className="bg-black/20" data-testid="input-nationality" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="birthplace"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Geburtsort</FormLabel>
                        <FormControl>
                          <Input {...field} value={field.value || ""} className="bg-black/20" data-testid="input-birthplace" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="birthday"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Geburtstag</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} value={field.value || ""} className="bg-black/20" data-testid="input-birthday" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="debut"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Debuet</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} value={field.value || ""} className="bg-black/20" data-testid="input-debut" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="plannedRetirement"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Geplantes Karriereende</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} value={field.value || ""} className="bg-black/20" data-testid="input-retirement" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="hand"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hand</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || "R"}>
                          <FormControl>
                            <SelectTrigger className="bg-black/20 border-white/10" data-testid="select-hand">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-card border-white/10">
                            <SelectItem value="R">Rechts</SelectItem>
                            <SelectItem value="L">Links</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || "Active"}>
                          <FormControl>
                            <SelectTrigger className="bg-black/20 border-white/10" data-testid="select-status">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-card border-white/10">
                            <SelectItem value="Active">Aktiv</SelectItem>
                            <SelectItem value="Injured">Verletzt</SelectItem>
                            <SelectItem value="Retired">Rente</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="overall"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Overall</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field}
                            value={field.value as number || 50}
                            onChange={e => field.onChange(parseInt(e.target.value) || 50)} 
                            className="bg-black/20 border-white/10 font-mono" 
                            data-testid="input-overall"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notizen</FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field} 
                          value={field.value || ""} 
                          className="bg-black/20 min-h-20" 
                          data-testid="input-notes" 
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </TabsContent>

              <TabsContent value="scoring" className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-sm font-bold text-cyan-400 uppercase mb-3">Scoring</h4>
                    <div className="grid grid-cols-3 gap-2">
                      <AttrInput name="scoringPower" label="Scoring Power" />
                      <AttrInput name="triplePrecision" label="Triple Precision" />
                      <AttrInput name="throwConsistency" label="Throw Consistency" />
                      <AttrInput name="firstDart" label="First Dart" />
                      <AttrInput name="tempoStability" label="Tempo Stability" />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-teal-400 uppercase mb-3">Checkout</h4>
                    <div className="grid grid-cols-3 gap-2">
                      <AttrInput name="doubleRate" label="Double Rate" />
                      <AttrInput name="keyDoubles" label="Key Doubles" />
                      <AttrInput name="checkoutIQ" label="Checkout IQ" />
                      <AttrInput name="highFinish" label="High Finish" />
                      <AttrInput name="matchDart" label="Match Dart" />
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="mental" className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-sm font-bold text-purple-400 uppercase mb-3">Mental</h4>
                    <div className="grid grid-cols-3 gap-2">
                      <AttrInput name="nerves" label="Nerves" />
                      <AttrInput name="focus" label="Focus" />
                      <AttrInput name="momentum" label="Momentum" />
                      <AttrInput name="resilience" label="Resilience" />
                      <AttrInput name="confidence" label="Confidence" />
                      <AttrInput name="preparation" label="Preparation" />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-rose-400 uppercase mb-3">Physical</h4>
                    <div className="grid grid-cols-3 gap-2">
                      <AttrInput name="stamina" label="Stamina" />
                      <AttrInput name="adaptability" label="Adaptability" />
                      <AttrInput name="rhythmRead" label="Rhythm Read" />
                      <AttrInput name="stage" label="Stage" />
                      <AttrInput name="trainingDiscipline" label="Training Disc." />
                      <AttrInput name="injuryResistance" label="Injury Resist." />
                      <AttrInput name="formStability" label="Form Stability" />
                      <AttrInput name="experience" label="Experience" />
                      <AttrInput name="professionalism" label="Professionalism" />
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="traits" className="space-y-4 pt-4">
                <h4 className="text-sm font-bold text-amber-400 uppercase mb-3">Special Traits</h4>
                <div className="grid grid-cols-4 gap-2">
                  <AttrInput name="clutchPlayer" label="Clutch Player" />
                  <AttrInput name="fastStarter" label="Fast Starter" />
                  <AttrInput name="comebackMentality" label="Comeback Mentality" />
                  <AttrInput name="crowdPlayer" label="Crowd Player" />
                  <AttrInput name="rhythmBreaker" label="Rhythm Breaker" />
                  <AttrInput name="streaky" label="Streaky" />
                  <AttrInput name="tvPerformer" label="TV Performer" />
                  <AttrInput name="bigStageChoker" label="Big Stage Choker" />
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex justify-between gap-4 pt-4 border-t border-white/5">
              {player ? (
                <Button type="button" variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending} data-testid="button-delete">
                  <Trash2 className="w-4 h-4 mr-2" /> Loeschen
                </Button>
              ) : <div />}
              
              <div className="flex gap-2">
                <DialogClose asChild>
                  <Button type="button" variant="ghost" data-testid="button-cancel">Abbrechen</Button>
                </DialogClose>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="bg-primary text-black" data-testid="button-save">
                  <Save className="w-4 h-4 mr-2" /> {player ? "Speichern" : "Erstellen"}
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
