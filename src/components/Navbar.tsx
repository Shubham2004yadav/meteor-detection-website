import { Telescope } from "lucide-react";

const Navbar = () => {
  return (
    <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Telescope className="w-5 h-5 text-primary" />
          <span className="font-display font-bold text-foreground tracking-tight">
            ASTD<span className="text-primary">.</span>
          </span>
        </div>
        <div className="hidden md:flex items-center gap-8 font-display text-sm text-muted-foreground">
          <a href="#" className="hover:text-foreground transition-colors">Pipeline</a>
          <a href="#" className="hover:text-foreground transition-colors">Data</a>
          <a href="#" className="hover:text-foreground transition-colors">API</a>
          <a href="#" className="hover:text-foreground transition-colors">Publications</a>
        </div>
        <button className="px-4 py-2 rounded-md bg-primary text-primary-foreground font-display text-sm font-semibold hover:bg-primary/90 transition-colors">
          Access Portal
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
