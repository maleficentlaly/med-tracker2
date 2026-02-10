import { Flower2 } from "lucide-react";

export function Header() {
  return (
    <header className="py-8 px-4 md:px-0 mb-6">
      <div className="flex flex-col items-center justify-center text-center space-y-4">
        <div className="bg-primary/10 p-4 rounded-2xl shadow-sm animate-in fade-in zoom-in duration-500">
          <Flower2 className="w-10 h-10 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground" data-testid="text-app-title">
            Echo Bloom
          </h1>
          <p className="mt-2 text-lg text-muted-foreground font-medium max-w-[600px] text-balance" data-testid="text-tagline">
            Lasting Echoes for Little Moments
          </p>
          <p className="mt-1 text-sm text-muted-foreground max-w-[500px] text-balance" data-testid="text-subtitle">
            A gentle promise that even the smallest gestures won't be forgotten.
          </p>
        </div>
      </div>
    </header>
  );
}
