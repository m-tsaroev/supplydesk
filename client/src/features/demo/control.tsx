"use client";
import { useEffect } from "react";
import {
  Bell,
  Settings,
  RotateCcw,
  Check,
  Play,
  Square,
  FileText,
  CheckCheck,
  PackageCheck,
  BadgeCheck,
  ClipboardList,
  ArrowUpRight,
  Timer,
} from "lucide-react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { MotionConfig, motion } from "framer-motion";
import toast, { Toaster } from "react-hot-toast";
import { useDesk } from "./store";
import { connectScenario } from "./engine";
import {
  duration,
  stages,
  events,
  available,
  type Stage,
  type EventId,
} from "@/entities/request/model";
import { Button } from "@/shared/ui/button";
import s from "./control.module.scss";

function MenuPanel({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <Menu.Portal>
      <Menu.Content
        aria-label={label}
        align="end"
        sideOffset={14}
        collisionPadding={12}
        className={s.menu}
        asChild
      >
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
        >
          {children}
        </motion.div>
      </Menu.Content>
    </Menu.Portal>
  );
}
export function DemoControls() {
  const {
    stage,
    select,
    start,
    stop,
    reset,
    count,
    paid,
    togglePaid,
    running,
    elapsed,
  } = useDesk();
  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <Button
          size="icon"
          variant="ghost"
          title="Демонстрационный режим"
          aria-label="Демонстрационный режим"
        >
          <Settings size={21} />
        </Button>
      </Menu.Trigger>
      <MenuPanel label="Демонстрационный режим">
        <Menu.Label className={s.heading}>Демонстрация</Menu.Label>
        <Menu.Label className={s.caption}>Этап обработки</Menu.Label>
        <Menu.RadioGroup
          value={String(stage)}
          onValueChange={(value) => {
            toast.dismiss();
            select(Number(value) as Stage);
          }}
        >
          {stages.map((label, i) => (
            <Menu.RadioItem key={label} className={s.item} value={String(i)}>
              <span>{i + 1}</span>
              {label}
              <Menu.ItemIndicator>
                <Check size={17} />
              </Menu.ItemIndicator>
            </Menu.RadioItem>
          ))}
        </Menu.RadioGroup>
        <Menu.Separator className={s.line} />
        <Menu.CheckboxItem
          className={s.item}
          checked={paid}
          disabled={count !== available}
          onSelect={(e) => e.preventDefault()}
          onCheckedChange={togglePaid}
        >
          Счёт оплачен
          <span className={s.switch} />
        </Menu.CheckboxItem>
        {count !== available && (
          <p className={s.help}>Доступно после формирования счёта</p>
        )}
        <Menu.Item
          className={s.item}
          onSelect={() => {
            toast.dismiss();
            reset();
          }}
        >
          <RotateCcw size={17} />
          Вернуть исходные данные
        </Menu.Item>
        <Menu.Separator className={s.line} />
        <Menu.Label className={s.caption}>
          Автоматический сценарий · {duration} с
        </Menu.Label>
        <Menu.Item asChild>
          <Button
            className="w-full"
            onClick={() => {
              toast.dismiss();
              if (running) stop();
              else start();
            }}
          >
            {running ? <Square size={16} /> : <Play size={16} />}
            {running
              ? "Остановить"
              : elapsed === null
                ? "Запустить демонстрацию"
                : "Запустить повторно"}
          </Button>
        </Menu.Item>
      </MenuPanel>
    </Menu.Root>
  );
}

const eventIcons: Record<EventId, typeof Bell> = {
  received: ClipboardList,
  matching: PackageCheck,
  matched: PackageCheck,
  invoice: FileText,
  agreed: Check,
  purchasing: ClipboardList,
  paid: BadgeCheck,
};
export function NotificationCenter() {
  const notices = useDesk((s) => s.notices);
  const read = useDesk((s) => s.read);
  const unread = notices.filter((n) => !n.read).length;
  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={s.bell}
          title="Уведомления"
          aria-label={"Уведомления, непрочитанных: " + unread}
        >
          <Bell size={21} />
          {unread > 0 && <span>{unread}</span>}
        </Button>
      </Menu.Trigger>
      <MenuPanel label="Уведомления">
        <Menu.Label className={s.heading}>Уведомления</Menu.Label>
        {notices.length === 0 && <p className={s.help}>Уведомлений пока нет</p>}
        {notices.length > 0 && (
          <Menu.Item
            disabled={!unread}
            className={s.read}
            onSelect={(e) => {
              e.preventDefault();
              read();
            }}
          >
            <CheckCheck size={16} />
            Прочитать все
          </Menu.Item>
        )}
        {notices.map((n) => {
          const [title, description, target] = events[n.id];
          const Icon = eventIcons[n.id];
          return (
            <Menu.Item
              key={n.id}
              className={s.notice}
              data-unread={!n.read}
              onSelect={() => {
                read(n.id);
                requestAnimationFrame(() =>
                  document
                    .getElementById(target)
                    ?.scrollIntoView({ block: "start" }),
                );
              }}
            >
              <Icon size={18} />
              <div>
                <strong>{title}</strong>
                <p>{description}</p>
                <small>
                  {n.time} · {n.read ? "Прочитано" : "Не прочитано"}
                </small>
              </div>
              <ArrowUpRight size={15} />
            </Menu.Item>
          );
        })}
      </MenuPanel>
    </Menu.Root>
  );
}

function Playback() {
  const { elapsed, running, stop, start, reset } = useDesk();
  if (elapsed === null) return null;
  return (
    <section className={s.bar}>
      <strong>
        <Timer size={18} />
        {running
          ? "Демонстрация"
          : elapsed === duration
            ? "Демонстрация завершена"
            : "Демонстрация остановлена"}
      </strong>
      <span>
        {elapsed} / {duration} с
      </span>
      <progress
        max={duration}
        value={elapsed}
        aria-label="Прогресс демонстрации"
      />
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          toast.dismiss();
          if (running) stop();
          else start();
        }}
      >
        {running ? <Square size={14} /> : <Play size={14} />}
        {running ? "Остановить" : "Запустить повторно"}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => {
          toast.dismiss();
          reset();
        }}
      >
        <RotateCcw size={15} />
        Исходные данные
      </Button>
    </section>
  );
}

export function DemoProvider({ children }: { children: React.ReactNode }) {
  useEffect(
    () =>
      connectScenario((id) => {
        const Icon = eventIcons[id];
        toast(events[id][0], {
          id,
          icon: <Icon size={20} color="var(--primary)" />,
          duration: 2800,
        });
      }),
    [],
  );
  return (
    <MotionConfig reducedMotion="user">
      <Playback />
      {children}
      <Toaster position="bottom-right" toastOptions={{ className: s.toast }} />
    </MotionConfig>
  );
}
