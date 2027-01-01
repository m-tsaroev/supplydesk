import { Header } from "@/widgets/header";
import { Overview } from "@/widgets/request/overview";
export default function RequestPage() {
  return (
    <>
      <Header />
      <main className="shell">
        <Overview />
      </main>
    </>
  );
}
