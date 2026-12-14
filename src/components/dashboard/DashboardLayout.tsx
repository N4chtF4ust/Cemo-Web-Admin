import { SidebarProvider, SidebarInset } from "~/components/ui/sidebar";
import { TooltipProvider } from "~/components/ui/tooltip";
import { AppSidebar } from "./AppSidebar";
import { Navbar } from "./Navbar";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <a href="#main-content" className="sr-only z-[60] rounded-lg bg-card px-4 py-2 text-foreground focus:not-sr-only focus:fixed focus:top-4 focus:left-4">
          Skip to content
        </a>
        <AppSidebar />
        {/*
         * The shell is exactly one viewport tall and `main` is the only scroll
         * container. Previously the inset was `min-h-screen`, so `main` had no
         * bounded height, its `overflow-y-auto` never engaged and the document
         * itself scrolled — which dragged the navbar and sidebar out of view on
         * long pages (Users being the longest).
         */}
        <SidebarInset className="min-w-0 bg-page flex flex-col h-svh overflow-hidden">
          <Navbar />
          <main id="main-content" tabIndex={-1} className="flex-1 min-h-0 p-4 sm:p-6 lg:p-8 overflow-x-hidden overflow-y-auto">
            {/*
             * Container, not viewport, drives the layout below: the sidebar eats
             * 256px (48px collapsed) of a `md:` viewport, so a 768px tablet only
             * has ~464px of content — narrower than the phone breakpoint above it.
             */}
            <div className="@container max-w-[1600px] mx-auto space-y-6 lg:space-y-8 relative z-10">
              {children}
            </div>
          </main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
