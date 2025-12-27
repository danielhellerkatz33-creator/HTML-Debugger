import { useState, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { usePlayers, useCreatePlayer, useUpdatePlayer, useDeletePlayer } from "@/hooks/use-players";
import { AttributeBar } from "@/components/AttributeBar";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, 
  Trash2, 
  Edit2, 
  ShieldCheck, 
  ShieldAlert, 
  Dna,
  Save,
  X,
  Activity
} from "lucide-react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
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

export default function Roster() {
  const { data: players, isLoading } = usePlayers();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const selectedPlayer = players?.find(p => p.id === selectedId) || players?.[0];
  
  // Set default selection on load
  if (!selectedId && players?.length && players.length > 0) {
    setSelectedId(players[0].id);
  }

  return (
    <div className="min-h-screen bg-background text-foreground pl-64 overflow-hidden h-screen flex flex-col">
      <Sidebar />
      <Header title="Active Roster" />

      <main className="flex-1 flex overflow-hidden">
        {/* Left Panel: List */}
        <div className="w-1/3 border-r border-white/5 bg-background/50 flex flex-col">
          <div className="p-4 border-b border-white/5 flex justify-between items-center bg-card/20">
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
              {players?.length || 0} Records Found
            </span>
            <Button 
              size="sm" 
              onClick={() => setIsCreateOpen(true)}
              className="bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20"
            >
              <Plus className="w-4 h-4 mr-2" /> Add Talent
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin p-2 space-y-2">
            {isLoading ? (
              <div className="text-center p-8 text-muted-foreground animate-pulse">Scanning database...</div>
            ) : (
              players?.map((player) => (
                <div
                  key={player.id}
                  onClick={() => { setSelectedId(player.id); setIsEditMode(false); }}
                  className={clsx(
                    "p-3 rounded-lg border cursor-pointer transition-all duration-200 flex items-center gap-4 group hover:border-primary/30",
                    selectedId === player.id 
                      ? "bg-primary/10 border-primary/50 shadow-[inset_0_0_20px_rgba(39,199,255,0.1)]" 
                      : "bg-card/40 border-white/5 hover:bg-white/5"
                  )}
                >
                  <div className="relative">
                    <div className="w-12 h-12 rounded bg-white/5 flex items-center justify-center overflow-hidden border border-white/10">
                      {player.avatar ? (
                        <img src={player.avatar} alt={player.name} className="w-full h-full object-cover" />
                      ) : (
                        <Dna className="w-6 h-6 text-muted-foreground" />
                      )}
                    </div>
                    <div className={clsx(
                      "absolute -bottom-1 -right-1 w-3 h-3 rounded-full border border-background shadow-sm",
                      player.status === 'Active' ? 'bg-emerald-500' : 'bg-red-500'
                    )} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <h4 className={clsx("font-bold truncate", selectedId === player.id ? "text-primary" : "text-white")}>
                        {player.name}
                      </h4>
                      <span className="text-xs font-mono font-bold bg-white/10 px-1.5 py-0.5 rounded text-white border border-white/5">
                        {player.overall}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className={clsx(
                        "px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
                        player.role === 'Face' ? "bg-blue-500/10 text-blue-400" : 
                        player.role === 'Heel' ? "bg-red-500/10 text-red-400" : "bg-purple-500/10 text-purple-400"
                      )}>
                        {player.role}
                      </span>
                      <span>•</span>
                      <span className="truncate">{player.nickname || "No Nickname"}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Panel: Details */}
        <div className="flex-1 overflow-y-auto bg-black/20 p-8 relative">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none" />
          
          {selectedPlayer ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedPlayer.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="max-w-4xl mx-auto space-y-8 relative z-10"
              >
                {/* Profile Header */}
                <div className="flex items-start gap-8">
                  <div className="w-40 h-40 rounded-xl bg-gradient-to-br from-gray-800 to-black border-2 border-white/10 shadow-2xl flex items-center justify-center overflow-hidden shrink-0 relative group">
                    {selectedPlayer.avatar ? (
                      <img src={selectedPlayer.avatar} alt={selectedPlayer.name} className="w-full h-full object-cover" />
                    ) : (
                      <Dna className="w-16 h-16 text-white/20" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-2">
                      <span className="text-xs text-white font-mono">ID: {selectedPlayer.id.toString().padStart(4, '0')}</span>
                    </div>
                  </div>

                  <div className="flex-1 pt-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <h1 className="text-5xl font-black text-white tracking-tighter uppercase mb-2 text-shadow-glow">
                          {selectedPlayer.name}
                        </h1>
                        <p className="text-xl text-primary font-mono tracking-widest uppercase mb-4">
                          "{selectedPlayer.nickname}"
                        </p>
                        <div className="flex gap-3">
                          <div className="flex items-center gap-2 px-3 py-1 rounded bg-white/5 border border-white/10">
                            {selectedPlayer.role === 'Face' ? <ShieldCheck className="w-4 h-4 text-blue-400" /> : <ShieldAlert className="w-4 h-4 text-red-400" />}
                            <span className="text-sm font-bold text-white uppercase">{selectedPlayer.role}</span>
                          </div>
                          <div className={clsx(
                            "flex items-center gap-2 px-3 py-1 rounded border",
                            selectedPlayer.status === 'Active' 
                              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                              : "bg-red-500/10 border-red-500/20 text-red-400"
                          )}>
                            <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
                            <span className="text-sm font-bold uppercase">{selectedPlayer.status}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-3">
                         <div className="text-right">
                           <span className="block text-5xl font-black text-white font-mono leading-none">
                             {selectedPlayer.overall}
                           </span>
                           <span className="text-xs text-muted-foreground uppercase tracking-widest">Overall Rating</span>
                         </div>
                         <Button 
                           variant="outline" 
                           size="sm" 
                           onClick={() => setIsEditMode(true)}
                           className="border-primary/30 text-primary hover:bg-primary/10 hover:text-primary"
                         >
                           <Edit2 className="w-4 h-4 mr-2" /> Edit Profile
                         </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Attributes Grid */}
                <div className="cyber-panel rounded-xl p-8">
                  <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2 border-b border-white/5 pb-4">
                    <Activity className="w-5 h-5 text-primary" />
                    Performance Metrics
                  </h3>
                  
                  <div className="grid grid-cols-2 gap-x-12 gap-y-6">
                    <AttributeBar label="Scoring Power" value={selectedPlayer.scoringPower || 50} />
                    <AttributeBar label="Triple Precision" value={selectedPlayer.triplePrecision || 50} color="bg-purple-500" />
                    <AttributeBar label="Throw Consistency" value={selectedPlayer.throwConsistency || 50} color="bg-blue-500" />
                    <AttributeBar label="Double Rate" value={selectedPlayer.doubleRate || 50} color="bg-indigo-500" />
                    <AttributeBar label="Nerves" value={selectedPlayer.nerves || 50} color="bg-red-500" />
                    <AttributeBar label="Focus" value={selectedPlayer.focus || 50} color="bg-sky-500" />
                    <AttributeBar label="Stamina" value={selectedPlayer.stamina || 50} color="bg-green-500" />
                    <AttributeBar label="Confidence" value={selectedPlayer.confidence || 50} color="bg-orange-500" />
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground flex-col gap-4">
              <Dna className="w-16 h-16 opacity-20" />
              <p>Select a talent from the roster list</p>
            </div>
          )}
        </div>
      </main>
      
      <PlayerFormDialog 
        open={isCreateOpen} 
        onOpenChange={setIsCreateOpen} 
      />

      <PlayerFormDialog 
        open={isEditMode} 
        onOpenChange={setIsEditMode} 
        player={selectedPlayer}
      />
    </div>
  );
}

function PlayerFormDialog({ open, onOpenChange, player }: { open: boolean, onOpenChange: (v: boolean) => void, player?: Player }) {
  const { toast } = useToast();
  const createMutation = useCreatePlayer();
  const updateMutation = useUpdatePlayer();
  const deleteMutation = useDeletePlayer();

  const form = useForm<InsertPlayer>({
    resolver: zodResolver(insertPlayerSchema),
    defaultValues: player || {
      name: "",
      nickname: "",
      status: "Active",
      role: "Face",
      overall: 50,
      scoringPower: 50,
      triplePrecision: 50,
      throwConsistency: 50,
      doubleRate: 50,
      nerves: 50,
      focus: 50,
      stamina: 50,
      confidence: 50,
      avatar: "",
    },
  });

  const onSubmit = async (data: InsertPlayer) => {
    try {
      if (player) {
        await updateMutation.mutateAsync({ id: player.id, ...data });
        toast({ title: "Updated", description: "Player stats updated successfully" });
      } else {
        await createMutation.mutateAsync(data);
        toast({ title: "Created", description: "New player added to roster" });
      }
      onOpenChange(false);
      if (!player) form.reset();
    } catch (e) {
      toast({ title: "Error", description: "Failed to save player", variant: "destructive" });
    }
  };

  const handleDelete = async () => {
    if (!player) return;
    if (confirm("Are you sure you want to terminate this contract?")) {
      await deleteMutation.mutateAsync(player.id);
      onOpenChange(false);
      toast({ title: "Deleted", description: "Player removed from database" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-card border-white/10 text-white">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold uppercase tracking-wider">
            {player ? "Update Profile" : "New Contract Entry"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input {...field} className="bg-black/20 border-white/10" placeholder="Ring Name" />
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
                    <FormLabel>Nickname</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} className="bg-black/20 border-white/10" placeholder='"The Phenomenal"' />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value || "Face"}>
                      <FormControl>
                        <SelectTrigger className="bg-black/20 border-white/10">
                          <SelectValue placeholder="Select role" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-card border-white/10">
                        <SelectItem value="Face">Face (Good)</SelectItem>
                        <SelectItem value="Heel">Heel (Bad)</SelectItem>
                        <SelectItem value="Tweener">Tweener (Neutral)</SelectItem>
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
                    <FormLabel>Medical Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-black/20 border-white/10">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-card border-white/10">
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="Injured">Injured</SelectItem>
                        <SelectItem value="Inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4 pt-4 border-t border-white/5">
              <h4 className="text-sm font-bold text-primary uppercase">Attributes (0-99)</h4>
              <div className="grid grid-cols-4 gap-4">
                {['overall', 'scoringPower', 'triplePrecision', 'throwConsistency', 'doubleRate', 'nerves', 'focus', 'stamina', 'confidence'].map((attr) => (
                  <FormField
                    key={attr}
                    control={form.control}
                    name={attr as any}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="capitalize text-xs">{attr.replace(/([A-Z])/g, ' $1').trim()}</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field}
                            onChange={e => field.onChange(parseInt(e.target.value))} 
                            className="bg-black/20 border-white/10 text-center font-mono" 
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
                <Button type="button" variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending}>
                  <Trash2 className="w-4 h-4 mr-2" /> Release
                </Button>
              ) : <div />}
              
              <div className="flex gap-2">
                <DialogClose asChild>
                  <Button type="button" variant="ghost">Cancel</Button>
                </DialogClose>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="bg-primary text-black hover:bg-primary/90">
                  <Save className="w-4 h-4 mr-2" /> {player ? "Save Changes" : "Sign Talent"}
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
