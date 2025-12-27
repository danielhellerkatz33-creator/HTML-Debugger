import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { useEvents, useCreateEvent, useUpdateEvent, useDeleteEvent } from "@/hooks/use-events";
import { useGameState, useSimDay } from "@/hooks/use-game-state";
import { format, parseISO, isAfter, isBefore, isSameDay } from "date-fns";
import { de } from "date-fns/locale";
import { Plus, Calendar as CalendarIcon, MapPin, Play, Trophy, Pencil, Trash2, ImageIcon, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertEventSchema, type InsertEvent, type Event } from "@shared/schema";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

export default function Calendar() {
  const { data: events } = useEvents();
  const { data: gameState, isLoading: stateLoading } = useGameState();
  const simDayMutation = useSimDay();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);

  const currentDate = gameState?.currentDate ? parseISO(gameState.currentDate) : new Date("2011-12-01");
  
  const upcomingEvents = events?.filter(e => {
    const startDate = parseISO(e.startDate);
    return isAfter(startDate, currentDate) || isSameDay(startDate, currentDate);
  }).sort((a, b) => parseISO(a.startDate).getTime() - parseISO(b.startDate).getTime()) || [];

  const pastEvents = events?.filter(e => {
    const endDate = parseISO(e.endDate);
    return isBefore(endDate, currentDate);
  }) || [];

  const handleCreateNew = () => {
    setEditingEvent(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (event: Event) => {
    setEditingEvent(event);
    setIsDialogOpen(true);
  };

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
              onClick={handleCreateNew}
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
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {upcomingEvents.map((event) => (
              <div 
                key={event.id} 
                className="cyber-panel rounded-xl overflow-hidden group hover:border-primary/50 transition-all cursor-pointer flex flex-col"
                onClick={() => handleEdit(event)}
                data-testid={`event-card-${event.id}`}
              >
                <div className="relative aspect-[4/3] bg-gradient-to-br from-white/5 to-white/[0.02]">
                  {event.image ? (
                    <img 
                      src={event.image} 
                      alt={event.name}
                      className="w-full h-full object-contain p-4"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center">
                      <span className="text-sm font-bold text-primary uppercase tracking-wider">
                        {format(parseISO(event.startDate), "MMMM", { locale: de })}
                      </span>
                      <span className="text-5xl font-black text-white">
                        {format(parseISO(event.startDate), "dd")}
                      </span>
                      <span className="text-lg text-muted-foreground">
                        {format(parseISO(event.startDate), "yyyy")}
                      </span>
                    </div>
                  )}
                  
                  <div className="absolute top-2 right-2">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border backdrop-blur-sm ${
                      event.type === 'Major' ? 'bg-purple-500/30 text-purple-300 border-purple-500/50' : 
                      event.type === 'TV' ? 'bg-blue-500/30 text-blue-300 border-blue-500/50' :
                      event.type === 'ProTour' ? 'bg-emerald-500/30 text-emerald-300 border-emerald-500/50' :
                      'bg-white/20 text-white/80 border-white/30'
                    }`}>
                      {event.type}
                    </span>
                  </div>
                  
                  <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="bg-black/60 backdrop-blur-sm rounded p-1.5">
                      <Pencil className="w-3 h-3 text-white" />
                    </div>
                  </div>
                </div>
                
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-bold text-white text-sm leading-tight mb-2 line-clamp-2">{event.name}</h3>
                  
                  <div className="mt-auto space-y-1">
                    {event.venue && (
                      <p className="text-muted-foreground text-xs flex items-center gap-1.5">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{event.venue}</span>
                      </p>
                    )}
                    <p className="text-muted-foreground text-xs flex items-center gap-1.5">
                      <CalendarIcon className="w-3 h-3 shrink-0" />
                      {format(parseISO(event.startDate), "dd.MM.")} - {format(parseISO(event.endDate), "dd.MM.yyyy")}
                    </p>
                  </div>
                  
                  {event.prizeMoney && event.prizeMoney > 0 && (
                    <div className="mt-3 pt-3 border-t border-white/10">
                      <p className="text-sm font-bold text-emerald-400 font-mono">
                        {event.prizeMoney.toLocaleString('de-DE')} GBP
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {upcomingEvents.length === 0 && (
              <div className="col-span-full text-center py-20 bg-white/5 rounded-xl border border-white/5 border-dashed">
                <CalendarIcon className="w-10 h-10 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">Keine anstehenden Events</p>
                <p className="text-xs text-muted-foreground mt-2">Erstelle ein Event oder simuliere Tage weiter</p>
              </div>
            )}
          </div>
        </div>
      </main>
      
      <EventDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        event={editingEvent}
      />
    </div>
  );
}

const PRIZE_STAGES = [
  "Winner",
  "Runner-up", 
  "Semi-finalists",
  "Quarter-finalists",
  "Last 16",
  "Last 32",
  "Last 64",
  "Last 128",
  "Last 256",
  "Vorrunde"
];

function EventDialog({ open, onOpenChange, event }: { open: boolean, onOpenChange: (v: boolean) => void, event: Event | null }) {
  const { toast } = useToast();
  const createMutation = useCreateEvent();
  const updateMutation = useUpdateEvent();
  const deleteMutation = useDeleteEvent();
  const isEditing = !!event;
  
  const [prizeStructure, setPrizeStructure] = useState<Record<string, number>>({});
  const [eventImage, setEventImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const form = useForm<InsertEvent>({
    resolver: zodResolver(insertEventSchema),
    defaultValues: {
      name: "",
      type: "Major",
      venue: "",
      startDate: "2011-01-15",
      endDate: "2011-01-15",
      prizeMoney: 0,
      participants: 64,
      description: "",
    },
  });

  useEffect(() => {
    if (event) {
      form.reset({
        name: event.name,
        type: event.type,
        venue: event.venue || "",
        startDate: event.startDate,
        endDate: event.endDate,
        prizeMoney: event.prizeMoney || 0,
        participants: event.participants || 64,
        description: event.description || "",
      });
      setPrizeStructure(event.prizeStructure || {});
      setEventImage(event.image || null);
    } else {
      form.reset({
        name: "",
        type: "Major",
        venue: "",
        startDate: "2011-01-15",
        endDate: "2011-01-15",
        prizeMoney: 0,
        participants: 64,
        description: "",
      });
      setPrizeStructure({});
      setEventImage(null);
    }
  }, [event, form]);

  const handleImageUpload = async (file: File) => {
    setIsUploading(true);
    try {
      const urlRes = await fetch("/api/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: file.name,
          size: file.size,
          contentType: file.type || "image/jpeg"
        })
      });
      if (!urlRes.ok) throw new Error("Failed to get upload URL");
      const { uploadURL, objectPath } = await urlRes.json();

      await fetch(uploadURL, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type || "image/jpeg" }
      });

      setEventImage(objectPath);
    } catch (err) {
      toast({ title: "Fehler", description: "Bild konnte nicht hochgeladen werden", variant: "destructive" });
    }
    setIsUploading(false);
  };

  const updatePrizeStage = (stage: string, value: number) => {
    setPrizeStructure(prev => {
      if (value === 0) {
        const { [stage]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [stage]: value };
    });
  };

  const onSubmit = async (data: InsertEvent) => {
    try {
      const submitData = {
        ...data,
        prizeStructure: Object.keys(prizeStructure).length > 0 ? prizeStructure : null,
        image: eventImage,
      };
      if (isEditing) {
        await updateMutation.mutateAsync({ id: event.id, data: submitData });
        toast({ title: "Erfolg", description: "Event aktualisiert" });
      } else {
        await createMutation.mutateAsync(submitData);
        toast({ title: "Erfolg", description: "Event erstellt" });
      }
      onOpenChange(false);
      form.reset();
      setPrizeStructure({});
    } catch (e) {
      toast({ title: "Fehler", description: "Event konnte nicht gespeichert werden", variant: "destructive" });
    }
  };

  const handleDelete = async () => {
    if (!event) return;
    try {
      await deleteMutation.mutateAsync(event.id);
      toast({ title: "Erfolg", description: "Event geloescht" });
      onOpenChange(false);
    } catch (e) {
      toast({ title: "Fehler", description: "Event konnte nicht geloescht werden", variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-white/10 text-white max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Event bearbeiten" : "Neues Event erstellen"}</DialogTitle>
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

            <div className="grid grid-cols-2 gap-4">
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
                name="participants"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Teilnehmer</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        {...field} 
                        value={field.value || 64}
                        onChange={e => field.onChange(parseInt(e.target.value) || 64)}
                        className="bg-black/20" 
                        data-testid="input-participants"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="bg-black/20 rounded-lg p-3 border border-white/10">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Event Logo/Bild</p>
              <div className="flex items-center gap-4">
                {eventImage ? (
                  <div className="relative">
                    <img 
                      src={eventImage} 
                      alt="Event Logo" 
                      className="w-16 h-16 object-contain rounded border border-white/10"
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="absolute -top-2 -right-2 h-6 w-6"
                      onClick={() => setEventImage(null)}
                      data-testid="button-remove-event-image"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <div className="w-16 h-16 bg-black/30 rounded border border-white/10 flex items-center justify-center">
                    <ImageIcon className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
                <label className="flex-1">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageUpload(file);
                    }}
                    data-testid="input-event-image"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isUploading}
                    className="pointer-events-none"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    {isUploading ? "Wird hochgeladen..." : "Bild waehlen"}
                  </Button>
                </label>
              </div>
            </div>

            <div className="bg-black/20 rounded-lg p-3 border border-white/10">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Preisgeld-Verteilung (GBP)</p>
              
              {Object.keys(prizeStructure).length > 0 && (
                <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                  <p className="text-xs text-emerald-400 uppercase tracking-wider mb-2">Aktuelle Verteilung</p>
                  <div className="space-y-1">
                    {Object.entries(prizeStructure)
                      .sort(([,a], [,b]) => b - a)
                      .map(([stage, amount]) => (
                        <div key={stage} className="flex justify-between text-sm">
                          <span className="text-muted-foreground">{stage}</span>
                          <span className="text-emerald-400 font-mono font-bold">{amount.toLocaleString('de-DE')} GBP</span>
                        </div>
                      ))}
                    <div className="flex justify-between text-sm pt-2 mt-2 border-t border-emerald-500/20">
                      <span className="text-white font-bold">Gesamt</span>
                      <span className="text-emerald-400 font-mono font-bold">
                        {Object.values(prizeStructure).reduce((a, b) => a + b, 0).toLocaleString('de-DE')} GBP
                      </span>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="grid grid-cols-3 gap-2">
                {PRIZE_STAGES.map((stage) => (
                  <div key={stage} className="flex flex-col gap-1">
                    <label className="text-xs text-muted-foreground">{stage}</label>
                    <Input
                      type="number"
                      value={prizeStructure[stage] || ""}
                      onChange={(e) => updatePrizeStage(stage, parseInt(e.target.value) || 0)}
                      className="bg-black/30 h-8 text-sm"
                      placeholder="0"
                      data-testid={`input-prize-${stage.toLowerCase().replace(/\s+/g, '-')}`}
                    />
                  </div>
                ))}
              </div>
            </div>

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

            <div className="flex justify-between gap-2 pt-4 border-t border-white/5">
              <div>
                {isEditing && (
                  <Button 
                    type="button" 
                    variant="ghost" 
                    onClick={handleDelete}
                    disabled={deleteMutation.isPending}
                    className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    data-testid="button-delete-event"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Loeschen
                  </Button>
                )}
              </div>
              <div className="flex gap-2">
                <DialogClose asChild>
                  <Button type="button" variant="ghost" data-testid="button-cancel">Abbrechen</Button>
                </DialogClose>
                <Button 
                  type="submit" 
                  disabled={createMutation.isPending || updateMutation.isPending} 
                  className="bg-primary text-black" 
                  data-testid="button-save-event"
                >
                  {isEditing ? "Speichern" : "Event erstellen"}
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
