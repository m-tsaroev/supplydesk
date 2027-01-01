import { ProductTable } from "@/widgets/request/products";
import { PayerDetails } from "@/widgets/request/payer";
import { Header } from "@/widgets/header";
import { Overview } from "@/widgets/request/overview";
export default function RequestPage() {
  return (
    <>
      <Header />
      <main className="shell">
        <Overview />
        <ProductTable />
        <PayerDetails />
      </main>
    </>
  );
}
