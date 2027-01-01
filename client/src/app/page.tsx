import { redirect } from "next/navigation";
import { requestNumber } from "@/entities/request/model";
export default function Home() {
  redirect("/requests/" + requestNumber);
}
