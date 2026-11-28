import type { DesignObjectModel } from '@/types/design';

export interface HistoryState {
  past: DesignObjectModel[][];
  present: DesignObjectModel[];
  future: DesignObjectModel[][];
}

const MAX_HISTORY_STEPS = 50;

export function createInitialHistory(initialObjects: DesignObjectModel[] = []): HistoryState {
  return {
    past: [],
    present: structuredClone(initialObjects),
    future: [],
  };
}

export function pushHistorySnapshot(
  state: HistoryState,
  nextObjects: DesignObjectModel[]
): HistoryState {
  const serializedPresent = JSON.stringify(state.present);
  const serializedNext = JSON.stringify(nextObjects);
  if (serializedPresent === serializedNext) {
    return state;
  }

  const nextPast = [...state.past, structuredClone(state.present)].slice(-MAX_HISTORY_STEPS);
  return {
    past: nextPast,
    present: structuredClone(nextObjects),
    future: [],
  };
}

export function undoHistory(state: HistoryState): HistoryState {
  if (state.past.length === 0) return state;
  const previous = state.past[state.past.length - 1];
  const nextPast = state.past.slice(0, -1);
  return {
    past: nextPast,
    present: structuredClone(previous),
    future: [structuredClone(state.present), ...state.future].slice(0, MAX_HISTORY_STEPS),
  };
}

export function redoHistory(state: HistoryState): HistoryState {
  if (state.future.length === 0) return state;
  const next = state.future[0];
  const nextFuture = state.future.slice(1);
  return {
    past: [...state.past, structuredClone(state.present)].slice(-MAX_HISTORY_STEPS),
    present: structuredClone(next),
    future: nextFuture,
  };
}
