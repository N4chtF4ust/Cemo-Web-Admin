import { HugeiconsIcon } from "@hugeicons/react";
import {
  Chart02Icon,
  CloudIcon,
  Leaf01Icon,
} from "@hugeicons/core-free-icons";
import appIconSrc from "~/assets/icon.png";
import bannerSrc from "~/assets/banner.jpeg";

const highlights = [
  {
    icon: Chart02Icon,
    title: "Live weight monitoring",
    description: "Measure food waste weight from connected IoT bins as it is collected.",
  },
  {
    icon: CloudIcon,
    title: "Waste records",
    description: "Review weight readings saved from each collection.",
  },
  {
    icon: Leaf01Icon,
    title: "Food waste trends",
    description: "Compare waste totals over time and by contributor.",
  },
];

function Landing() {
  return (
    <main className="min-h-screen overflow-hidden bg-page text-foreground selection:bg-cemo-primary/30">
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-2xl border bg-card">
            <img src={appIconSrc} alt="" width={28} height={28} className="size-7 object-contain" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">CEMO</h1>
            <p className="text-xs text-muted-foreground">Food waste monitoring</p>
          </div>
        </div>
      </header>

      <section className="relative mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 lg:px-10 lg:pb-24 lg:pt-14">
        <div className="relative overflow-hidden rounded-2xl border bg-card">
          <img
            src={bannerSrc}
            alt="CEMO Monitor smart waste analytics"
            width={2976}
            height={1440}
            fetchPriority="high"
            className="h-auto w-full lg:h-[clamp(22rem,58vw,42rem)] lg:object-cover"
          />
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-5 pb-16 sm:grid-cols-3 sm:px-8 lg:px-10 lg:pb-24">
        {highlights.map((item) => (
          <article key={item.title} className="rounded-2xl border bg-card p-6 text-card-foreground">
            <div className="mb-5 flex size-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-cemo-primary/10 dark:text-cemo-primary">
              <HugeiconsIcon icon={item.icon} className="size-5" />
            </div>
            <h2 className="font-bold">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.description}</p>
          </article>
        ))}
      </section>

      <footer className="border-t px-5 py-6 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} CEMO Monitor</span>
        </div>
      </footer>
    </main>
  );
}

export { Landing };
export default Landing;
