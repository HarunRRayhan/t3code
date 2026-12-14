import { msg, useGT, useMessages } from "gt-react";
import { BellRingIcon, CircleCheckIcon, ListIcon, ZapIcon } from "lucide-react";

import { cn } from "../../lib/utils";
import type { SidebarStatusFilter } from "../Sidebar.logic";
import { Toggle } from "../ui/toggle";
import { useSidebarStatusFilter } from "./sidebarStatusFilter";

const FILTERS = [
  { value: "all", Icon: ListIcon, name: msg("All"), color: "text-sidebar-foreground" },
  {
    value: "action",
    Icon: BellRingIcon,
    name: msg("Attention"),
    color: "text-amber-600 dark:text-amber-300/90",
  },
  {
    value: "done",
    Icon: CircleCheckIcon,
    name: msg("Done"),
    color: "text-emerald-600 dark:text-emerald-300/90",
  },
  {
    value: "working",
    Icon: ZapIcon,
    name: msg("Working"),
    color: "text-sky-600 dark:text-sky-300/90",
  },
] as const;

/** One toggle per filter option. */
export function SidebarStatusFilterIcons(props: {
  readonly counts: Readonly<Record<SidebarStatusFilter, number>>;
}) {
  const gt = useGT();
  const m = useMessages();
  const [filter, setFilter] = useSidebarStatusFilter();

  return (
    <div
      role="group"
      aria-label={gt`Filter threads by status`}
      className="mt-1 ml-1 flex items-center gap-4"
    >
      {FILTERS.map((entry) => {
        const count = props.counts[entry.value];
        const selected = filter === entry.value;
        const name = m(entry.name);
        return (
          <Toggle
            key={entry.value}
            size="xs"
            variant="ghost"
            pressed={selected}
            onPressedChange={() => setFilter(entry.value)}
            aria-label={gt`${{ name }}: ${{ count }}`}
            title={name}
          >
            <span className="relative grid place-items-center">
              <entry.Icon
                className={cn("size-4", selected ? entry.color : "text-sidebar-muted-foreground")}
                aria-hidden
              />
              <span
                aria-hidden
                className={cn(
                  "pointer-events-none absolute -right-1.5 -bottom-1.5 text-3xs leading-none font-bold tabular-nums [paint-order:stroke] [-webkit-text-stroke:2.5px_var(--sidebar)]",
                  entry.color,
                )}
              >
                {count > 99 ? "99+" : count}
              </span>
            </span>
          </Toggle>
        );
      })}
    </div>
  );
}
