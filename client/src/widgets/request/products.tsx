"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { CircleCheck, Clock3, Truck, SearchX } from "lucide-react";
import {
  filterProducts,
  products,
  money,
  summarize,
  type Filter,
  type Product,
} from "@/entities/request/model";
import { useDesk } from "@/features/demo/store";
import s from "./products.module.scss";

const filters = {
  all: "Все",
  matched: "Подобранные",
  pending: "Ожидают подбора",
} as const;
const columns = [
  "№",
  "В вашей заявке",
  "Предложение поставщика",
  "Кол-во",
  "Цена за ед.",
  "Сумма",
  "Отгрузка",
  "Статус",
];
function ProductRow({ item }: { item: Product }) {
  const matched = item.status === "matched";
  const eta = item.shippingEta?.replace(/(\d)-(\d)/, "$1–$2").split(" после ");
  return (
    <tr>
      <td>{item.id}</td>
      <td>{item.clientName}</td>
      <td data-label={columns[2]}>
        {matched ? (
          <motion.div
            initial={{ opacity: 0.68, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {item.supplierName}
            <small>Арт. {item.supplierSku}</small>
          </motion.div>
        ) : (
          <span className={s.pending}>Ожидает подбора</span>
        )}
      </td>
      <td data-label="Количество">
        {item.quantity} {item.unit}
      </td>
      <td data-label={columns[4]}>{money(item.unitPriceKopecks)}</td>
      <td data-label={columns[5]}>
        <motion.strong
          key={item.lineTotalKopecks}
          initial={{ opacity: 0.6 }}
          animate={{ opacity: 1 }}
        >
          {money(item.lineTotalKopecks)}
        </motion.strong>
      </td>
      <td data-label={columns[6]}>
        {eta ? (
          <div className={s.eta}>
            <Truck size={16} />
            <div>
              {eta[0]}
              {eta[1] && <small>после {eta[1]}</small>}
            </div>
          </div>
        ) : (
          "—"
        )}
      </td>
      <td>
        <span className={s.status} data-matched={matched}>
          {matched ? <CircleCheck size={15} /> : <Clock3 size={15} />}
          {matched ? "Подобрано" : "Ожидает подбора"}
        </span>
      </td>
    </tr>
  );
}

export function ProductTable() {
  const count = useDesk((s) => s.count);
  const [filter, setFilter] = useState<Filter>("all");
  const items = products(count);
  const visible = filterProducts(items, filter);
  const { total } = summarize(items);
  return (
    <section id="products" className={"panel " + s.products}>
      <div className={s.toolbar}>
        <h2>Товарные позиции</h2>
        <div role="group" aria-label="Фильтр позиций" className={s.tabs}>
          {(Object.keys(filters) as Filter[]).map((id) => (
            <button
              type="button"
              aria-pressed={filter === id}
              key={id}
              onClick={() => setFilter(id)}
            >
              {filters[id]}
              <span>{filterProducts(items, id).length}</span>
            </button>
          ))}
        </div>
      </div>
      <table aria-label="Товары из заявки и предложения поставщика">
        <thead>
          <tr>
            {columns.map((label) => (
              <th key={label} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visible.map((item) => (
            <ProductRow key={item.id} item={item} />
          ))}
        </tbody>
      </table>
      {!visible.length && (
        <p className={s.empty}>
          <SearchX size={20} />
          Подобранных товаров пока нет
        </p>
      )}
      <div className={s.total}>
        Итого по подобранным позициям
        <strong>{count ? money(total) : "—"}</strong>
      </div>
    </section>
  );
}
