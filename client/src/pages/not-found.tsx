import { Link } from "wouter";
import { AlertTriangle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background text-foreground p-4">
      <div className="cyber-panel p-12 rounded-xl border-red-500/30 text-center max-w-md w-full relative overflow-hidden">
        <div className="absolute inset-0 bg-red-500/5 animate-pulse" />
        
        <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]" />
        
        <h1 className="text-4xl font-black text-white mb-2 tracking-widest uppercase">
          404 Error
        </h1>
        
        <p className="text-red-400 font-mono mb-8 uppercase tracking-widest text-sm">
          System Module Not Found
        </p>
        
        <p className="text-muted-foreground mb-8">
          The requested data sector is corrupted or does not exist within the current memory bank.
        </p>

        <Link href="/">
          <a className="inline-flex items-center justify-center px-6 py-3 rounded bg-red-500 text-white font-bold hover:bg-red-600 transition-colors uppercase tracking-wider text-sm relative z-10">
            Return to Dashboard
          </a>
        </Link>
      </div>
    </div>
  );
}
