import { create } from "zustand";
import {
  available,
  duration,
  history,
  scenario,
  type EventId,
  type Stage,
} from "@/entities/request/model";
type Notice = { id: EventId; read: boolean; time: string };
type RequestState = { count: number; paid: boolean };
type DemoState = { stage: Stage; elapsed: number | null; running: boolean };
type Notifications = { notices: Notice[] };
type State = RequestState & DemoState & Notifications;
type Actions = {
  select: (stage: Stage) => void;
  reset: () => void;
  start: () => void;
  stop: () => void;
  tick: (elapsed: number) => void;
  togglePaid: () => void;
  read: (id?: EventId) => void;
};
const original: State = {
  stage: 1,
  count: available,
  paid: false,
  elapsed: null,
  running: false,
  notices: history(1, available, false).map((id, i) => ({
    id,
    read: i >= 2,
    time: ["12:40", "12:39", "10:30", "09:15"][i],
  })),
};
function update(
  state: State,
  patch: Partial<DemoState & RequestState>,
  restart = false,
) {
  const next = { ...state, ...patch };
  if (next.count !== available) next.paid = false;
  const previous = restart ? [] : state.notices;
  const time = new Date().toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const active = history(next.stage, next.count, next.paid);
  const added = active.filter((id) => !previous.some((n) => n.id === id));
  const kept = previous.filter((n) => active.includes(n.id)).map((n) => n.id);
  next.notices = [...added, ...kept].map(
    (id) => previous.find((n) => n.id === id) ?? { id, time, read: false },
  );
  return next;
}
export const useDesk = create<State & Actions>((set) => ({
  ...original,
  select: (stage) =>
    set((s) =>
      update(s, {
        stage,
        count: stage === 0 ? 0 : available,
        elapsed: null,
        running: false,
      }),
    ),
  reset: () => set(original),
  start: () =>
    set((s) =>
      s.running
        ? s
        : update(
            s,
            { ...scenario(0), running: true, elapsed: 0, paid: false },
            true,
          ),
    ),
  stop: () => set({ running: false }),
  tick: (elapsed) =>
    set((s) => {
      if (!s.running || elapsed <= (s.elapsed ?? 0)) return s;
      const time = Math.min(duration, elapsed);
      return update(s, {
        ...scenario(time),
        elapsed: time,
        running: time < duration,
      });
    }),
  togglePaid: () =>
    set((s) => (s.count === available ? update(s, { paid: !s.paid }) : s)),
  read: (id) =>
    set((s) => ({
      notices: s.notices.map((n) =>
        !id || id === n.id ? { ...n, read: true } : n,
      ),
    })),
}));
