import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Check } from "lucide-react";

import { ChangeLabelDialog } from "@/components/change-label-dialog";
import { LabelBadge } from "@/components/label-badge";
import { Button } from "@/components/ui/button";
import { useNavigator } from "@/lib/navigator-store";
import { LABEL_NAMES, QUEUE, type Label, type NavRequest } from "@/lib/requests";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "all", label: "All" },
  { key: "admin", label: "Admin" },
  { key: "clinical", label: "Clinical" },
  { key: "redflag", label: "Red flag" },
  { key: "manual", label: "Needs manual sort" },
] as const;
type TabKey = (typeof TABS)[number]["key"];

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { tab?: TabKey } => {
    const match = TABS.find((t) => t.key === search["tab"]);
    return match && match.key !== "all" ? { tab: match.key } : {};
  },
  head: () => ({
    meta: [
      { title: "Queue | Navigator Assist" },
      {
        name: "description",
        content:
          "Prototype queue of invented online consultation requests with suggested Admin or Clinical labels for care navigators.",
      },
      { property: "og:title", content: "Queue | Navigator Assist" },
      {
        property: "og:description",
        content:
          "Prototype queue of invented online consultation requests with suggested Admin or Clinical labels for care navigators.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Queue,
});

function inTab(request: NavRequest, label: Label, tab: TabKey) {
  if (tab === "all") return true;
  // The Red flag tab keeps every red-flag match, whatever label it has now.
  if (tab === "redflag") return request.suggestion.redFlagPhrase !== null;
  return label === tab;
}

function Queue() {
  const { tab } = Route.useSearch();
  const active: TabKey = tab ?? "all";
  const { decisionOf, confirm, undo } = useNavigator();
  const [changing, setChanging] = useState<NavRequest | null>(null);

  const rows = QUEUE.filter((r) => inTab(r, decisionOf(r).label, active));
  const waiting = QUEUE.filter((r) => decisionOf(r).status === "waiting").length;

  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="text-3xl font-bold">Queue</h1>
      <p className="mt-1 text-muted-foreground">
        {QUEUE.length} online consultation requests today, {waiting} waiting for a decision.
        Suggestions are only a starting point.
      </p>

      <nav aria-label="Filter requests" className="-mx-4 mt-5 overflow-x-auto px-4">
        <ul className="flex min-w-max gap-1 border-b-2 border-border">
          {TABS.map((t) => {
            const count = QUEUE.filter((r) => inTab(r, decisionOf(r).label, t.key)).length;
            const isActive = t.key === active;
            return (
              <li key={t.key}>
                <Link
                  to="/"
                  search={t.key === "all" ? {} : { tab: t.key }}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "-mb-0.5 block border-b-4 px-3 py-2 text-lg font-semibold whitespace-nowrap",
                    isActive
                      ? "border-primary text-primary"
                      : "border-transparent text-foreground hover:border-border hover:text-primary",
                    t.key === "redflag" && !isActive && "text-flag",
                  )}
                >
                  {t.label} <span className="font-normal">({count})</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {rows.length === 0 ? (
        <p className="mt-8 rounded-md bg-secondary p-6 text-center">No requests under this tab.</p>
      ) : (
        <ul className="mt-5 flex flex-col gap-3">
          {rows.map((r) => {
            const d = decisionOf(r);
            const isRedFlag = r.suggestion.redFlagPhrase !== null;
            return (
              <li
                key={r.id}
                data-testid={`request-${r.id}`}
                className={cn(
                  "rounded-md border border-border bg-card p-4",
                  isRedFlag && "border-l-8 border-flag bg-flag-soft",
                )}
              >
                <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-baseline gap-x-3 text-base">
                      <span className="text-lg font-bold tabular-nums">{r.time}</span>
                      <span className="font-semibold">{r.initials}</span>
                      {d.sent ? (
                        <span className="font-semibold text-success-strong">Sent</span>
                      ) : d.status === "waiting" ? (
                        <span className="text-muted-foreground">Waiting</span>
                      ) : (
                        <span className="font-semibold text-success-strong">
                          {d.status === "confirmed" ? "Label confirmed" : "Label changed"}
                        </span>
                      )}
                    </p>
                    <Link
                      to="/requests/$id"
                      params={{ id: r.id }}
                      className="mt-1 block text-xl leading-snug font-semibold text-primary underline underline-offset-4 hover:text-primary-strong"
                    >
                      {r.firstLine}
                    </Link>
                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                      <LabelBadge label={d.label} />
                      {isRedFlag && d.label !== "redflag" && (
                        <span className="rounded-md border border-flag px-2.5 py-1 text-base font-bold text-flag">
                          Red-flag phrase matched
                        </span>
                      )}
                      <p className="min-w-0 text-base">
                        {d.status === "overridden" ? (
                          <>
                            Changed from {LABEL_NAMES[r.suggestion.label]}: {d.changeReason}.
                          </>
                        ) : (
                          <>
                            <span className="text-muted-foreground">Suggested because: </span>
                            {r.suggestion.reason}
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 md:justify-end">
                    {d.sent ? (
                      <p className="flex items-center gap-1.5 font-semibold text-success-strong">
                        <Check aria-hidden="true" className="size-5" /> Sent
                      </p>
                    ) : (
                      <>
                        {d.status === "waiting" ? (
                          <Button
                            onClick={() => confirm(r)}
                            disabled={d.label === "manual"}
                            title={d.label === "manual" ? "Choose a label with Change first" : undefined}
                            aria-label={`Confirm, ${r.initials} ${r.time}`}
                          >
                            Confirm
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            className="text-primary underline"
                            onClick={() => undo(r)}
                            aria-label={`Undo, ${r.initials} ${r.time}`}
                          >
                            Undo
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          onClick={() => setChanging(r)}
                          aria-label={`Change, ${r.initials} ${r.time}`}
                        >
                          Change
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ChangeLabelDialog request={changing} onClose={() => setChanging(null)} />
    </main>
  );
}
