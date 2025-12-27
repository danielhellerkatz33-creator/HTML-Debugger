import { useState, useCallback, useMemo } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { usePlayers } from "@/hooks/use-players";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Check, X, AlertCircle, User, ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import clsx from "clsx";

interface FileWithMatch {
  file: File;
  matchedPlayerId: number | null;
  matchedPlayerName: string | null;
  objectPath?: string;
  status: "pending" | "uploading" | "uploaded" | "error";
}

function normalizeNameForMatch(name: string): string {
  return name
    .toLowerCase()
    .replace(/\.(jpg|jpeg|png|gif|webp)$/i, "")
    .replace(/[_-]/g, " ")
    .trim();
}

export default function BulkImageUpload() {
  const { data: players } = usePlayers();
  const [files, setFiles] = useState<FileWithMatch[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const matchFileToPlayer = useCallback((file: File) => {
    if (!players) return { id: null, name: null };
    
    const normalizedFileName = normalizeNameForMatch(file.name);
    
    for (const player of players) {
      const normalizedPlayerName = normalizeNameForMatch(player.name);
      if (normalizedFileName === normalizedPlayerName) {
        return { id: player.id, name: player.name };
      }
    }
    
    for (const player of players) {
      const normalizedPlayerName = normalizeNameForMatch(player.name);
      if (normalizedFileName.includes(normalizedPlayerName) || 
          normalizedPlayerName.includes(normalizedFileName)) {
        return { id: player.id, name: player.name };
      }
    }
    
    return { id: null, name: null };
  }, [players]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    
    const filesWithMatches: FileWithMatch[] = selectedFiles.map(file => {
      const match = matchFileToPlayer(file);
      return {
        file,
        matchedPlayerId: match.id,
        matchedPlayerName: match.name,
        status: "pending" as const
      };
    });
    
    setFiles(filesWithMatches);
  }, [matchFileToPlayer]);

  const matchedCount = useMemo(() => 
    files.filter(f => f.matchedPlayerId !== null).length
  , [files]);

  const uploadFiles = async () => {
    setIsUploading(true);
    const matchedFiles = files.filter(f => f.matchedPlayerId !== null);
    const assignments: { playerId: number; avatarPath: string }[] = [];

    for (let i = 0; i < matchedFiles.length; i++) {
      const fileWithMatch = matchedFiles[i];
      
      setFiles(prev => prev.map(f => 
        f.file === fileWithMatch.file ? { ...f, status: "uploading" } : f
      ));

      try {
        const urlRes = await fetch("/api/uploads/request-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: fileWithMatch.file.name,
            size: fileWithMatch.file.size,
            contentType: fileWithMatch.file.type || "image/jpeg"
          })
        });
        
        if (!urlRes.ok) throw new Error("Failed to get upload URL");
        const { uploadURL, objectPath } = await urlRes.json();

        await fetch(uploadURL, {
          method: "PUT",
          body: fileWithMatch.file,
          headers: { "Content-Type": fileWithMatch.file.type || "image/jpeg" }
        });

        assignments.push({
          playerId: fileWithMatch.matchedPlayerId!,
          avatarPath: objectPath
        });

        setFiles(prev => prev.map(f => 
          f.file === fileWithMatch.file ? { ...f, status: "uploaded", objectPath } : f
        ));

      } catch (err) {
        setFiles(prev => prev.map(f => 
          f.file === fileWithMatch.file ? { ...f, status: "error" } : f
        ));
      }
    }

    if (assignments.length > 0) {
      await apiRequest("POST", "/api/players/bulk-avatar", { assignments });
      
      queryClient.invalidateQueries({ queryKey: ["/api/players"] });
      
      toast({
        title: "Erfolgreich",
        description: `${assignments.length} Spielerbilder wurden hochgeladen.`
      });
    }

    setIsUploading(false);
  };

  return (
    <div className="min-h-screen bg-background text-foreground pl-64 overflow-hidden h-screen flex flex-col">
      <Sidebar />
      <Header title="Bilder Import" />

      <main className="flex-1 overflow-auto p-6">
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Bulk-Upload Spielerbilder
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-sm text-muted-foreground">
              <p>Lade Bilder hoch, die nach Spielernamen benannt sind (z.B. "Phil Taylor.jpg").</p>
              <p>Die Bilder werden automatisch den passenden Spielern zugeordnet.</p>
            </div>

            <div className="flex items-center gap-4">
              <label className="cursor-pointer">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  data-testid="input-file-select"
                />
                <div className="px-4 py-2 bg-primary text-primary-foreground rounded-md flex items-center gap-2 hover:bg-primary/90">
                  <ImageIcon className="w-4 h-4" />
                  Bilder auswählen
                </div>
              </label>
              
              {files.length > 0 && (
                <span className="text-sm text-muted-foreground">
                  {files.length} Dateien ausgewählt, {matchedCount} Spielern zugeordnet
                </span>
              )}
            </div>

            {files.length > 0 && (
              <>
                <div className="border rounded-lg overflow-hidden max-h-96 overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50 sticky top-0">
                      <tr>
                        <th className="text-left p-3">Dateiname</th>
                        <th className="text-left p-3">Spieler</th>
                        <th className="text-center p-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {files.map((f, i) => (
                        <tr key={i} className="border-t">
                          <td className="p-3 font-mono text-xs">{f.file.name}</td>
                          <td className="p-3">
                            {f.matchedPlayerName ? (
                              <span className="flex items-center gap-2 text-green-500">
                                <User className="w-4 h-4" />
                                {f.matchedPlayerName}
                              </span>
                            ) : (
                              <span className="flex items-center gap-2 text-yellow-500">
                                <AlertCircle className="w-4 h-4" />
                                Kein Match
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-center">
                            {f.status === "pending" && f.matchedPlayerId && (
                              <span className="text-muted-foreground">Bereit</span>
                            )}
                            {f.status === "pending" && !f.matchedPlayerId && (
                              <span className="text-yellow-500">Übersprungen</span>
                            )}
                            {f.status === "uploading" && (
                              <span className="text-blue-500 animate-pulse">Lädt...</span>
                            )}
                            {f.status === "uploaded" && (
                              <Check className="w-5 h-5 text-green-500 mx-auto" />
                            )}
                            {f.status === "error" && (
                              <X className="w-5 h-5 text-red-500 mx-auto" />
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <Button
                  onClick={uploadFiles}
                  disabled={isUploading || matchedCount === 0}
                  className="w-full"
                  data-testid="button-upload-all"
                >
                  {isUploading ? "Lädt..." : `${matchedCount} Bilder hochladen`}
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
