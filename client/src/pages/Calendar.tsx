import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { useEvents, useCreateEvent } from "@/hooks/use-events";
import { format } from "date-fns";
import { Plus, Calendar as CalendarIcon, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground pl-64">
      <Sidebar />
      <Header title="Event Schedule" />

      <main className="p-8">
        <div className="flex justify-between items-center mb-8">
           <h2 className="text-xl font-bold text-white uppercase tracking-wider flex items-center gap-2">
             <CalendarIcon className="w-5 h-5 text-primary" />
             Upcoming Shows
           </h2>
           <Button 
            onClick={() => setIsCreateOpen(true)}
            className="bg-primary text-black hover:bg-primary/90"
           >
             <Plus className="w-4 h-4 mr-2" /> Book Event
           </Button>
        </div>

        <div className="grid gap-4">
          {events?.map((event) => (
            <div key={event.id} className="cyber-panel p-6 rounded-xl flex items-center gap-6 group hover:border-primary/50 transition-colors">
              <div className="w-16 h-16 rounded-lg bg-white/5 border border-white/10 flex flex-col items-center justify-center shrink-0">
                <span className="text-xs font-bold text-primary uppercase">{format(event.date, "MMM")}</span>
                <span className="text-2xl font-black text-white">{format(event.date, "dd")}</span>
              </div>
              
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="text-xl font-bold text-white">{event.title}</h3>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                    event.type === 'PPV' ? 'bg-purple-500/20 text-purple-400 border-purple-500/30' : 
                    event.type === 'TV' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' :
                    'bg-white/10 text-muted-foreground border-white/10'
                  }`}>
                    {event.type}
                  </span>
                </div>
                <p className="text-muted-foreground text-sm">{event.description || "No description provided."}</p>
              </div>

              <div className="flex flex-col items-end gap-2">
                <Button variant="outline" size="sm" className="border-white/10 text-muted-foreground hover:text-white">
                  Match Card
                </Button>
              </div>
            </div>
          ))}
          
          {(!events || events.length === 0) && (
            <div className="text-center py-20 bg-white/5 rounded-xl border border-white/5 border-dashed">
              <CalendarIcon className="w-10 h-10 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">No events scheduled</p>
            </div>
          )}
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
      title: "",
      type: "TV",
      description: "",
      date: new Date(),
    },
  });

  const onSubmit = async (data: InsertEvent) => {
    try {
      await createMutation.mutateAsync(data);
      toast({ title: "Success", description: "Event scheduled" });
      onOpenChange(false);
      form.reset();
    } catch (e) {
      toast({ title: "Error", description: "Failed to create event", variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-white/10 text-white">
        <DialogHeader>
          <DialogTitle>Book New Event</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Event Name</FormLabel>
                  <FormControl>
                    <Input {...field} className="bg-black/20" />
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
                    <FormLabel>Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                       <FormControl>
                         <SelectTrigger className="bg-black/20">
                           <SelectValue />
                         </SelectTrigger>
                       </FormControl>
                       <SelectContent className="bg-card border-white/10">
                         <SelectItem value="TV">TV Taping</SelectItem>
                         <SelectItem value="PPV">Pay-Per-View</SelectItem>
                         <SelectItem value="House Show">House Show</SelectItem>
                       </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date</FormLabel>
                    <FormControl>
                      <Input 
                        type="date" 
                        value={field.value ? format(field.value, 'yyyy-MM-dd') : ''}
                        onChange={(e) => field.onChange(new Date(e.target.value))}
                        className="bg-black/20" 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
             <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description / Arena</FormLabel>
                    <FormControl>
                      <Textarea {...field} value={field.value || ""} className="bg-black/20" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            <Button type="submit" className="w-full bg-primary text-black">Confirm Booking</Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
