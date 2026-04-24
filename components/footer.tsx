export function Footer() {
  return (
    <footer className="border-t border-border/50 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-md bg-gradient-to-br from-[#C0C0C0] to-[#808080] flex items-center justify-center">
              <span className="font-[family-name:var(--font-display)] text-xs font-bold text-[#0A0A0A]">P</span>
            </div>
            <span className="font-[family-name:var(--font-display)] text-sm font-semibold text-foreground">
              PixelCode
            </span>
          </div>

          {/* Copyright */}
          <p className="text-sm text-muted-foreground">
            {new Date().getFullYear()} PixelCode. All rights reserved.
          </p>

          {/* Links */}
          <div className="flex items-center gap-6">
            <a href="/sign-up" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Privacy
            </a>
            <a href="/sign-in" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Terms
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
