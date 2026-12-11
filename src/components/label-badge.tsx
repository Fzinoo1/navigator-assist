import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { LABEL_NAMES, type Label } from "@/lib/requests";

const STYLES: Record<Label, string> = {
  admin: "bg-info-soft text-primary border-primary/40",
  clinical: "bg-success-soft text-success-strong border-success/40",
  redflag: "bg-flag text-flag-foreground border-flag",
  manual: "bg-caution-soft text-caution-foreground border-caution",
};

export function LabelBadge({ label, className }: { label: Label; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-base font-bold whitespace-nowrap",
        STYLES[label],
        className,
      )}
    >
      {label === "redflag" && <AlertTriangle aria-hidden="true" className="size-4 shrink-0" />}
      {LABEL_NAMES[label]}
    </span>
  );
}
