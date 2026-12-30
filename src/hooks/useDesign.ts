import { useCallback, useReducer } from "react";
import { DEFAULT_DESIGN } from "@/constants/design";
import { LOOKS } from "@/constants/looks";
import { Design } from "@/types/design";

const HISTORY_LIMIT = 60;
/** Changes to the same setting within this time count as one undo step. */
const MERGE_WINDOW_MS = 600;

interface History {
  past: Design[];
  present: Design;
  future: Design[];
  lastKey: string;
  lastTime: number;
}

type Action =
  | { type: "patch"; patch: Partial<Design>; time: number }
  | { type: "undo" }
  | { type: "redo" };

function reducer(state: History, action: Action): History {
  const { past, present, future } = state;
  switch (action.type) {
    case "patch": {
      const key = Object.keys(action.patch).join();
      const merges =
        key === state.lastKey && action.time - state.lastTime < MERGE_WINDOW_MS;
      return {
        past: merges ? past : [...past, present].slice(-HISTORY_LIMIT),
        present: { ...present, ...action.patch },
        future: [],
        lastKey: key,
        lastTime: action.time,
      };
    }
    case "undo":
      if (!past.length) return state;
      return {
        past: past.slice(0, -1),
        present: past[past.length - 1],
        future: [present, ...future],
        lastKey: "",
        lastTime: 0,
      };
    case "redo":
      if (!future.length) return state;
      return {
        past: [...past, present],
        present: future[0],
        future: future.slice(1),
        lastKey: "",
        lastTime: 0,
      };
  }
}

const INITIAL: History = {
  past: [],
  present: { ...DEFAULT_DESIGN, ...LOOKS[0].design },
  future: [],
  lastKey: "",
  lastTime: 0,
};

export function useDesign() {
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const update = useCallback(
    (patch: Partial<Design>) =>
      dispatch({ type: "patch", patch, time: Date.now() }),
    []
  );
  const undo = useCallback(() => dispatch({ type: "undo" }), []);
  const redo = useCallback(() => dispatch({ type: "redo" }), []);
  return {
    design: state.present,
    update,
    undo,
    redo,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
  };
}
