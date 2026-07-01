import Link from "next/link";
import { Button } from "../ui/button";

function Navbar() {
  return (
    <nav className="flex justify-between items-center max-w-6xl w-full mx-auto px-4 py-2.5 border-b border-border/40 backdrop-blur-sm sticky top-0 z-50">
      <Link
        className="text-xl font-bold tracking-tight hover:opacity-80 transition-opacity"
        href="/"
      >
        Fop
        <span className="text-primary font-extrabold">ital</span>
      </Link>

      <div className="flex items-center gap-2">
        <Link href="/login">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 text-xs font-medium text-muted-foreground hover:text-foreground px-3"
          >
            Sign In
          </Button>
        </Link>
        <Link href="/register">
          <Button
            size="sm"
            className="h-8 text-xs font-medium px-3 shadow-md shadow-primary/10"
          >
            Get Started
          </Button>
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;
