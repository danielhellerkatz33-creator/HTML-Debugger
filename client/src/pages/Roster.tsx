import { useState, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { usePlayers, useCreatePlayer, useUpdatePlayer, useDeletePlayer } from "@/hooks/use-players";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Dna,
  Save,
  X,
  Target,
  Brain,
  Zap
} from "lucide-react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogClose
} from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPlayerSchema, type InsertPlayer, type Player } from "@shared/schema";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import clsx from "clsx";

function AttributeBar({ label, value }: { label: string; value: number }) {
  const getColor = (v: number) => {
    if (v >= 85) return "bg-emerald-500";
    if (v >= 70) return "bg-cyan-500";
    if (v >= 50) return "bg-yellow-500";
    return "bg-red-500";
  };
  
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono font-bold text-white">{value}</span>
      </div>
      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all ${getColor(value)}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

export default function Roster() {
  const { data: players, isLoading } = usePlayers();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const selectedPlayer = players?.find(p => p.id === selectedId);
  
  useEffect(() => {
    if (!selectedId && players?.length && players.length > 0) {
      setSelectedId(players[0].id);
    }
  }, [players, selectedId]);

  return (
    <div className="min-h-screen bg-background text-foreground pl-64 overflow-hidden h-screen flex flex-col">
      <Sidebar />
      <Header title="Roster" />

      <main className="flex-1 flex overflow-hidden">
        <div className="w-1/3 border-r border-white/5 bg-background/50 flex flex-col">
          <div className="p-4 border-b border-white/5 flex justify-between items-center bg-card/20">
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
              {players?.length || 0} Spieler
            </span>
            <Button 
              size="sm" 
              onClick={() => setIsCreateOpen(true)}
              className="bg-primary/10 text-primary border border-primary/20"
              data-testid="button-add-player"
            >
              <Plus className="w-4 h-4 mr-2" /> Neu
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin p-2 space-y-2">
            {isLoading ? (
              <div className="text-center p-8 text-muted-foreground animate-pulse">Laden...</div>
            ) : players?.length === 0 ? (
              <div className="text-center p-8 text-muted-foreground">
                <Dna className="w-10 h-10 mx-auto mb-4 opacity-50" />
                <p>Noch keine Spieler</p>
                <p className="text-xs mt-2">Klicke "Neu" um einen Spieler hinzuzufuegen</p>
              </div>
            ) : (
              players?.map((player) => (
                <div
                  key={player.id}
                  onClick={() => setSelectedId(player.id)}
                  className={clsx(
                    "p-3 rounded-lg border cursor-pointer transition-all duration-200 flex items-center gap-4 group",
                    selectedId === player.id 
                      ? "bg-primary/10 border-primary/50" 
                      : "bg-card/40 border-white/5 hover:border-white/20"
                  )}
                  data-testid={`player-card-${player.id}`}
                >
                  <div className="relative">
                    <div className="w-12 h-12 rounded bg-white/5 flex items-center justify-center border border-white/10">
                      {player.avatar ? (
                        <img src={player.avatar} alt={player.name} className="w-full h-full object-cover rounded" />
                      ) : (
                        <Dna className="w-6 h-6 text-muted-foreground" />
                      )}
                    </div>
                    <div className={clsx(
                      "absolute -bottom-1 -right-1 w-3 h-3 rounded-full border border-background",
                      player.status === 'Active' ? 'bg-emerald-500' : 'bg-red-500'
                    )} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <h4 className={clsx("font-bold truncate", selectedId === player.id ? "text-primary" : "text-white")}>
                        {player.name}
                      </h4>
                      <span className="text-xs font-mono font-bold bg-white/10 px-1.5 py-0.5 rounded text-white">
                        {player.overall}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{player.nationality || "Unknown"}</span>
                      {player.nickname && (
                        <>
                          <span>|</span>
                          <span className="truncate">{player.nickname}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {selectedPlayer ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedPlayer.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-3xl font-bold text-white">{selectedPlayer.name}</h2>
                    {selectedPlayer.nickname && (
                      <p className="text-lg text-primary">"{selectedPlayer.nickname}"</p>
                    )}
                    <p className="text-muted-foreground mt-1">
                      {selectedPlayer.nationality} | {selectedPlayer.hand === 'R' ? 'Rechtshaender' : 'Linkshaender'}
                    </p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setIsEditOpen(true)}
                    className="border-white/10"
                    data-testid="button-edit-player"
                  >
                    <Edit2 className="w-4 h-4 mr-2" /> Bearbeiten
                  </Button>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="cyber-panel rounded-xl p-4 text-center">
                    <p className="text-4xl font-bold text-white font-mono">{selectedPlayer.overall}</p>
                    <p className="text-xs text-muted-foreground uppercase mt-1">Overall</p>
                  </div>
                  <div className="cyber-panel rounded-xl p-4 text-center">
                    <p className="text-4xl font-bold text-white font-mono">#{selectedPlayer.ranking || '-'}</p>
                    <p className="text-xs text-muted-foreground uppercase mt-1">Ranking</p>
                  </div>
                  <div className="cyber-panel rounded-xl p-4 text-center">
                    <p className="text-4xl font-bold text-white font-mono">{selectedPlayer.form || 50}</p>
                    <p className="text-xs text-muted-foreground uppercase mt-1">Form</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="cyber-panel rounded-xl p-5">
                    <h3 className="text-sm font-bold text-primary uppercase mb-4 flex items-center gap-2">
                      <Target className="w-4 h-4" /> Scoring
                    </h3>
                    <div className="space-y-3">
                      <AttributeBar label="Scoring Power" value={selectedPlayer.scoringPower || 50} />
                      <AttributeBar label="Triple Precision" value={selectedPlayer.triplePrecision || 50} />
                      <AttributeBar label="Throw Consistency" value={selectedPlayer.throwConsistency || 50} />
                      <AttributeBar label="First Dart" value={selectedPlayer.firstDart || 50} />
                      <AttributeBar label="Tempo Stability" value={selectedPlayer.tempoStability || 50} />
                    </div>
                  </div>

                  <div className="cyber-panel rounded-xl p-5">
                    <h3 className="text-sm font-bold text-teal-400 uppercase mb-4 flex items-center gap-2">
                      <Zap className="w-4 h-4" /> Checkout
                    </h3>
                    <div className="space-y-3">
                      <AttributeBar label="Double Rate" value={selectedPlayer.doubleRate || 50} />
                      <AttributeBar label="Key Doubles" value={selectedPlayer.keyDoubles || 50} />
                      <AttributeBar label="Checkout IQ" value={selectedPlayer.checkoutIQ || 50} />
                      <AttributeBar label="High Finish" value={selectedPlayer.highFinish || 50} />
                      <AttributeBar label="Match Dart" value={selectedPlayer.matchDart || 50} />
                    </div>
                  </div>

                  <div className="cyber-panel rounded-xl p-5">
                    <h3 className="text-sm font-bold text-purple-400 uppercase mb-4 flex items-center gap-2">
                      <Brain className="w-4 h-4" /> Mental
                    </h3>
                    <div className="space-y-3">
                      <AttributeBar label="Nerves" value={selectedPlayer.nerves || 50} />
                      <AttributeBar label="Focus" value={selectedPlayer.focus || 50} />
                      <AttributeBar label="Resilience" value={selectedPlayer.resilience || 50} />
                      <AttributeBar label="Confidence" value={selectedPlayer.confidence || 50} />
                      <AttributeBar label="Clutch" value={selectedPlayer.clutch || 50} />
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <div className="text-center">
                <Dna className="w-16 h-16 mx-auto mb-4 opacity-30" />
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

  const form = useForm<InsertPlayer>({
    resolver: zodResolver(insertPlayerSchema),
    defaultValues: player ? {
      name: player.name,
      nickname: player.nickname || "",
      nationality: player.nationality || "England",
      hand: player.hand || "R",
      status: player.status || "Active",
      overall: player.overall || 50,
      scoringPower: player.scoringPower || 50,
      triplePrecision: player.triplePrecision || 50,
      throwConsistency: player.throwConsistency || 50,
      doubleRate: player.doubleRate || 50,
      nerves: player.nerves || 50,
      focus: player.focus || 50,
    } : {
      name: "",
      nickname: "",
      nationality: "England",
      hand: "R",
      status: "Active",
      overall: 50,
      scoringPower: 50,
      triplePrecision: 50,
      throwConsistency: 50,
      doubleRate: 50,
      nerves: 50,
      focus: 50,
    },
  });

  useEffect(() => {
    if (player) {
      form.reset({
        name: player.name,
        nickname: player.nickname || "",
        nationality: player.nationality || "England",
        hand: player.hand || "R",
        status: player.status || "Active",
        overall: player.overall || 50,
        scoringPower: player.scoringPower || 50,
        triplePrecision: player.triplePrecision || 50,
        throwConsistency: player.throwConsistency || 50,
        doubleRate: player.doubleRate || 50,
        nerves: player.nerves || 50,
        focus: player.focus || 50,
      });
    } else {
      form.reset({
        name: "",
        nickname: "",
        nationality: "England",
        hand: "R",
        status: "Active",
        overall: 50,
        scoringPower: 50,
        triplePrecision: 50,
        throwConsistency: 50,
        doubleRate: 50,
        nerves: 50,
        focus: 50,
      });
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-white/10 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{player ? "Spieler bearbeiten" : "Neuer Spieler"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input {...field} className="bg-black/20" data-testid="input-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="nickname"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Spitzname</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} className="bg-black/20" data-testid="input-nickname" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="nationality"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nationalitaet</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} className="bg-black/20" data-testid="input-nationality" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
                    <FormMessage />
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
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4 pt-4 border-t border-white/5">
              <h4 className="text-sm font-bold text-primary uppercase">Attribute (0-99)</h4>
              <div className="grid grid-cols-4 gap-4">
                {['overall', 'scoringPower', 'triplePrecision', 'throwConsistency', 'doubleRate', 'nerves', 'focus'].map((attr) => (
                  <FormField
                    key={attr}
                    control={form.control}
                    name={attr as keyof InsertPlayer}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="capitalize text-xs">{attr.replace(/([A-Z])/g, ' $1').trim()}</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field}
                            value={field.value as number || 50}
                            onChange={e => field.onChange(parseInt(e.target.value) || 50)} 
                            className="bg-black/20 border-white/10 text-center font-mono" 
                            data-testid={`input-${attr}`}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}
              </div>
            </div>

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
