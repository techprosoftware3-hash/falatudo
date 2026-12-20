"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function PendingPaymentsBadge() {
  const router = useRouter();
  const supabase = createClient();
  const [count, setCount] = useState(0);

  useEffect(() => {
    loadCount();
    const interval = setInterval(loadCount, 15000);
    return () => clearInterval(interval);
  }, []);

  async function loadCount() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: paymentProofs } = await supabase
      .from("payment_proofs")
      .select("id")
      .eq("user_id", user.id)
      .eq("status", "pending");

    setCount(paymentProofs?.length || 0);
  }

  if (count === 0) return null;

  return (
    <button
      onClick={() => router.push("/customers")}
      className="flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 hover:bg-amber-200 transition"
      title="Comprobantes pendientes de revisión"
    >
      <svg className="h-4 w-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span className="text-sm font-semibold text-amber-800">{count}</span>
    </button>
  );
}
