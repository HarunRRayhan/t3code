import { useGT } from "gt-react";
import { cn } from "../../lib/utils";
import type { SidebarStatusFilter } from "../Sidebar.logic";
import { Toggle } from "../ui/toggle";
import { useSidebarStatusFilter } from "./sidebarStatusFilter";

const FILTERS = [
  { value: "all", color: "text-sidebar-foreground" },
  { value: "action", color: "text-amber-600 dark:text-amber-300/90" },
  { value: "done", color: "text-emerald-600 dark:text-emerald-300/90" },
  { value: "working", color: "text-sky-600 dark:text-sky-300/90" },
] as const;

/** One text tab per filter option, count after. */
export function SidebarStatusFilterTabs(props: {
  readonly counts: Readonly<Record<SidebarStatusFilter, number>>;
}) {
  const gt = useGT();
  const [filter, setFilter] = useSidebarStatusFilter();
  const names: Record<SidebarStatusFilter, string> = {
    all: gt`All`,
    action: gt`Attention`,
    done: gt`Done`,
    working: gt`Working`,
  };

  return (
    <div
      role="group"
      aria-label={gt`Filter threads by status`}
      className="mt-1 flex flex-wrap items-center gap-1"
    >
      {FILTERS.map((entry) => {
        const count = props.counts[entry.value];
        const selected = filter === entry.value;
        return (
          <Toggle
            key={entry.value}
            size="xs"
            variant="ghost"
            pressed={selected}
            onPressedChange={() => setFilter(entry.value)}
            aria-label={`${names[entry.value]}: ${count}`}
          >
            <span
              className={cn(
                "text-xs underline-offset-4",
                selected
                  ? cn(entry.color, "underline decoration-2")
                  : "text-sidebar-muted-foreground",
              )}
            >
              {names[entry.value]}{" "}
              <span className="font-bold tabular-nums">({count > 99 ? "99+" : count})</span>
            </span>
          </Toggle>
        );
      })}
    </div>
  );
}
