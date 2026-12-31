import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <p className={styles.brand}>SupplyDesk</p>
      <h1>Кабинет покупателя</h1>
      <p className={styles.description}>
        Здесь появятся ваши заявки, предложения поставщиков и счета.
      </p>
      <span className={styles.badge}>Прототип в разработке</span>
    </main>
  );
}
