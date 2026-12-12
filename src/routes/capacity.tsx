import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  EARLIER,
  HOURS,
  NOW_LABEL,
  RECEIVED_SO_FAR,
  SAFE_LIMIT,
  SORTED_SO_FAR,
} from "@/lib/capacity";
import { useNavigator } from "@/lib/navigator-store";
import { REQUESTS } from "@/lib/requests";

const description =
  "Prototype capacity view for the practice manager: requests received, sorted and waiting by hour against the safe daily limit. Invented data only.";

export const Route = createFileRoute("/capacity")({
  head: () => ({
    meta: [
      { title: "Capacity | Navigator Assist" },
      { name: "description", content: description },
      { property: "og:title", content: "Capacity | Navigator Assist" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Capacity,
});

type HourRow = { hour: string; received?: number; sorted?: number; waiting?: number };

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-md border border-border p-4">
      <dt className="text-base font-semibold text-muted-foreground">{label}</dt>
      <dd className="text-4xl font-bold tabular-nums">{value}</dd>
      {note && <dd className="text-base text-muted-foreground">{note}</dd>}
    </div>
  );
}

function Capacity() {
  const { decisionOf } = useNavigator();
  const decisions = REQUESTS.map(decisionOf);
  const confirmedNow = decisions.filter((d) => d.status === "confirmed").length;
  const overriddenNow = decisions.filter((d) => d.status === "overridden").length;

  const confirmed = EARLIER.confirmed + confirmedNow;
  const overridden = EARLIER.overridden + overriddenNow;
  const decided = confirmed + overridden;
  const confirmedPct = Math.round((confirmed / decided) * 100);
  const overriddenPct = 100 - confirmedPct;
  const redFlagRequests = REQUESTS.filter((r) => r.suggestion.redFlagPhrase !== null);
  const redFlags = EARLIER.redFlags + redFlagRequests.length;
  const redFlagsPassed =
    EARLIER.redFlags + redFlagRequests.filter((r) => decisionOf(r).sent).length;

  const lastIndex = RECEIVED_SO_FAR.length - 1;
  const rows: HourRow[] = HOURS.map((h, i) => {
    const received = RECEIVED_SO_FAR[i];
    const base = SORTED_SO_FAR[i];
    if (received === undefined || base === undefined) return { hour: `${h}:00` };
    // The current hour moves as the navigator works through the queue.
    const sorted = i === lastIndex ? base + confirmedNow + overriddenNow : base;
    return { hour: `${h}:00`, received, sorted, waiting: received - sorted };
  });
  const filled = rows.filter((r) => r.received !== undefined);
  const now = filled.at(-1);
  const received = now?.received ?? 0;
  const sorted = now?.sorted ?? 0;
  const waiting = now?.waiting ?? 0;
  const limitPct = Math.round((received / SAFE_LIMIT) * 100);

  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="text-3xl font-bold">Capacity</h1>
      <p className="mt-1 text-muted-foreground">
        Today's online consultation requests for the practice manager, as of {NOW_LABEL}.
      </p>

      <dl className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Received today" value={String(received)} note={`${limitPct}% of safe limit`} />
        <Stat label="Sorted" value={String(sorted)} />
        <Stat label="Waiting" value={String(waiting)} />
        <Stat label="Red-flag matches" value={String(redFlags)} note={`${redFlagsPassed} passed on, ${redFlags - redFlagsPassed} waiting in the queue`} />
      </dl>

      <section aria-labelledby="chart-heading" className="mt-8">
        <h2 id="chart-heading" className="text-2xl font-bold">
          Received, sorted and waiting by hour
        </h2>
        <p className="text-muted-foreground">
          Running totals at the end of each hour, against the safe limit of {SAFE_LIMIT} requests a
          day. {received} of {SAFE_LIMIT} received so far.
        </p>
        <p className="mt-2 text-muted-foreground sm:hidden">
          Swipe the chart sideways to see the whole day.
        </p>
        <div className="-mx-4 mt-3 overflow-x-auto px-4">
          <div
            className="h-[380px] min-w-[620px]"
            role="img"
            aria-label={`Bar chart of running totals by hour. At ${NOW_LABEL}: ${received} received, ${sorted} sorted, ${waiting} waiting. Safe limit ${SAFE_LIMIT} a day.`}
          >
            <ClientOnly fallback={<div className="h-full rounded-md bg-secondary" />}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={rows} margin={{ top: 28, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis
                    dataKey="hour"
                    tick={{ fill: "var(--foreground)", fontSize: 15 }}
                    stroke="var(--muted-foreground)"
                  />
                  <YAxis
                    domain={[0, 140]}
                    ticks={[0, 20, 40, 60, 80, 100, 120, 140]}
                    width={44}
                    tick={{ fill: "var(--foreground)", fontSize: 15 }}
                    stroke="var(--muted-foreground)"
                  />
                  <Tooltip cursor={{ fill: "var(--secondary)" }} />
                  <Legend wrapperStyle={{ fontSize: 17, color: "var(--foreground)" }} />
                  <Bar dataKey="received" name="Received" fill="var(--primary)" isAnimationActive={false} />
                  <Bar dataKey="sorted" name="Sorted" fill="var(--success)" isAnimationActive={false} />
                  <Bar dataKey="waiting" name="Waiting" fill="var(--caution)" isAnimationActive={false} />
                  <ReferenceLine
                    y={SAFE_LIMIT}
                    stroke="var(--flag)"
                    strokeWidth={3}
                    strokeDasharray="8 5"
                    label={{
                      value: `Safe limit: ${SAFE_LIMIT} a day`,
                      position: "insideBottomLeft",
                      fill: "var(--flag)",
                      fontSize: 16,
                      fontWeight: 700,
                    }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </ClientOnly>
          </div>
        </div>

        <details className="mt-3">
          <summary className="cursor-pointer font-semibold text-primary underline underline-offset-4">
            Show these figures as a table
          </summary>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[420px] border-collapse text-left tabular-nums">
              <thead>
                <tr className="border-b-2 border-border">
                  <th scope="col" className="py-2 pr-4">Hour</th>
                  <th scope="col" className="py-2 pr-4">Received</th>
                  <th scope="col" className="py-2 pr-4">Sorted</th>
                  <th scope="col" className="py-2">Waiting</th>
                </tr>
              </thead>
              <tbody>
                {filled.map((r) => (
                  <tr key={r.hour} className="border-b border-border">
                    <th scope="row" className="py-2 pr-4 font-semibold">{r.hour}</th>
                    <td className="py-2 pr-4">{r.received}</td>
                    <td className="py-2 pr-4">{r.sorted}</td>
                    <td className="py-2">{r.waiting}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>

      <section aria-labelledby="share-heading" className="mt-8">
        <h2 id="share-heading" className="text-2xl font-bold">
          Suggestions confirmed vs overridden
        </h2>
        <p className="text-muted-foreground">
          Out of {decided} suggestions navigators have decided on today.
        </p>
        <div
          className="mt-3 flex h-10 overflow-hidden rounded-md border border-border"
          role="img"
          aria-label={`${confirmedPct}% confirmed, ${overriddenPct}% overridden`}
        >
          <div className="bg-primary" style={{ width: `${confirmedPct}%` }} />
          <div className="bg-caution" style={{ width: `${overriddenPct}%` }} />
        </div>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="size-5 shrink-0 rounded-sm bg-primary" />
            <dt className="font-semibold">Confirmed</dt>
            <dd data-testid="confirmed-share" className="tabular-nums">
              {confirmedPct}% ({confirmed})
            </dd>
          </div>
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="size-5 shrink-0 rounded-sm bg-caution" />
            <dt className="font-semibold">Overridden</dt>
            <dd data-testid="overridden-share" className="tabular-nums">
              {overriddenPct}% ({overridden})
            </dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
