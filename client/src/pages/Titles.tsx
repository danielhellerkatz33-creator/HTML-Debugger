import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { useTitles, useCreateTitle, useUpdateTitle } from "@/hooks/use-titles";
import { usePlayers } from "@/hooks/use-players";
import { motion } from "framer-motion";
import { 
  Trophy, 
  Plus,
  Crown,
  User,
  Shield 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertTitleSchema, type InsertTitle } from "@shared/schema";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

export default function Titles() {
  const { data: titles } = useTitles();
  const { data: players } = usePlayers();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground pl-64">
      <Sidebar />
      <Header title="Championship Management" />

      <main className="p-8">
        <div className="flex justify-end mb-8">
          <Button 
            onClick={() => setIsCreateOpen(true)}
            className="bg-primary/20 text-primary hover:bg-primary/30 border border-primary/30"
          >
            <Plus className="w-4 h-4 mr-2" /> Sanction Title
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {titles?.map((title) => {
            const holder = players?.find(p => p.id === title.holderId);
            
            return (
              <motion.div 
                key={title.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="cyber-panel rounded-xl overflow-hidden group hover:border-primary/50 transition-colors"
              >
                <div className="h-32 bg-gradient-to-b from-white/5 to-transparent flex items-center justify-center p-6 relative">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  {title.imageUrl ? (
                    <img src={title.imageUrl} alt={title.name} className="h-full object-contain drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]" />
                  ) : (
                    <Trophy className="w-16 h-16 text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.4)]" />
                  )}
                </div>
                
                <div className="p-6">
                  <h3 className="text-xl font-black text-white uppercase text-center mb-1">{title.name}</h3>
                  <div className="flex justify-center mb-6">
                     <div className="px-2 py-0.5 rounded bg-white/5 text-[10px] uppercase font-bold tracking-widest text-muted-foreground border border-white/5">
                       Prestige Class {title.prestige}
                     </div>
                  </div>

                  <div className="bg-black/30 rounded-lg p-4 border border-white/5 flex items-center gap-4">
                    <div className="w-10 h-10 rounded bg-white/5 flex items-center justify-center border border-white/10 shrink-0">
                      {holder?.avatar ? (
                        <img src={holder.avatar} alt="Holder" className="w-full h-full object-cover rounded" />
                      ) : (
                        <User className="w-5 h-5 text-muted-foreground" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Current Champion</p>
                      <p className="font-bold text-white truncate">
                        {holder ? holder.name : <span className="text-muted-foreground italic">Vacant</span>}
                      </p>
                    </div>
                    <Button size="icon" variant="ghost" className="ml-auto text-muted-foreground hover:text-white">
                      <Shield className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </main>

      <TitleDialog 
        open={isCreateOpen} 
        onOpenChange={setIsCreateOpen} 
        players={players || []}
      />
    </div>
  );
}

function TitleDialog({ open, onOpenChange, players }: { open: boolean, onOpenChange: (v: boolean) => void, players: any[] }) {
  const { toast } = useToast();
  const createMutation = useCreateTitle();

  const form = useForm<InsertTitle>({
    resolver: zodResolver(insertTitleSchema),
    defaultValues: {
      name: "",
      prestige: 50,
      holderId: null,
      imageUrl: "",
    },
  });

  const onSubmit = async (data: InsertTitle) => {
    try {
      await createMutation.mutateAsync(data);
      toast({ title: "Success", description: "Championship created" });
      onOpenChange(false);
      form.reset();
    } catch (e) {
      toast({ title: "Error", description: "Failed to create title", variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-white/10 text-white">
        <DialogHeader>
          <DialogTitle>Sanction New Title</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title Name</FormLabel>
                  <FormControl>
                    <Input {...field} className="bg-black/20" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="prestige"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Prestige Level</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} className="bg-black/20" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full bg-primary text-black">Create Championship</Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
