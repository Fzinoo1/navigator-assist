import { createContext, useContext, useMemo, useReducer, type ReactNode } from "react";
import { initialDecision, initialState, reduce, type Decision, type NavState } from "./navigator-state";
import type { Label, NavRequest } from "./requests";

type Store = {
  state: NavState;
  decisionOf: (request: NavRequest) => Decision;
  confirm: (request: NavRequest) => void;
  change: (request: NavRequest, label: Label, reason: string) => void;
  undo: (request: NavRequest) => void;
  setReply: (request: NavRequest, text: string) => void;
  send: (request: NavRequest) => void;
};

const NavigatorContext = createContext<Store | null>(null);

export function NavigatorProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reduce, undefined, initialState);
  const store = useMemo<Store>(
    () => ({
      state,
      decisionOf: (request) => state[request.id] ?? initialDecision(request),
      confirm: (request) => dispatch({ type: "confirm", request }),
      change: (request, label, reason) => dispatch({ type: "change", request, label, reason }),
      undo: (request) => dispatch({ type: "undo", request }),
      setReply: (request, text) => dispatch({ type: "reply", request, text }),
      send: (request) => dispatch({ type: "send", request }),
    }),
    [state],
  );
  return <NavigatorContext.Provider value={store}>{children}</NavigatorContext.Provider>;
}

export function useNavigator() {
  const store = useContext(NavigatorContext);
  if (!store) throw new Error("useNavigator must be used inside NavigatorProvider");
  return store;
}
