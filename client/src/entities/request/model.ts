import order from "./order.json";
export const { payer, invoice, number: requestNumber } = order;
export const available = order.items.filter(
  (item) => item.status === "matched",
).length;
export type Product = (typeof order.items)[number];
export type Filter = "all" | "matched" | "pending";

export function products(count: number): Product[] {
  let remaining = count;
  return order.items.map((item) =>
    item.status === "matched" && remaining-- > 0
      ? item
      : {
          ...item,
          status: "pending",
          supplierName: null,
          supplierSku: null,
          unitPriceKopecks: null,
          lineTotalKopecks: null,
          shippingEta: null,
        },
  );
}
export function filterProducts(items: Product[], filter: Filter) {
  return items.filter((item) => filter === "all" || item.status === filter);
}
export function summarize(items: Product[]) {
  const matched = filterProducts(items, "matched");
  const total = matched.reduce(
    (sum, item) => sum + (item.lineTotalKopecks ?? 0),
    0,
  );
  return {
    count: matched.length,
    length: items.length,
    percent: items.length
      ? Math.round((matched.length / items.length) * 100)
      : 0,
    total,
  };
}
const currency = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: order.currency,
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
export function money(kopecks: number | null) {
  return kopecks === null ? "—" : currency.format(kopecks / 100);
}

export const stages = [
  "Заявка получена",
  "Подбор товаров",
  "Предложение согласовано",
  "Оформление закупки",
] as const;
export type Stage = 0 | 1 | 2 | 3;
export const durations = ["до 3 часов", "1–2 рабочих дня", "до 1 рабочего дня"];
export const duration = 25;
const boundaries = [0, 3, 15, 21, duration];
export function scenario(seconds: number) {
  const stage: Stage =
    seconds < boundaries[1]
      ? 0
      : seconds < boundaries[2]
        ? 1
        : seconds < boundaries[3]
          ? 2
          : 3;
  const count = Math.floor(
    available *
      Math.min(
        1,
        Math.max(
          0,
          (seconds - boundaries[1]) / (boundaries[2] - boundaries[1] - 1),
        ),
      ),
  );
  return { stage, count };
}
export function transition(
  stage: Stage,
  elapsed: number | null,
  count: number,
) {
  if (stage === 3) return 0;
  if (elapsed === null) return stage === 1 ? count / order.items.length : 0;
  return Math.max(
    0,
    Math.min(
      1,
      (elapsed - boundaries[stage]) /
        (boundaries[stage + 1] - boundaries[stage]),
    ),
  );
}
export const events = {
  received: [
    "Заявка зарегистрирована",
    "Мы получили список товаров.",
    "request",
  ],
  matching: [
    "Начался подбор товаров",
    "Уточняем цены и сроки отгрузки.",
    "products",
  ],
  matched: [
    "Подобрано 9 из 10 позиций",
    "По одной позиции ещё ждём предложение.",
    "products",
  ],
  invoice: [
    "Сформирован счёт",
    "Счёт № " + invoice.number + " доступен для скачивания.",
    "invoice",
  ],
  agreed: [
    "Предложение согласовано",
    "Согласованы девять подобранных позиций.",
    "request",
  ],
  purchasing: [
    "Оформляем закупку",
    "Готовим заказ поставщику на девять позиций.",
    "request",
  ],
  paid: ["Оплата подтверждена", "Учебный счёт отмечен оплаченным.", "invoice"],
} as const;
export type EventId = keyof typeof events;
export function history(stage: Stage, count: number, paid: boolean) {
  const ids: EventId[] = ["received"];
  if (stage >= 1) ids.push("matching");
  if (count === available) ids.push("matched", "invoice");
  if (stage >= 2) ids.push("agreed");
  if (stage === 3) ids.push("purchasing");
  if (paid) ids.push("paid");
  return ids.reverse();
}
