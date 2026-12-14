import { HugeiconsIcon } from "@hugeicons/react";
import { Note01Icon } from "@hugeicons/core-free-icons";
import { formatDistanceToNow } from "date-fns";
import { cn } from "~/lib/utils";
import type { WasteEntry } from "~/lib/firestore/wasteEntries";
import type { UserProfile } from "~/lib/firestore/users";
import { Skeleton } from "~/components/ui/skeleton";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: any;
  className?: string;
}

export function StatsCard({ title, value, icon, className }: StatsCardProps) {
  return (
    <div className={cn(
      "rounded-2xl border bg-card p-4 sm:p-6",
      className
    )}>
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-2 sm:space-y-3 min-w-0">
          <p className="text-xs font-semibold text-muted-foreground">{title}</p>
          <h3 className="break-words text-2xl font-bold tracking-tight text-foreground tabular-nums sm:text-3xl">{value}</h3>
        </div>
        <div className="shrink-0 rounded-xl border bg-muted p-2.5 sm:p-3">
          <HugeiconsIcon icon={icon} className="size-5 sm:size-6 text-zinc-900 dark:text-white" />
        </div>
      </div>
    </div>
  );
}

interface RecentActivityProps {
  entries: WasteEntry[];
  users: UserProfile[];
  loading?: boolean;
}

/**
 * The five most recent disposals logged by the mobile app.
 */
export function RecentActivity({ entries, users, loading }: RecentActivityProps) {
  const recent = [...entries]
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    .slice(0, 5);

  const labelFor = (entry: WasteEntry) => {
    const user = users.find((u) => u.uid === entry.userId);
    if (!user) return "Unknown user";
    if (!user.isIndividual && user.establishmentName) return user.establishmentName;
    return user.displayName
      || `${user.firstName || ""} ${user.lastName || ""}`.trim()
      || user.email;
  };

  return (
    <div className="flex h-full flex-col rounded-2xl border bg-card p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold text-lg text-zinc-900 dark:text-white">Recent Activity</h3>
      </div>
      <div className="space-y-4 flex-1">
        {loading ? (
          <div role="status" className="space-y-4">
            <span className="sr-only">Loading recent disposals</span>
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
          </div>
        ) : recent.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <div className="p-4 bg-zinc-100 dark:bg-white/5 rounded-2xl">
              <HugeiconsIcon icon={Note01Icon} className="size-6 text-zinc-400" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">Disposals logged in the app will appear here.</p>
          </div>
        ) : (
          recent.map((entry) => (
            <div key={entry.id} className="p-4 bg-zinc-50/50 dark:bg-white/[0.02] border border-zinc-200/50 dark:border-white/[0.05] rounded-xl">
              <div className="flex items-start gap-3">
                <div className="mt-1.5 size-2 shrink-0 rounded-full bg-muted-foreground" aria-hidden="true" />
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                      {entry.weightAdded.toFixed(2)} kg
                    </h4>
                    <span className="text-[10px] text-zinc-500 font-medium shrink-0">
                      {formatDistanceToNow(entry.timestamp, { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 leading-relaxed truncate">{labelFor(entry)}</p>
                  <p className="text-xs font-medium text-muted-foreground">
                    {entry.temperature.toFixed(1)}°C · {entry.humidity.toFixed(0)}% humidity
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
