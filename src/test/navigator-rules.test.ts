import { describe, expect, it } from "vitest";
import { canRelabel, initialState, reduce } from "@/lib/navigator-state";
import { QUEUE, REQUESTS, classify } from "@/lib/requests";

const byInitials = (initials: string) => {
  const r = REQUESTS.find((x) => x.initials === initials);
  if (!r) throw new Error(`no request ${initials}`);
  return r;
};

describe("suggested labels", () => {
  it.each(["I have chest pain", "I can\u2019t breathe", "I feel suicidal"])(
    "flags %s as a red flag",
    (text) => {
      expect(classify(text).label).toBe("redflag");
    },
  );

  it("has 15 requests with red-flag matches pinned to the top of the queue", () => {
    expect(QUEUE).toHaveLength(15);
    const flags = QUEUE.map((r) => r.suggestion.redFlagPhrase !== null);
    expect(flags.slice(0, 3)).toEqual([true, true, true]);
    expect(flags.slice(3).every((f) => !f)).toBe(true);
  });
});

describe("relabelling", () => {
  it("never lets a red-flag request become Admin", () => {
    const flagged = byInitials("J.M.");
    expect(canRelabel(flagged, "admin")).toBe(false);
    const after = reduce(initialState(), {
      type: "change",
      request: flagged,
      label: "admin",
      reason: "Admin task only, no symptoms",
    });
    expect(after[flagged.id]?.label).toBe("redflag");
  });

  it("lets other requests be relabelled and records it as overridden", () => {
    const admin = byInitials("P.A.");
    const after = reduce(initialState(), {
      type: "change",
      request: admin,
      label: "clinical",
      reason: "Patient describes symptoms",
    });
    expect(after[admin.id]).toMatchObject({ label: "clinical", status: "overridden" });
  });
});

describe("sending", () => {
  it("sends nothing until the send action, and confirm alone does not send", () => {
    const admin = byInitials("P.A.");
    let state = initialState();
    expect(Object.values(state).some((d) => d.sent)).toBe(false);
    state = reduce(state, { type: "confirm", request: admin });
    expect(state[admin.id]?.sent).toBe(false);
    state = reduce(state, { type: "send", request: admin });
    expect(state[admin.id]?.sent).toBe(true);
  });

  it("does not send a request still marked Needs manual sort", () => {
    const manual = byInitials("T.G.");
    const state = reduce(initialState(), { type: "send", request: manual });
    expect(state[manual.id]?.sent).toBe(false);
  });
});
