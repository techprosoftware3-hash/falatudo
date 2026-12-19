"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LanguageSwitcher } from "@/components/language-switcher";

type ChatbotSettings = {
  enabled: boolean;
  auto_reply_all: boolean;
  tone: string;
  language: string;
  max_response_length: number;
  greeting_message: string | null;
  out_of_hours_message: string | null;
  business_hours_start: string | null;
  business_hours_end: string | null;
};

export default function ChatbotPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<ChatbotSettings>({
    enabled: false,
    auto_reply_all: false,
    tone: "friendly",
    language: "pt",
    max_response_length: 150,
    greeting_message: null,
    out_of_hours_message: null,
    business_hours_start: null,
    business_hours_end: null,
  });

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    const res = await fetch("/api/chatbot-settings");
    const data = await res.json();
    setSettings(data.settings);
    setLoading(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const res = await fetch("/api/chatbot-settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });

    if (res.ok) {
      alert("Configuración guardada");
    } else {
      alert("Error al guardar configuración");
    }

    setSaving(false);
  }

  return (
    <main className="min-h-screen bg-[#f0f2f5] px-4 py-10">
      <div className="absolute right-4 top-4">
        <LanguageSwitcher />
      </div>
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#111b21]">Chatbot Autónomo</h1>
            <p className="mt-1 text-sm text-gray-500">
              Configura el asistente de IA para responder automáticamente
            </p>
          </div>
          <button
            onClick={() => router.push("/dashboard")}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Volver al chat
          </button>
        </div>

        {loading ? (
          <p className="text-center text-gray-500">Cargando...</p>
        ) : (
          <form onSubmit={handleSave} className="space-y-6">
            {/* Main Settings */}
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-[#111b21] mb-4">
                Configuración general
              </h2>
              <div className="space-y-4">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.enabled}
                    onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
                    className="h-5 w-5 rounded border-gray-300 text-[#25d366] focus:ring-[#25d366]"
                  />
                  <span className="text-gray-700 font-medium">Activar chatbot</span>
                </label>
                <p className="text-sm text-gray-500 ml-8">
                  Cuando está activo, el chatbot responderá automáticamente a los mensajes entrantes
                </p>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.auto_reply_all}
                    onChange={(e) => setSettings({ ...settings, auto_reply_all: e.target.checked })}
                    className="h-5 w-5 rounded border-gray-300 text-[#25d366] focus:ring-[#25d366]"
                  />
                  <span className="text-gray-700">Responder a todos los mensajes</span>
                </label>
                <p className="text-sm text-gray-500 ml-8">
                  Si está desactivado, solo responderá cuando esté activado el auto-reply en la conversación
                </p>
              </div>
            </div>

            {/* Tone and Language */}
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-[#111b21] mb-4">
                Tono y lenguaje
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Tono de respuesta
                  </label>
                  <select
                    value={settings.tone}
                    onChange={(e) => setSettings({ ...settings, tone: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                  >
                    <option value="friendly">Amigable</option>
                    <option value="professional">Profesional</option>
                    <option value="casual">Casual</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Idioma
                  </label>
                  <select
                    value={settings.language}
                    onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                  >
                    <option value="pt">Português (Brasil)</option>
                    <option value="es">Español</option>
                    <option value="en">English</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Longitud máxima de respuesta
                  </label>
                  <input
                    type="number"
                    min="50"
                    max="500"
                    value={settings.max_response_length}
                    onChange={(e) => setSettings({ ...settings, max_response_length: parseInt(e.target.value) })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                  />
                </div>
              </div>
            </div>

            {/* Custom Messages */}
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-[#111b21] mb-4">
                Mensajes personalizados
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Mensaje de bienvenida (opcional)
                  </label>
                  <textarea
                    rows={2}
                    value={settings.greeting_message || ""}
                    onChange={(e) => setSettings({ ...settings, greeting_message: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                    placeholder="¡Hola! Gracias por contactarnos. ¿En qué podemos ayudarte?"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Mensaje fuera de horario (opcional)
                  </label>
                  <textarea
                    rows={2}
                    value={settings.out_of_hours_message || ""}
                    onChange={(e) => setSettings({ ...settings, out_of_hours_message: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                    placeholder="Estamos fuera de horario. Te responderemos pronto."
                  />
                </div>
              </div>
            </div>

            {/* Business Hours */}
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-[#111b21] mb-4">
                Horario de atención
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Hora inicio (opcional)
                  </label>
                  <input
                    type="time"
                    value={settings.business_hours_start || ""}
                    onChange={(e) => setSettings({ ...settings, business_hours_start: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Hora fin (opcional)
                  </label>
                  <input
                    type="time"
                    value={settings.business_hours_end || ""}
                    onChange={(e) => setSettings({ ...settings, business_hours_end: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                  />
                </div>
              </div>
              <p className="mt-2 text-sm text-gray-500">
                Fuera de este horario, se usará el mensaje "fuera de horario" si está configurado
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#25d366] px-6 py-3 font-semibold text-white transition hover:bg-[#1ebe5b] disabled:opacity-60"
              >
                {saving ? "Guardando..." : "Guardar configuración"}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
