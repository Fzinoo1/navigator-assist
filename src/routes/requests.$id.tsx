import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

import { ChangeLabelDialog } from "@/components/change-label-dialog";
import { LabelBadge } from "@/components/label-badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { canSend } from "@/lib/navigator-state";
import { useNavigator } from "@/lib/navigator-store";
import {
  LABEL_NAMES,
  SEND_OUTCOME,
  TEMPLATE_NAMES,
  getRequest,
  templateFor,
} from "@/lib/requests";

function Missing() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">Request not found</h1>
      <p className="mt-2">This request is not in today's queue.</p>
      <Button asChild className="mt-6">
        <Link to="/">Back to queue</Link>
      </Button>
    </main>
  );
}

export const Route = createFileRoute("/requests/$id")({
  loader: ({ params }) => {
    const request = getRequest(params.id);
    if (!request) throw notFound();
    return { id: request.id, initials: request.initials };
  },
  head: ({ loaderData }) => {
    const title = loaderData
      ? `Request from ${loaderData.initials} | Navigator Assist`
      : "Request | Navigator Assist";
    const description = "Request detail in the Navigator Assist prototype. Invented data only.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { name: "robots", content: "noindex" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: RequestDetail,
  notFoundComponent: Missing,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">This request could not be shown</h1>
      <p className="mt-2">{error instanceof Error ? error.message : "Please go back to the queue and try again."}</p>
    </main>
  ),
});

function RequestDetail() {
  const { id } = Route.useLoaderData();
  const request = getRequest(id);
  const { decisionOf, setReply, send } = useNavigator();
  const [changing, setChanging] = useState(false);

  if (!request) return <Missing />;
  const d = decisionOf(request);
  const isRedFlag = request.suggestion.redFlagPhrase !== null;
  const sendTarget =
    d.label === "admin"
      ? "the reply below will be sent to the patient"
      : d.label === "clinical"
        ? "this request will be passed to the clinical triage list"
        : d.label === "redflag"
          ? "this request will be passed to the duty GP"
          : null;

  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 font-semibold text-primary underline underline-offset-4"
      >
        <ArrowLeft aria-hidden="true" className="size-5" /> Back to queue
      </Link>

      <h1 className="mt-4 text-3xl font-bold">Request from {request.initials}</h1>
      <p className="text-muted-foreground">Received today at {request.time}</p>

      <section aria-labelledby="request-text" className="mt-6">
        <h2 id="request-text" className="text-xl font-bold">
          What the patient wrote
        </h2>
        <p className="mt-2 rounded-md border border-border bg-secondary p-4 text-xl leading-relaxed whitespace-pre-line">
          {request.text}
        </p>
      </section>

      <section
        aria-labelledby="label-heading"
        className={
          isRedFlag
            ? "mt-6 rounded-md border-l-8 border-flag bg-flag-soft p-4"
            : "mt-6 rounded-md border border-border p-4"
        }
      >
        <h2 id="label-heading" className="text-xl font-bold">
          {d.status === "overridden" ? "Label chosen by navigator" : "Suggested label"}
        </h2>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <LabelBadge label={d.label} />
          {isRedFlag && d.label !== "redflag" && (
            <span className="rounded-md border border-flag px-2.5 py-1 text-base font-bold text-flag">
              Red-flag phrase matched
            </span>
          )}
        </div>
        <p className="mt-3">
          <span className="font-semibold">Reason for the suggestion: </span>
          {request.suggestion.reason}
        </p>
        {d.status === "overridden" && (
          <p className="mt-1">
            <span className="font-semibold">
              Changed from {LABEL_NAMES[request.suggestion.label]} because:{" "}
            </span>
            {d.changeReason}.
          </p>
        )}
        {isRedFlag && (
          <p className="mt-1 font-semibold text-flag">
            Red-flag requests cannot be labelled Admin.
          </p>
        )}
      </section>

      {d.label === "admin" && (
        <section className="mt-6">
          <h2 id="reply-heading" className="text-xl font-bold">
            <label htmlFor="reply">Drafted reply</label>
          </h2>
          <p className="text-muted-foreground">
            From the practice template "{TEMPLATE_NAMES[templateFor(request)]}". Edit it as needed.
          </p>
          <Textarea
            id="reply"
            value={d.reply}
            readOnly={d.sent}
            onChange={(e) => setReply(request, e.target.value)}
            rows={12}
            className="mt-2 border-2 border-input p-3 text-lg leading-relaxed md:text-lg"
          />
        </section>
      )}

      {d.sent && d.label !== "manual" ? (
        <p
          role="status"
          className="mt-6 flex items-start gap-2 rounded-md border-l-8 border-success bg-success-soft p-4 text-xl font-bold text-success-strong"
        >
          <CheckCircle2 aria-hidden="true" className="mt-1 size-6 shrink-0" />
          {SEND_OUTCOME[d.label]}
        </p>
      ) : (
        <p className="mt-6 rounded-md bg-secondary p-4">
          <strong>Nothing has been sent.</strong>{" "}
          {sendTarget
            ? `When you select Confirm and send, ${sendTarget}.`
            : "Choose Admin or Clinical with Change label before this request can be sent on."}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-3">
        {!d.sent && (
          <>
            <Button disabled={!canSend(d)} onClick={() => send(request)}>
              Confirm and send
            </Button>
            <Button variant="outline" onClick={() => setChanging(true)}>
              Change label
            </Button>
          </>
        )}
        <Button asChild variant={d.sent ? "default" : "ghost"} className={d.sent ? "" : "text-primary underline"}>
          <Link to="/">Back to queue</Link>
        </Button>
      </div>

      <ChangeLabelDialog request={changing ? request : null} onClose={() => setChanging(false)} />
    </main>
  );
}
