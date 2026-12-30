import { useSyncExternalStore } from 'react';

export interface Toast {
  text: string;
  undo?: () => void;
}

let toast: Toast | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function set(next: Toast | null) {
  toast = next;
  listeners.forEach((notify) => notify());
}

export function showToast(text: string, undo?: () => void) {
  clearTimeout(timer);
  set({ text, undo });
  timer = setTimeout(() => set(null), undo ? 7000 : 3500);
}

export const hideToast = () => {
  clearTimeout(timer);
  set(null);
};

export const useToast = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => toast,
    () => null,
  );
