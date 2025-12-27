import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { Building2, FileText, Mail, DollarSign } from "lucide-react";

export default function Office() {
  return (
    <div className="min-h-screen bg-background text-foreground pl-64">
      <Sidebar />
      <Header title="Front Office" />

      <main className="p-8">
        <div className="max-w-4xl mx-auto text-center py-20">
          <Building2 className="w-20 h-20 text-white/10 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-white mb-2">Administrative Access Restricted</h2>
          <p className="text-muted-foreground">This module is currently under development. Check back in next firmware update.</p>
          
          <div className="grid grid-cols-3 gap-6 mt-12">
            {[
              { icon: FileText, label: "Contracts" },
              { icon: DollarSign, label: "Finances" },
              { icon: Mail, label: "Inbox" }
            ].map((item, i) => (
              <div key={i} className="p-6 rounded-xl border border-white/5 bg-white/5 opacity-50 cursor-not-allowed">
                <item.icon className="w-8 h-8 mx-auto mb-4 text-muted-foreground" />
                <span className="text-sm font-bold uppercase text-muted-foreground">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
