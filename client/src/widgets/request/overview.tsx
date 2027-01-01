"use client";
import {
  Check,
  PackageSearch,
  Handshake,
  Truck,
  ClipboardCheck,
  Clock3,
  Info,
  PackageCheck,
  ChartPie,
  Wallet,
  Download,
  FileClock,
} from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { useDesk } from "@/features/demo/store";
import {
  available,
  products,
  summarize,
  stages,
  durations,
  transition,
  requestNumber,
  money,
  invoice,
  type Stage,
} from "@/entities/request/model";
import { Button } from "@/shared/ui/button";
import s from "./overview.module.scss";
const icons = [ClipboardCheck, PackageSearch, Handshake, Truck];
function Timeline({ stage, progress }: { stage: Stage; progress: number }) {
  const [detail, setDetail] = useState<number | null>(null);
  const explanations = [
    "Заявка зарегистрирована. Проверяем наименования и количество товаров.",
    "Сравниваем товары разных поставщиков, уточняем цены и сроки отгрузки.",
    "Согласование касается только подобранных позиций. Остальные товары ждут подбора.",
    "Передаём согласованные позиции поставщику и оформляем закупку. Сроки отгрузки указаны в таблице.",
  ];
  return (
    <section className={s.timeline} aria-label="Ход обработки">
      <div className={s.heading}>
        <h2>Ход обработки</h2>
        <span>
          <Clock3 size={15} />
          Сроки для примера
        </span>
      </div>
      <ol>
        {stages.map((label, i) => {
          const Icon = i < stage ? Check : icons[i];
          return (
            <li
              key={label}
              aria-current={stage === i ? "step" : undefined}
              data-state={i < stage ? "done" : stage === i ? "active" : "next"}
            >
              <button
                type="button"
                className={s.step}
                aria-expanded={detail === i}
                onClick={() => setDetail(detail === i ? null : i)}
              >
                <span className={s.point}>
                  <Icon size={22} strokeWidth={2} />
                </span>
                <strong>{label}</strong>
              </button>
              {i < 3 && (
                <div className={s.link}>
                  <span>{durations[i]}</span>
                  <div>
                    <motion.i
                      initial={false}
                      animate={{
                        "--ratio": i < stage ? 1 : i === stage ? progress : 0,
                      }}
                      transition={{ duration: 0.45 }}
                    />
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {detail !== null && (
        <div className={s.detail} role="status">
          <Info size={16} />
          <div>
            <b>
              {detail < stage
                ? "Этап пройден"
                : detail === stage
                  ? "Текущий этап"
                  : "Предстоящий этап"}
              .{" "}
            </b>
            {explanations[detail]}
          </div>
        </div>
      )}
    </section>
  );
}
type Summary = ReturnType<typeof summarize>;
function SummaryBar({ summary }: { summary: Summary }) {
  const { count, length, percent, total } = summary;
  return (
    <div className={s.summary} aria-live="polite">
      <div>
        <i>
          <PackageCheck />
        </i>
        <div>
          Подобрано позиций
          <strong>
            <motion.b
              key={count}
              initial={{ opacity: 0.55 }}
              animate={{ opacity: 1 }}
            >
              {count}
            </motion.b>{" "}
            из {length}
          </strong>
        </div>
      </div>
      <div>
        <i>
          <ChartPie />
        </i>
        <div>
          Прогресс подбора
          <strong>
            {percent}%
            <span>
              <motion.span initial={false} animate={{ width: percent + "%" }} />
            </span>
          </strong>
        </div>
      </div>
      <div>
        <i>
          <Wallet />
        </i>
        <div>
          Предварительная сумма
          <strong>
            <motion.b
              key={total}
              initial={{ opacity: 0.6 }}
              animate={{ opacity: 1 }}
            >
              {count ? money(total) : "—"}
            </motion.b>
          </strong>
        </div>
      </div>
    </div>
  );
}
function InvoiceCard({ summary }: { summary: Summary }) {
  const paid = useDesk((s) => s.paid);
  const ready = summary.count === available;
  return (
    <aside id="invoice" className={"panel " + s.invoice}>
      <div className={s.heading}>
        <h2>Счёт на оплату</h2>
        <span data-paid={paid}>
          {ready ? (paid ? "Оплачен" : "Не оплачен") : "Готовится"}
        </span>
      </div>
      <div className={s.paper}>
        {ready ? (
          <>
            <p>№ {invoice.number}</p>
            <strong>{money(summary.total)}</strong>
            <small>
              За {summary.count} позиций из {summary.length}
            </small>
          </>
        ) : (
          <>
            <FileClock size={26} />
            <p>Счёт появится после подбора девяти позиций.</p>
          </>
        )}
      </div>
      {ready ? (
        <Button asChild>
          <a href={invoice.url} download={invoice.filename}>
            <Download size={18} />
            Скачать счёт (PDF)
          </a>
        </Button>
      ) : (
        <Button disabled>
          <Download size={18} />
          Скачать счёт (PDF)
        </Button>
      )}
      <small>
        <Info size={15} />
        Учебный счёт, не для оплаты
      </small>
    </aside>
  );
}
function description(stage: Stage, summary: Summary) {
  if (stage === 0)
    return "Мы получили заявку и скоро начнём подбор товаров. От вас пока ничего не требуется.";
  if (stage === 2)
    return "Предложение по девяти позициям согласовано. По последней позиции продолжаем подбор.";
  if (stage === 3)
    return "Оформляем закупку девяти согласованных товаров. По десятой позиции подбор продолжается.";
  if (summary.count === available)
    return "Подбираем товар для последней позиции. Итоговая сумма может измениться.";
  return "Уточняем цены и сроки отгрузки у поставщиков. Сумма обновляется по мере подбора.";
}
export function Overview() {
  const { stage, count, elapsed } = useDesk();
  const summary = summarize(products(count));
  return (
    <section id="request">
      <div className={s.title}>
        <h1>Заявка № {requestNumber}</h1>
        <motion.span
          key={stage}
          initial={{ opacity: 0.7 }}
          animate={{ opacity: 1 }}
        >
          {stages[stage]}
        </motion.span>
      </div>
      <p className={s.description}>{description(stage, summary)}</p>
      <div className={s.grid}>
        <div className={"panel " + s.process}>
          <Timeline
            stage={stage}
            progress={transition(stage, elapsed, count)}
          />
          <SummaryBar summary={summary} />
        </div>
        <InvoiceCard summary={summary} />
      </div>
    </section>
  );
}
