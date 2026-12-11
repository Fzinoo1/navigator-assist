import { REQUESTS, draftReply, type Label, type NavRequest } from "./requests";

export type Decision = {
  label: Label;
  status: "waiting" | "confirmed" | "overridden";
  sent: boolean;
  reply: string;
  changeReason: string | null;
};

export type NavState = Record<string, Decision>;

export function initialDecision(request: NavRequest): Decision {
  return {
    label: request.suggestion.label,
    status: "waiting",
    sent: false,
    reply: draftReply(request),
    changeReason: null,
  };
}

export function initialState(): NavState {
  return Object.fromEntries(REQUESTS.map((r) => [r.id, initialDecision(r)]));
}

/** Red-flag matches can never become Admin; only red-flag matches can be Red flag. */
export function canRelabel(request: NavRequest, label: Label) {
  const isRedFlag = request.suggestion.redFlagPhrase !== null;
  if (label === "redflag") return isRedFlag;
  if (label === "admin") return !isRedFlag;
  return true;
}

/** A request needs a real destination before it can be sent on. */
export function canSend(decision: Decision) {
  return !decision.sent && decision.label !== "manual";
}

export type Action =
  | { type: "confirm"; request: NavRequest }
  | { type: "change"; request: NavRequest; label: Label; reason: string }
  | { type: "undo"; request: NavRequest }
  | { type: "reply"; request: NavRequest; text: string }
  | { type: "send"; request: NavRequest };

export function reduce(state: NavState, action: Action): NavState {
  const { request } = action;
  const current = state[request.id] ?? initialDecision(request);
  const set = (next: Decision): NavState => ({ ...state, [request.id]: next });

  switch (action.type) {
    case "confirm":
      if (current.sent || current.label === "manual" || current.status !== "waiting") return state;
      return set({ ...current, status: "confirmed" });
    case "change": {
      if (current.sent || !canRelabel(request, action.label)) return state;
      const backToSuggestion = action.label === request.suggestion.label;
      return set({
        ...current,
        label: action.label,
        status: backToSuggestion ? "confirmed" : "overridden",
        changeReason: backToSuggestion ? null : action.reason,
      });
    }
    case "undo":
      if (current.sent) return state;
      return set({ ...initialDecision(request), reply: current.reply });
    case "reply":
      if (current.sent) return state;
      return set({ ...current, reply: action.text });
    case "send":
      if (!canSend(current)) return state;
      return set({
        ...current,
        sent: true,
        status: current.status === "waiting" ? "confirmed" : current.status,
      });
  }
}
