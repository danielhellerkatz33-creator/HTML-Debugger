import { useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Plus, Edit, Trash2, Crown, Calendar, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTitles, useCreateTitle, useUpdateTitle, useDeleteTitle, useTitleHistory } from "@/hooks/use-titles";
import { usePlayers } from "@/hooks/use-players";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import type { Title } from "@shared/routes";

const TITLE_CATEGORIES = ["Major", "TV", "Pro Tour", "European Tour", "Minor"];

export default function Titles() {
  const { data: titles = [], isLoading } = useTitles();
  const createTitle = useCreateTitle();
  const updateTitle = useUpdateTitle();
  const deleteTitle = useDeleteTitle();
  
  const [selectedTitle, setSelectedTitle] = useState<Title | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    shortName: "",
    category: "Major",
    prestige: 50,
    description: "",
  });

  const resetForm = () => {
    setFormData({
      name: "",
      shortName: "",
      category: "Major",
      prestige: 50,
      description: "",
    });
  };

  const handleCreate = async () => {
    await createTitle.mutateAsync({
      name: formData.name,
      shortName: formData.shortName || null,
      category: formData.category,
      prestige: formData.prestige,
      description: formData.description || null,
    });
    setIsCreateOpen(false);
    resetForm();
  };

  const handleEdit = async () => {
    if (!selectedTitle) return;
    await updateTitle.mutateAsync({
      id: selectedTitle.id,
      data: {
        name: formData.name,
        shortName: formData.shortName || null,
        category: formData.category,
        prestige: formData.prestige,
        description: formData.description || null,
      },
    });
    setIsEditOpen(false);
    resetForm();
  };

  const handleDelete = async (id: number) => {
    if (confirm("Titel wirklich loeschen?")) {
      await deleteTitle.mutateAsync(id);
      if (selectedTitle?.id === id) {
        setSelectedTitle(null);
      }
    }
  };

  const openEditDialog = (title: Title) => {
    setSelectedTitle(title);
    setFormData({
      name: title.name,
      shortName: title.shortName || "",
      category: title.category || "Major",
      prestige: title.prestige || 50,
      description: title.description || "",
    });
    setIsEditOpen(true);
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Major": return "bg-amber-500/20 text-amber-400 border-amber-500/30";
      case "TV": return "bg-purple-500/20 text-purple-400 border-purple-500/30";
      case "Pro Tour": return "bg-cyan-500/20 text-cyan-400 border-cyan-500/30";
      case "European Tour": return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
      default: return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground pl-64">
      <Sidebar />
      <Header title="Titel" />
      
      <motion.main
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-8 space-y-6"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Trophy className="w-8 h-8 text-amber-400" />
            <div>
              <h1 className="text-2xl font-bold text-foreground">Titel-Verwaltung</h1>
              <p className="text-sm text-muted-foreground">{titles.length} Titel im System</p>
            </div>
          </div>
          
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-title" onClick={resetForm}>
                <Plus className="w-4 h-4 mr-2" />
                Neuer Titel
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-cyber-cyan/20">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-cyber-cyan">
                  <Crown className="w-5 h-5" />
                  Neuen Titel erstellen
                </DialogTitle>
              </DialogHeader>
              <TitleForm
                formData={formData}
                setFormData={setFormData}
                onSubmit={handleCreate}
                isPending={createTitle.isPending}
                submitLabel="Erstellen"
              />
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-pulse text-muted-foreground">Lade Titel...</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card className="bg-card/50 border-white/10">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Alle Titel</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[600px]">
                    <div className="space-y-2">
                      {titles.map((title) => (
                        <div
                          key={title.id}
                          className={`p-4 rounded-lg border cursor-pointer transition-all ${
                            selectedTitle?.id === title.id
                              ? "bg-cyber-cyan/10 border-cyber-cyan/30"
                              : "bg-black/20 border-white/10 hover-elevate"
                          }`}
                          onClick={() => setSelectedTitle(title)}
                          data-testid={`card-title-${title.id}`}
                        >
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                              <Trophy className="w-5 h-5 text-amber-400" />
                              <div>
                                <div className="font-bold text-foreground">{title.name}</div>
                                {title.shortName && (
                                  <div className="text-xs text-muted-foreground">{title.shortName}</div>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge className={getCategoryColor(title.category || "Major")}>
                                {title.category}
                              </Badge>
                              <Badge variant="outline" className="font-mono">
                                {title.prestige}
                              </Badge>
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openEditDialog(title);
                                }}
                                data-testid={`button-edit-title-${title.id}`}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(title.id);
                                }}
                                data-testid={`button-delete-title-${title.id}`}
                              >
                                <Trash2 className="w-4 h-4 text-red-400" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                      {titles.length === 0 && (
                        <div className="text-center py-12 text-muted-foreground">
                          Noch keine Titel vorhanden
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>

            <div>
              {selectedTitle ? (
                <TitleDetails title={selectedTitle} />
              ) : (
                <Card className="bg-card/50 border-white/10">
                  <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                    <Trophy className="w-12 h-12 mb-4 opacity-30" />
                    <p>Waehle einen Titel aus um Details zu sehen</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent className="bg-card border-cyber-cyan/20">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-cyber-cyan">
                <Edit className="w-5 h-5" />
                Titel bearbeiten
              </DialogTitle>
            </DialogHeader>
            <TitleForm
              formData={formData}
              setFormData={setFormData}
              onSubmit={handleEdit}
              isPending={updateTitle.isPending}
              submitLabel="Speichern"
            />
          </DialogContent>
        </Dialog>
      </motion.main>
    </div>
  );
}

function TitleForm({
  formData,
  setFormData,
  onSubmit,
  isPending,
  submitLabel,
}: {
  formData: {
    name: string;
    shortName: string;
    category: string;
    prestige: number;
    description: string;
  };
  setFormData: (data: any) => void;
  onSubmit: () => void;
  isPending: boolean;
  submitLabel: string;
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Titel Name *</Label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="z.B. PDC World Champion"
          className="bg-black/30"
          data-testid="input-title-name"
        />
      </div>
      
      <div className="space-y-2">
        <Label>Kurzname</Label>
        <Input
          value={formData.shortName}
          onChange={(e) => setFormData({ ...formData, shortName: e.target.value })}
          placeholder="z.B. World Champion"
          className="bg-black/30"
          data-testid="input-title-shortname"
        />
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Kategorie</Label>
          <Select
            value={formData.category}
            onValueChange={(v) => setFormData({ ...formData, category: v })}
          >
            <SelectTrigger className="bg-black/30" data-testid="select-title-category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TITLE_CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label>Prestige (0-100)</Label>
          <Input
            type="number"
            min={0}
            max={100}
            value={formData.prestige}
            onChange={(e) => setFormData({ ...formData, prestige: parseInt(e.target.value) || 0 })}
            className="bg-black/30"
            data-testid="input-title-prestige"
          />
        </div>
      </div>
      
      <div className="space-y-2">
        <Label>Beschreibung</Label>
        <Textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Optionale Beschreibung..."
          className="bg-black/30 resize-none"
          rows={3}
          data-testid="input-title-description"
        />
      </div>
      
      <Button
        onClick={onSubmit}
        disabled={!formData.name || isPending}
        className="w-full"
        data-testid="button-submit-title"
      >
        {isPending ? "Speichern..." : submitLabel}
      </Button>
    </div>
  );
}

function TitleDetails({ title }: { title: Title }) {
  const { data: history = [], isLoading } = useTitleHistory(title.id);
  const { data: players = [] } = usePlayers();

  const getPlayerName = (playerId: number) => {
    const player = players.find((p) => p.id === playerId);
    return player?.name || `Spieler #${playerId}`;
  };

  const currentHolder = history.find((h) => !h.lostDate);

  return (
    <Card className="bg-card/50 border-white/10">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-400" />
          <CardTitle className="text-lg">{title.name}</CardTitle>
        </div>
        {title.shortName && (
          <p className="text-sm text-muted-foreground">{title.shortName}</p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
            {title.category}
          </Badge>
          <Badge variant="outline" className="font-mono">
            Prestige: {title.prestige}
          </Badge>
        </div>
        
        {title.description && (
          <p className="text-sm text-muted-foreground">{title.description}</p>
        )}
        
        {currentHolder && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
            <div className="flex items-center gap-2 text-xs text-emerald-400 uppercase tracking-wider mb-1">
              <Crown className="w-4 h-4" />
              Aktueller Titeltraeger
            </div>
            <div className="font-bold text-foreground">
              {getPlayerName(currentHolder.playerId)}
            </div>
            <div className="text-xs text-muted-foreground">
              Seit {new Date(currentHolder.wonDate).toLocaleDateString("de-DE")}
            </div>
          </div>
        )}
        
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider mb-2">
            <Calendar className="w-4 h-4" />
            Titel-Historie
          </div>
          {isLoading ? (
            <div className="text-sm text-muted-foreground">Lade...</div>
          ) : history.length > 0 ? (
            <ScrollArea className="h-[200px]">
              <div className="space-y-2">
                {history.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-2 bg-black/20 rounded-lg border border-white/5"
                  >
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-cyber-cyan" />
                      <span className="font-medium">{getPlayerName(entry.playerId)}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {new Date(entry.wonDate).toLocaleDateString("de-DE")}
                      {entry.lostDate && ` - ${new Date(entry.lostDate).toLocaleDateString("de-DE")}`}
                      {entry.defenses && entry.defenses > 0 && (
                        <span className="ml-2 text-amber-400">({entry.defenses} Verteidigungen)</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          ) : (
            <div className="text-sm text-muted-foreground py-4 text-center">
              Noch keine Historie vorhanden
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
