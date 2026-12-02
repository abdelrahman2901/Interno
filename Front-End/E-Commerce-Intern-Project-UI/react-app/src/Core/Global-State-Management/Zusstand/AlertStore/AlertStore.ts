import { create } from "zustand";

export type AlertTone = "error" | "success" | "info";

export type AppAlert = {
  id: string;
  message: string;
  tone: AlertTone;
};

type AlertState = {
  alerts: AppAlert[];
  push: (message: string, tone?: AlertTone) => void;
  dismiss: (id: string) => void;
  clear: () => void;
};

export const useAlertStore = create<AlertState>((set) => ({
  alerts: [],
  push: (message, tone = "error") => {
    const text = message?.trim();
    if (!text) return;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    set((state) => ({
      alerts: [...state.alerts.slice(-4), { id, message: text, tone }],
    }));
    window.setTimeout(() => {
      set((state) => ({
        alerts: state.alerts.filter((a) => a.id !== id),
      }));
    }, 5200);
  },
  dismiss: (id) =>
    set((state) => ({ alerts: state.alerts.filter((a) => a.id !== id) })),
  clear: () => set({ alerts: [] }),
}));
