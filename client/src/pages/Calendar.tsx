import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { useEvents, useCreateEvent } from "@/hooks/use-events";
import { useGameState, useSimDay } from "@/hooks/use-game-state";
import { format, parseISO, isAfter, isBefore, isSameDay } from "date-fns";
import { de } from "date-fns/locale";
import { Plus, Calendar as CalendarIcon, MapPin, Play, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertEventSchema, type InsertEvent } from "@shared/schema";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

export default function Calendar() {
  const { data: events } = useEvents();
  const { data: gameState, isLoading: stateLoading } = useGameState();
  const simDayMutation = useSimDay();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const currentDate = gameState?.currentDate ? parseISO(gameState.currentDate) : new Date("2011-12-01");
  
  const upcomingEvents = events?.filter(e => {
    const startDate = parseISO(e.startDate);
    return isAfter(startDate, currentDate) || isSameDay(startDate, currentDate);
  }).sort((a, b) => parseISO(a.startDate).getTime() - parseISO(b.startDate).getTime()) || [];

  const pastEvents = events?.filter(e => {
    const endDate = parseISO(e.endDate);
    return isBefore(endDate, currentDate);
  }) || [];

  return (
    <div className="min-h-screen bg-background text-foreground pl-64">
      <Sidebar />
      <Header title="Kalender" />

      <main className="p-8">
        <div className="cyber-panel rounded-xl p-6 mb-8 flex flex-col md:flex-row items-center justify-between gap-4" data-testid="panel-date">
          <div className="flex items-center gap-6">
            <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
              <CalendarIcon className="w-8 h-8 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Aktuelles Datum</p>
              <h2 className="text-2xl font-bold text-white font-mono" data-testid="text-calendar-date">
                {stateLoading ? "Laden..." : format(currentDate, "dd. MMMM yyyy", { locale: de })}
              </h2>
            </div>
          </div>
          <div className="flex gap-3">
            <Button 
              onClick={() => simDayMutation.mutate()}
              disabled={simDayMutation.isPending}
              className="bg-primary text-black font-bold"
              data-testid="button-sim-day"
            >
              <Play className="w-4 h-4 mr-2" />
              {simDayMutation.isPending ? "..." : "Sim Day"}
            </Button>
            <Button 
              onClick={() => setIsCreateOpen(true)}
              variant="outline"
              className="border-white/10"
              data-testid="button-add-event"
            >
              <Plus className="w-4 h-4 mr-2" /> Event erstellen
            </Button>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-xl font-bold text-white uppercase tracking-wider flex items-center gap-2 mb-6">
            <Trophy className="w-5 h-5 text-primary" />
            Anstehende Events ({upcomingEvents.length})
          </h2>
          
          <div className="grid gap-4">
            {upcomingEvents.map((event) => (
              <div 
                key={event.id} 
                className="cyber-panel p-6 rounded-xl flex items-center gap-6 group hover:border-primary/50 transition-colors"
                data-testid={`event-card-${event.id}`}
              >
                <div className="w-16 h-16 rounded-lg bg-white/5 border border-white/10 flex flex-col items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-primary uppercase">
                    {format(parseISO(event.startDate), "MMM", { locale: de })}
                  </span>
                  <span className="text-2xl font-black text-white">
                    {format(parseISO(event.startDate), "dd")}
                  </span>
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-xl font-bold text-white">{event.name}</h3>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                      event.type === 'Major' ? 'bg-purple-500/20 text-purple-400 border-purple-500/30' : 
                      event.type === 'TV' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' :
                      event.type === 'ProTour' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' :
                      'bg-white/10 text-muted-foreground border-white/10'
                    }`}>
                      {event.type}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-sm flex items-center gap-2">
                    {event.venue && (
                      <>
                        <MapPin className="w-3 h-3" />
                        {event.venue}
                        <span>|</span>
                      </>
                    )}
                    {format(parseISO(event.startDate), "dd.MM.yyyy")} - {format(parseISO(event.endDate), "dd.MM.yyyy")}
                  </p>
                </div>

                {event.prizeMoney && event.prizeMoney > 0 && (
                  <div className="text-right">
                    <p className="text-lg font-bold text-emerald-400 font-mono">
                      {event.prizeMoney.toLocaleString('de-DE')} GBP
                    </p>
                    <p className="text-xs text-muted-foreground">Preisgeld</p>
                  </div>
                )}
              </div>
            ))}
            
            {upcomingEvents.length === 0 && (
              <div className="text-center py-20 bg-white/5 rounded-xl border border-white/5 border-dashed">
                <CalendarIcon className="w-10 h-10 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">Keine anstehenden Events</p>
                <p className="text-xs text-muted-foreground mt-2">Erstelle ein Event oder simuliere Tage weiter</p>
              </div>
            )}
          </div>
        </div>
      </main>
      
      <EventDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
    </div>
  );
}

function EventDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (v: boolean) => void }) {
  const { toast } = useToast();
  const createMutation = useCreateEvent();

  const form = useForm<InsertEvent>({
    resolver: zodResolver(insertEventSchema),
    defaultValues: {
      name: "",
      type: "Major",
      venue: "",
      startDate: "2011-12-15",
      endDate: "2012-01-02",
      prizeMoney: 0,
      description: "",
    },
  });

  const onSubmit = async (data: InsertEvent) => {
    try {
      await createMutation.mutateAsync(data);
      toast({ title: "Erfolg", description: "Event erstellt" });
      onOpenChange(false);
      form.reset();
    } catch (e) {
      toast({ title: "Fehler", description: "Event konnte nicht erstellt werden", variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-white/10 text-white max-w-lg">
        <DialogHeader>
          <DialogTitle>Neues Event erstellen</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Event Name</FormLabel>
                  <FormControl>
                    <Input {...field} className="bg-black/20" placeholder="z.B. PDC World Championship" data-testid="input-event-name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Typ</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-black/20 border-white/10" data-testid="select-event-type">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-card border-white/10">
                        <SelectItem value="Major">Major</SelectItem>
                        <SelectItem value="TV">TV Event</SelectItem>
                        <SelectItem value="ProTour">Pro Tour</SelectItem>
                        <SelectItem value="Exhibition">Exhibition</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="venue"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Veranstaltungsort</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} className="bg-black/20" placeholder="z.B. Alexandra Palace" data-testid="input-venue" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Startdatum</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} className="bg-black/20" data-testid="input-start-date" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Enddatum</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} className="bg-black/20" data-testid="input-end-date" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="prizeMoney"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Preisgeld (GBP)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      {...field} 
                      value={field.value || 0}
                      onChange={e => field.onChange(parseInt(e.target.value) || 0)}
                      className="bg-black/20" 
                      data-testid="input-prize-money"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Beschreibung (optional)</FormLabel>
                  <FormControl>
                    <Textarea {...field} value={field.value || ""} className="bg-black/20 resize-none" data-testid="input-description" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2 pt-4 border-t border-white/5">
              <DialogClose asChild>
                <Button type="button" variant="ghost" data-testid="button-cancel">Abbrechen</Button>
              </DialogClose>
              <Button type="submit" disabled={createMutation.isPending} className="bg-primary text-black" data-testid="button-create-event">
                Event erstellen
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
