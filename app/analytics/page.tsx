"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LanguageSwitcher } from "@/components/language-switcher";
import { PendingPaymentsBadge } from "@/components/pending-payments-badge";

type AnalyticsData = {
  totalConversations: number;
  totalMessages: number;
  clientMessages: number;
  entrepreneurMessages: number;
  productsCount: number;
  conversationsByChannel: Record<string, number>;
  avgResponseTime: number | null;
  period: string;
};

export default function AnalyticsPage() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [days, setDays] = useState(30);

  useEffect(() => {
    loadAnalytics();
  }, [days]);

  async function loadAnalytics() {
    setLoading(true);
    const res = await fetch(`/api/analytics?days=${days}`);
    const result = await res.json();
    setData(result);
    setLoading(false);
  }

  const channelColors: Record<string, string> = {
    whatsapp: "bg-[#25d366]",
    instagram: "bg-[#e1306c]",
    messenger: "bg-[#0084ff]",
    mercado_libre: "bg-[#fff159]",
    tiktok: "bg-black",
    telegram: "bg-[#0088cc]",
  };

  return (
    <main className="min-h-screen bg-[#f0f2f5] px-4 py-10">
      <div className="absolute right-4 top-4">
        <LanguageSwitcher />
      </div>
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#111b21]">Analytics</h1>
            <p className="mt-1 text-sm text-gray-500">
              Métricas de tu atención al cliente
            </p>
          </div>
          <div className="flex gap-2">
            <PendingPaymentsBadge />
            <button
              onClick={() => router.push("/dashboard")}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Volver al chat
            </button>
          </div>
        </div>

        {/* Period selector */}
        <div className="mb-6 flex gap-2">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                days === d
                  ? "bg-[#25d366] text-white"
                  : "bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              {d} días
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-center text-gray-500">Cargando...</p>
        ) : data ? (
          <div className="space-y-6">
            {/* Stats cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="text-sm text-gray-500">Conversaciones</p>
                <p className="mt-2 text-3xl font-bold text-[#111b21]">
                  {data.totalConversations}
                </p>
                <p className="mt-1 text-xs text-gray-400">{data.period}</p>
              </div>
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="text-sm text-gray-500">Mensajes totales</p>
                <p className="mt-2 text-3xl font-bold text-[#111b21]">
                  {data.totalMessages}
                </p>
                <p className="mt-1 text-xs text-gray-400">{data.period}</p>
              </div>
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="text-sm text-gray-500">Productos</p>
                <p className="mt-2 text-3xl font-bold text-[#111b21]">
                  {data.productsCount}
                </p>
                <p className="mt-1 text-xs text-gray-400">Total</p>
              </div>
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="text-sm text-gray-500">Respuestas IA</p>
                <p className="mt-2 text-3xl font-bold text-[#111b21]">
                  {data.entrepreneurMessages}
                </p>
                <p className="mt-1 text-xs text-gray-400">{data.period}</p>
              </div>
            </div>

            {/* Conversations by channel */}
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-[#111b21]">
                Conversaciones por canal
              </h2>
              <div className="mt-4 space-y-3">
                {Object.entries(data.conversationsByChannel).map(([channel, count]) => (
                  <div key={channel} className="flex items-center gap-4">
                    <div className={`h-3 w-3 rounded-full ${channelColors[channel] || "bg-gray-400"}`} />
                    <span className="flex-1 capitalize text-gray-700">{channel.replace("_", " ")}</span>
                    <span className="font-semibold text-[#111b21]">{count}</span>
                  </div>
                ))}
                {Object.keys(data.conversationsByChannel).length === 0 && (
                  <p className="text-gray-500">Sin datos</p>
                )}
              </div>
            </div>

            {/* Message breakdown */}
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-[#111b21]">
                Desglose de mensajes
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg bg-[#f0f2f5] p-4">
                  <p className="text-sm text-gray-500">De clientes</p>
                  <p className="mt-2 text-2xl font-bold text-[#111b21]">
                    {data.clientMessages}
                  </p>
                </div>
                <div className="rounded-lg bg-[#25d366]/10 p-4">
                  <p className="text-sm text-gray-500">Tus respuestas</p>
                  <p className="mt-2 text-2xl font-bold text-[#25d366]">
                    {data.entrepreneurMessages}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-center text-gray-500">No hay datos disponibles</p>
        )}
      </div>
    </main>
  );
}
