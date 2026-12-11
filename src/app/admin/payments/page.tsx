import { createClient } from "@/lib/supabase/server";
import type { Payment } from "@/types/database";
import { PaymentsClient } from "@/app/admin/payments/PaymentsClient";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("payments")
    .select("*")
    .order("payment_id", { ascending: false });

  return <PaymentsClient rows={(data ?? []) as Payment[]} />;
}
