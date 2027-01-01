import {
  NotificationCenter,
  DemoControls,
  DemoProvider,
} from "@/features/demo/control";
import { ProductTable } from "@/widgets/request/products";
import { PayerDetails } from "@/widgets/request/payer";
import { Header } from "@/widgets/header";
import { Overview } from "@/widgets/request/overview";
export default function RequestPage() {
  return (
    <>
      <Header>
        <NotificationCenter />
        <DemoControls />
      </Header>
      <main className="shell">
        <DemoProvider>
          <Overview />
          <ProductTable />
          <PayerDetails />
        </DemoProvider>
      </main>
    </>
  );
}
