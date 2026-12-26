import { useCallback, useRef, useState } from "react";

type HistoryState<T> = {
  past: T[];
  present: T;
  future: T[];
};

const MAX_HISTORY = 60;

export function useHistory<T>(initial: T) {
  const [state, setState] = useState<HistoryState<T>>({
    past: [],
    present: initial,
    future: [],
  });
  const lastKeyRef = useRef<{ key: string; at: number } | null>(null);

  const commit = useCallback((updater: T | ((prev: T) => T), groupKey?: string) => {
    const now = Date.now();
    const prevKey = lastKeyRef.current;
    const shouldMerge =
      Boolean(groupKey) &&
      prevKey !== null &&
      prevKey.key === groupKey &&
      now - prevKey.at < 700;
    lastKeyRef.current = groupKey ? { key: groupKey, at: now } : null;

    setState((prev) => {
      const next = typeof updater === "function" ? (updater as (p: T) => T)(prev.present) : updater;
      if (next === prev.present) return prev;
      if (shouldMerge) {
        return { past: prev.past, present: next, future: [] };
      }
      const past = [...prev.past, prev.present];
      if (past.length > MAX_HISTORY) past.shift();
      return { past, present: next, future: [] };
    });
  }, []);

  const undo = useCallback(() => {
    lastKeyRef.current = null;
    setState((prev) => {
      if (prev.past.length === 0) return prev;
      const past = [...prev.past];
      const previous = past.pop()!;
      return {
        past,
        present: previous,
        future: [prev.present, ...prev.future.slice(0, MAX_HISTORY - 1)],
      };
    });
  }, []);

  const redo = useCallback(() => {
    lastKeyRef.current = null;
    setState((prev) => {
      if (prev.future.length === 0) return prev;
      const [next, ...rest] = prev.future;
      return {
        past: [...prev.past, prev.present],
        present: next,
        future: rest,
      };
    });
  }, []);

  const reset = useCallback((value: T) => {
    lastKeyRef.current = null;
    setState({ past: [], present: value, future: [] });
  }, []);

  return {
    value: state.present,
    commit,
    undo,
    redo,
    reset,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
  };
}
