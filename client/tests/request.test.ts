import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  filterProducts,
  money,
  products,
  summarize,
} from "../src/entities/request/model";
import { useDesk } from "../src/features/demo/store";
const state = useDesk.getState;
beforeEach(() => state().reset());
test("source prices, totals and missing offer", () => {
  const items = products(state().count);
  assert.deepEqual(summarize(items), {
    count: 9,
    length: 10,
    total: 13178600,
    percent: 90,
  });
  for (const p of filterProducts(items, "matched"))
    assert.equal(p.lineTotalKopecks, p.quantity * p.unitPriceKopecks!);
  assert.deepEqual(
    filterProducts(items, "pending").map((p) => p.id),
    [10],
  );
  assert.equal(filterProducts(items, "all").length, 10);
  assert.equal(money(null), "—");
  assert.equal(summarize(products(1)).total, 1630400);
  assert.equal(
    summarize([
      {
        ...items[9],
        supplierName: "test",
        supplierSku: "sku",
        shippingEta: "test",
        unitPriceKopecks: 123,
        lineTotalKopecks: 123,
      },
    ]).total,
    0,
  );
});
test("payment only with an available invoice and independent of stage", () => {
  assert.ok(state().notices.some((n) => n.id === "invoice"));
  state().togglePaid();
  assert.equal(state().stage, 1);
  state().select(3);
  assert.ok(state().paid);
  state().select(0);
  state().togglePaid();
  assert.equal(state().paid, false);
  assert.equal(products(state().count)[0].supplierName, null);
});
test("demo timings, no duplicate events, partial order at finish", () => {
  state().start();
  for (let t = 0; t <= 25; t++) {
    state().tick(t);
    state().tick(t);
    const { stage, count, notices } = state();
    assert.equal(stage, t < 3 ? 0 : t < 15 ? 1 : t < 21 ? 2 : 3);
    assert.equal(
      notices.some((n) => n.id === "invoice"),
      t >= 14,
    );
    assert.equal(new Set(notices.map((n) => n.id)).size, notices.length);
    assert.ok(count <= 9);
  }
  assert.equal(state().running, false);
  assert.equal(state().count, 9);
  assert.equal(state().notices.length, 6);
});
test("stop, restart, manual override and reset", () => {
  state().start();
  state().tick(9);
  state().stop();
  state().tick(24);
  assert.equal(state().count, 4);
  state().read();
  state().start();
  assert.equal(state().count, 0);
  assert.equal(state().notices.length, 1);
  assert.equal(state().notices[0].read, false);
  state().select(2);
  state().tick(25);
  assert.equal(state().stage, 2);
  state().reset();
  assert.equal(state().elapsed, null);
  assert.equal(state().count, 9);
});
test("notifications stay read, new events lead the list and payment can be reversed", () => {
  state().read("invoice");
  state().select(2);
  assert.ok(state().notices.find((n) => n.id === "invoice")?.read);
  state().togglePaid();
  assert.equal(state().notices[0].id, "paid");
  state().read();
  assert.ok(state().notices.every((n) => n.read));
  state().togglePaid();
  assert.equal(
    state().notices.some((n) => n.id === "paid"),
    false,
  );
  assert.equal(state().stage, 2);
});
test("starting during playback does not reset the clock", () => {
  state().start();
  state().tick(8);
  state().start();
  assert.equal(state().elapsed, 8);
});

test("the playback subscription emits milestones once and disconnects on cleanup", async () => {
  const { connectScenario } = await import("../src/features/demo/engine");
  const ids: string[] = [];
  const disconnect = connectScenario((id) => ids.push(id));
  try {
    state().start();
    for (let sec = 1; sec <= 15; sec++) state().tick(sec);
    assert.equal(ids.length, 5);
    assert.equal(new Set(ids).size, 5);
    state().stop();
    state().start();
    assert.equal(ids.length, 6);
  } finally {
    disconnect();
  }
  assert.equal(state().running, false);
  state().tick(22);
  assert.equal(state().elapsed, 0);
});
