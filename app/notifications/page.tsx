"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LanguageSwitcher } from "@/components/language-switcher";

type Notification = {
  id: string;
  type: string;
  title: string;
  body: string;
  read: boolean;
  created_at: string;
};

type NotificationPreferences = {
  email_new_message: boolean;
  email_daily_summary: boolean;
  email_weekly_summary: boolean;
};

export default function NotificationsPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    email_new_message: true,
    email_daily_summary: false,
    email_weekly_summary: false,
  });
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    loadNotifications();
    loadPreferences();
  }, []);

  async function loadNotifications() {
    const res = await fetch("/api/notifications");
    const data = await res.json();
    setNotifications(data.notifications || []);
    setUnreadCount(data.unreadCount || 0);
    setLoading(false);
  }

  async function loadPreferences() {
    const res = await fetch("/api/notification-preferences");
    if (res.ok) {
      const data = await res.json();
      setPreferences(data.preferences || {
        email_new_message: true,
        email_daily_summary: false,
        email_weekly_summary: false,
      });
    }
  }

  async function markAsRead(id: string) {
    await fetch("/api/notifications/read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    loadNotifications();
  }

  async function markAllAsRead() {
    await fetch("/api/notifications/read", { method: "PUT" });
    loadNotifications();
  }

  async function savePreferences() {
    const res = await fetch("/api/notification-preferences", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(preferences),
    });

    if (res.ok) {
      setShowSettings(false);
      alert("Preferencias guardadas");
    } else {
      alert("Error al guardar preferencias");
    }
  }

  const typeIcons: Record<string, string> = {
    new_message: "💬",
    daily_summary: "📊",
    weekly_summary: "📈",
    campaign_sent: "📢",
  };

  return (
    <main className="min-h-screen bg-[#f0f2f5] px-4 py-10">
      <div className="absolute right-4 top-4">
        <LanguageSwitcher />
      </div>
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#111b21]">Notificaciones</h1>
            <p className="mt-1 text-sm text-gray-500">
              {unreadCount > 0 ? `${unreadCount} sin leer` : "Todo leído"}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => router.push("/dashboard")}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Volver al chat
            </button>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              ⚙️ Configuración
            </button>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="rounded-lg bg-[#25d366] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1ebe5b]"
              >
                Marcar todo como leído
              </button>
            )}
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="mb-6 rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-[#111b21] mb-4">
              Preferencias de notificaciones
            </h2>
            <div className="space-y-4">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={preferences.email_new_message}
                  onChange={(e) =>
                    setPreferences({ ...preferences, email_new_message: e.target.checked })
                  }
                  className="h-5 w-5 rounded border-gray-300 text-[#25d366] focus:ring-[#25d366]"
                />
                <span className="text-gray-700">Recibir email por cada nuevo mensaje</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={preferences.email_daily_summary}
                  onChange={(e) =>
                    setPreferences({ ...preferences, email_daily_summary: e.target.checked })
                  }
                  className="h-5 w-5 rounded border-gray-300 text-[#25d366] focus:ring-[#25d366]"
                />
                <span className="text-gray-700">Resumen diario por email</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={preferences.email_weekly_summary}
                  onChange={(e) =>
                    setPreferences({ ...preferences, email_weekly_summary: e.target.checked })
                  }
                  className="h-5 w-5 rounded border-gray-300 text-[#25d366] focus:ring-[#25d366]"
                />
                <span className="text-gray-700">Resumen semanal por email</span>
              </label>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setShowSettings(false)}
                className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={savePreferences}
                className="rounded-lg bg-[#25d366] px-4 py-2 font-semibold text-white transition hover:bg-[#1ebe5b]"
              >
                Guardar
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <p className="text-center text-gray-500">Cargando...</p>
        ) : notifications.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <p className="text-gray-500">No tienes notificaciones.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                onClick={() => !notification.read && markAsRead(notification.id)}
                className={`rounded-2xl bg-white p-4 shadow-sm cursor-pointer transition ${
                  !notification.read ? "border-l-4 border-[#25d366]" : ""
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{typeIcons[notification.type] || "🔔"}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-[#111b21]">{notification.title}</h3>
                      <span className="text-xs text-gray-500">
                        {new Date(notification.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-gray-600">{notification.body}</p>
                  </div>
                  {!notification.read && (
                    <span className="h-2 w-2 rounded-full bg-[#25d366]"></span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
