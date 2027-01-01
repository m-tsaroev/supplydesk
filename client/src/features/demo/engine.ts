import { useDesk } from "./store";
import type { EventId } from "@/entities/request/model";

export function connectScenario(announce: (id: EventId) => void) {
  let timer: ReturnType<typeof setInterval> | undefined;
  const cancel = () => {
    clearInterval(timer);
    timer = undefined;
  };
  const unsubscribe = useDesk.subscribe((next, previous) => {
    if (!next.running) cancel();
    if (next.running && next.elapsed === 0 && !previous.running) {
      cancel();
      const started = performance.now();
      timer = setInterval(
        () =>
          useDesk
            .getState()
            .tick(Math.floor((performance.now() - started) / 1000)),
        250,
      );
      announce("received");
    } else if (
      previous.running &&
      next.elapsed !== null &&
      next.elapsed !== previous.elapsed
    ) {
      for (const { id } of [...next.notices].reverse()) {
        if (!previous.notices.some((n) => n.id === id)) announce(id);
      }
    }
  });
  return () => {
    unsubscribe();
    cancel();
    useDesk.getState().stop();
  };
}
