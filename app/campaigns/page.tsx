"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LanguageSwitcher } from "@/components/language-switcher";
import { PendingPaymentsBadge } from "@/components/pending-payments-badge";

type Campaign = {
  id: string;
  name: string;
  message: string;
  channel: string;
  status: string;
  scheduled_for: string | null;
  sent_at: string | null;
  total_recipients: number;
  successful_sends: number;
  failed_sends: number;
  created_at: string;
};

export default function CampaignsPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [sending, setSending] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    message: "",
    channel: "whatsapp",
    scheduled_for: "",
  });

  useEffect(() => {
    loadCampaigns();
  }, []);

  async function loadCampaigns() {
    const res = await fetch("/api/campaigns");
    const data = await res.json();
    setCampaigns(data.campaigns || []);
    setLoading(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();

    const res = await fetch("/api/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      setShowModal(false);
      setForm({ name: "", message: "", channel: "whatsapp", scheduled_for: "" });
      loadCampaigns();
    } else {
      alert("Error al guardar campaña");
    }
  }

  async function handleSend(campaignId: string) {
    if (!confirm("¿Enviar esta campaña a todas las conversaciones del canal?")) return;

    setSending(campaignId);

    const res = await fetch("/api/campaigns/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ campaign_id: campaignId }),
    });

    if (res.ok) {
      const data = await res.json();
      alert(`Campaña enviada: ${data.successful_sends} exitosos, ${data.failed_sends} fallidos`);
      loadCampaigns();
    } else {
      alert("Error al enviar campaña");
    }

    setSending(null);
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar esta campaña?")) return;

    const res = await fetch(`/api/campaigns?id=${id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      loadCampaigns();
    }
  }

  const channelColors: Record<string, string> = {
    whatsapp: "bg-[#25d366]",
    instagram: "bg-[#e1306c]",
    messenger: "bg-[#0084ff]",
    mercado_libre: "bg-[#fff159]",
    tiktok: "bg-black",
    telegram: "bg-[#0088cc]",
  };

  const statusColors: Record<string, string> = {
    draft: "bg-gray-100 text-gray-600",
    scheduled: "bg-blue-100 text-blue-600",
    sent: "bg-green-100 text-green-600",
    failed: "bg-red-100 text-red-600",
  };

  return (
    <main className="min-h-screen bg-[#f0f2f5] px-4 py-10">
      <div className="absolute right-4 top-4">
        <LanguageSwitcher />
      </div>
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#111b21]">Campañas de Marketing</h1>
            <p className="mt-1 text-sm text-gray-500">
              Envía mensajes masivos a tus clientes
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
            <button
              onClick={() => setShowModal(true)}
              className="rounded-lg bg-[#25d366] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1ebe5b]"
            >
              Nueva campaña
            </button>
          </div>
        </div>

        {loading ? (
          <p className="text-center text-gray-500">Cargando...</p>
        ) : campaigns.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <p className="text-gray-500">
              No tienes campañas. Crea tu primera para enviar mensajes masivos.
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="mt-4 rounded-lg bg-[#25d366] px-6 py-2 font-semibold text-white transition hover:bg-[#1ebe5b]"
            >
              Crear campaña
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {campaigns.map((campaign) => (
              <div
                key={campaign.id}
                className="rounded-2xl bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold text-[#111b21]">
                        {campaign.name}
                      </h3>
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${channelColors[campaign.channel]}`}
                      >
                        {campaign.channel}
                      </span>
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${statusColors[campaign.status]}`}
                      >
                        {campaign.status}
                      </span>
                    </div>
                    <p className="mt-2 text-gray-600">{campaign.message}</p>
                    <div className="mt-3 flex gap-4 text-sm text-gray-500">
                      {campaign.status === "sent" && (
                        <>
                          <span>Enviado: {new Date(campaign.sent_at!).toLocaleDateString()}</span>
                          <span>Destinatarios: {campaign.total_recipients}</span>
                          <span className="text-green-600">
                            Exitosos: {campaign.successful_sends}
                          </span>
                          {campaign.failed_sends > 0 && (
                            <span className="text-red-600">
                              Fallidos: {campaign.failed_sends}
                            </span>
                          )}
                        </>
                      )}
                      {campaign.status === "scheduled" && (
                        <span>Programado: {new Date(campaign.scheduled_for!).toLocaleString()}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {campaign.status === "draft" && (
                      <button
                        onClick={() => handleSend(campaign.id)}
                        disabled={sending === campaign.id}
                        className="rounded-lg bg-[#25d366] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1ebe5b] disabled:opacity-60"
                      >
                        {sending === campaign.id ? "Enviando..." : "Enviar"}
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(campaign.id)}
                      className="text-sm text-red-500 hover:text-red-700"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6">
              <h2 className="text-xl font-bold text-[#111b21]">Nueva Campaña</h2>
              <form onSubmit={handleSave} className="mt-4 space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                    placeholder="Ej: Promoción de verano"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Canal *
                  </label>
                  <select
                    value={form.channel}
                    onChange={(e) => setForm({ ...form, channel: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                  >
                    <option value="whatsapp">WhatsApp</option>
                    <option value="instagram">Instagram</option>
                    <option value="messenger">Messenger</option>
                    <option value="mercado_libre">Mercado Libre</option>
                    <option value="tiktok">TikTok</option>
                    <option value="telegram">Telegram</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Mensaje *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                    placeholder="Hola, tenemos una promoción especial para ti..."
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Programar para (opcional)
                  </label>
                  <input
                    type="datetime-local"
                    value={form.scheduled_for}
                    onChange={(e) => setForm({ ...form, scheduled_for: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#25d366] px-4 py-2 font-semibold text-white transition hover:bg-[#1ebe5b]"
                  >
                    Guardar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
