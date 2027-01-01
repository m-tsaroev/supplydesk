import { payer } from "@/entities/request/model";
import s from "./header.module.scss";
export function Header({ children }: { children?: React.ReactNode }) {
  return (
    <header className={s.header}>
      <div className={"shell " + s.row}>
        <div className={s.brand}>
          <svg width="35" height="36" viewBox="0 0 36 36" aria-hidden="true">
            <path
              fill="currentColor"
              d="M18 1 36 10 18 19 0 10zM0 14l18 9 18-9v7l-18 9L0 21z"
            />
            <path fill="currentColor" d="m0 25 18 9 18-9-18 11z" />
          </svg>
          SupplyDesk
        </div>
        <span className={s.label}>Кабинет покупателя</span>
        <div className={s.actions}>{children}</div>
        <div className={s.company}>
          <span aria-hidden>УП</span>
          <strong>{payer.name}</strong>
        </div>
      </div>
    </header>
  );
}
