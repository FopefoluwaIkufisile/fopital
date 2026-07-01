import Link from "next/link";

function Footer() {
  return (
    <footer className="border-t border-border/30 bg-background/50 backdrop-blur-xs">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-muted-foreground font-mono">
        <div>
          &copy; {new Date().getFullYear()} Fopital. All rights reserved.
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/privacy"
            className="hover:text-foreground transition-colors"
          >
            Privacy
          </Link>
          <Link
            href="/terms"
            className="hover:text-foreground transition-colors"
          >
            Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
