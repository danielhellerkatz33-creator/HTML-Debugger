import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { Trophy } from "lucide-react";

export default function Titles() {
  return (
    <div className="min-h-screen bg-background text-foreground pl-64">
      <Sidebar />
      <Header title="Titel" />

      <main className="p-8">
        <div className="text-center py-20 bg-white/5 rounded-xl border border-white/5 border-dashed">
          <Trophy className="w-16 h-16 text-yellow-400 mx-auto mb-4 opacity-50" />
          <h2 className="text-xl font-bold text-white mb-2">Titel-System</h2>
          <p className="text-muted-foreground">Kommt bald - fuege zuerst Spieler hinzu</p>
        </div>
      </main>
    </div>
  );
}
