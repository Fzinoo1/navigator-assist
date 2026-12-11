import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label as FieldLabel } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { canRelabel } from "@/lib/navigator-state";
import { useNavigator } from "@/lib/navigator-store";
import { CHANGE_REASONS, LABEL_NAMES, type Label, type NavRequest } from "@/lib/requests";

const OPTIONS: Label[] = ["admin", "clinical", "redflag", "manual"];

export function ChangeLabelDialog({
  request,
  onClose,
}: {
  request: NavRequest | null;
  onClose: () => void;
}) {
  const { decisionOf, change } = useNavigator();
  const [label, setLabel] = useState<Label | "">("");
  const [reason, setReason] = useState("");

  useEffect(() => {
    setLabel("");
    setReason("");
  }, [request?.id]);

  if (!request) return null;
  const current = decisionOf(request).label;
  const isRedFlag = request.suggestion.redFlagPhrase !== null;
  // "Red flag" is only offered for requests that matched a red-flag phrase.
  const options = OPTIONS.filter((o) => o !== "redflag" || isRedFlag);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Change label</DialogTitle>
          <DialogDescription className="text-base text-muted-foreground">
            Request from {request.initials}, received {request.time}. Currently{" "}
            <strong className="text-foreground">{LABEL_NAMES[current]}</strong>.
          </DialogDescription>
        </DialogHeader>

        <fieldset className="mt-2">
          <legend className="mb-2 text-lg font-bold">New label</legend>
          <RadioGroup value={label} onValueChange={(v) => setLabel(v as Label)} className="gap-2">
            {options.map((o) => {
              const allowed = canRelabel(request, o) && o !== current;
              return (
                <div key={o} className="flex items-start gap-3 rounded-md border border-border p-3">
                  <RadioGroupItem
                    id={`label-${o}`}
                    value={o}
                    disabled={!allowed}
                    className="mt-1 size-5"
                  />
                  <div className="min-w-0">
                    <FieldLabel htmlFor={`label-${o}`} className="text-lg">
                      {LABEL_NAMES[o]}
                    </FieldLabel>
                    {o === "admin" && isRedFlag && (
                      <p className="text-base text-flag">
                        Not available: a red-flag request cannot be labelled Admin.
                      </p>
                    )}
                    {o === current && (
                      <p className="text-base text-muted-foreground">This is the current label.</p>
                    )}
                  </div>
                </div>
              );
            })}
          </RadioGroup>
        </fieldset>

        <fieldset className="mt-4">
          <legend className="mb-2 text-lg font-bold">Reason for the change</legend>
          <RadioGroup value={reason} onValueChange={setReason} className="gap-2">
            {CHANGE_REASONS.map((r, i) => (
              <div key={r} className="flex items-start gap-3 rounded-md border border-border p-3">
                <RadioGroupItem id={`reason-${i}`} value={r} className="mt-1 size-5" />
                <FieldLabel htmlFor={`reason-${i}`} className="text-lg leading-snug font-normal">
                  {r}
                </FieldLabel>
              </div>
            ))}
          </RadioGroup>
        </fieldset>

        <DialogFooter className="mt-4 gap-2">
          <Button variant="outline" className="h-12 px-5 text-lg" onClick={onClose}>
            Cancel
          </Button>
          <Button
            className="h-12 px-5 text-lg font-bold"
            disabled={label === "" || reason === ""}
            onClick={() => {
              if (label === "" || reason === "") return;
              change(request, label, reason);
              onClose();
            }}
          >
            Save new label
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
