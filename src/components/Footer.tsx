import { Telescope } from "lucide-react";

const Footer = () => (
  <footer className="border-t border-border py-12 px-6">
    <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <Telescope className="w-4 h-4 text-primary" />
        <span className="font-display font-bold text-sm text-foreground">
          ASTD<span className="text-primary">.</span>
        </span>
        <span className="text-muted-foreground text-xs font-mono ml-2">v3.2.1</span>
      </div>
      <p className="font-mono text-xs text-muted-foreground">
        © 2026 Automated Space Transient Detection. All rights reserved.
      </p>
    </div>
  </footer>
);

export default Footer;
