import { Building2 } from "lucide-react";
import { payer } from "@/entities/request/model";
import s from "./payer.module.scss";
export function PayerDetails() {
  return (
    <section className={"panel " + s.details} id="payer">
      <h2>
        <Building2 size={21} />
        Реквизиты покупателя
      </h2>
      <dl>
        {Object.entries({
          Организация: payer.name,
          ИНН: payer.inn,
          КПП: payer.kpp,
          Адрес: payer.address,
          "Электронная почта": payer.email,
        }).map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p>{payer.note}</p>
    </section>
  );
}
