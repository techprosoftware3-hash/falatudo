"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LanguageSwitcher } from "@/components/language-switcher";

type WhatsAppConnection = {
  id: string;
  user_id: string;
  zapi_instance_id: string;
  zapi_token: string;
  zapi_client_token: string;
  phone_number: string | null;
  status: string;
  created_at: string;
  updated_at: string;
};

export default function WhatsAppPage() {
  const router = useRouter();
  const supabase = createClient();

  const [connection, setConnection] = useState<WhatsAppConnection | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [qrLoading, setQrLoading] = useState(false);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<any>(null);
  
  const [form, setForm] = useState({
    zapi_instance_id: "",
    zapi_token: "",
    zapi_client_token: "",
  });

  useEffect(() => {
    loadConnection();
  }, []);

  async function loadConnection() {
    const res = await fetch("/api/whatsapp-connection");
    const data = await res.json();
    setConnection(data.connection);
    
    if (data.connection) {
      setForm({
        zapi_instance_id: data.connection.zapi_instance_id,
        zapi_token: data.connection.zapi_token,
        zapi_client_token: data.connection.zapi_client_token,
      });
    }
    setLoading(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const res = await fetch("/api/whatsapp-connection", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      const data = await res.json();
      setConnection(data.connection);
      alert("Conexión guardada. Ahora genera el QR para conectar tu WhatsApp.");
    } else {
      alert("Error al guardar conexión");
    }

    setSaving(false);
  }

  async function handleGenerateQR() {
    setQrLoading(true);
    setQrCode(null);

    const res = await fetch("/api/whatsapp-connection/qr");
    const data = await res.json();

    if (data.qr) {
      setQrCode(data.qr);
    } else {
      alert("Error al generar QR. Verifica tus credenciales de Z-API.");
    }

    setQrLoading(false);
  }

  async function handleCheckStatus() {
    setStatusLoading(true);

    const res = await fetch("/api/whatsapp-connection/status");
    const data = await res.json();

    setConnectionStatus(data);

    if (data.connected) {
      await loadConnection(); // Recargar para actualizar el estado en la UI
    }

    setStatusLoading(false);
  }

  async function handleDisconnect() {
    if (!confirm("¿Estás seguro de desconectar tu WhatsApp?")) return;

    const res = await fetch("/api/whatsapp-connection/disconnect", {
      method: "POST",
    });

    if (res.ok) {
      await loadConnection();
      setQrCode(null);
      setConnectionStatus(null);
      alert("WhatsApp desconectado");
    } else {
      alert("Error al desconectar");
    }
  }

  async function handleDelete() {
    if (!confirm("¿Estás seguro de eliminar esta conexión?")) return;

    const res = await fetch("/api/whatsapp-connection", {
      method: "DELETE",
    });

    if (res.ok) {
      setConnection(null);
      setForm({ zapi_instance_id: "", zapi_token: "", zapi_client_token: "" });
      setQrCode(null);
      setConnectionStatus(null);
      alert("Conexión eliminada");
    } else {
      alert("Error al eliminar conexión");
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f0f2f5] px-4 py-10">
        <p className="text-center text-gray-500">Cargando...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f0f2f5] px-4 py-10">
      <div className="absolute right-4 top-4">
        <LanguageSwitcher />
      </div>
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#111b21]">Mi WhatsApp</h1>
            <p className="mt-1 text-sm text-gray-500">
              Conecta tu WhatsApp con Z-API para recibir mensajes automáticos
            </p>
          </div>
          <button
            onClick={() => router.push("/dashboard")}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Volver al chat
          </button>
        </div>

        <div className="space-y-6">
          {/* Formulario de conexión */}
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-[#111b21] mb-4">
              Configuración de Z-API
            </h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Instance ID *
                </label>
                <input
                  type="text"
                  required
                  value={form.zapi_instance_id}
                  onChange={(e) => setForm({ ...form, zapi_instance_id: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                  placeholder="Ej: 1234567890"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Token *
                </label>
                <input
                  type="text"
                  required
                  value={form.zapi_token}
                  onChange={(e) => setForm({ ...form, zapi_token: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                  placeholder="Ej: ABC123XYZ"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Client Token *
                </label>
                <input
                  type="text"
                  required
                  value={form.zapi_client_token}
                  onChange={(e) => setForm({ ...form, zapi_client_token: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                  placeholder="Ej: CLIENT123TOKEN"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#25d366] px-4 py-2 font-semibold text-white transition hover:bg-[#1ebe5b] disabled:opacity-60"
                >
                  {saving ? "Guardando..." : "Guardar y Generar QR"}
                </button>
                {connection && (
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="rounded-lg border border-red-300 bg-red-50 px-4 py-2 font-medium text-red-600 hover:bg-red-100"
                  >
                    Eliminar
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Estado de conexión */}
          {connection && (
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-[#111b21] mb-4">
                Estado de conexión
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Estado:</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    connection.status === 'connected' 
                      ? 'bg-green-100 text-green-800' 
                      : connection.status === 'connecting'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {connection.status === 'connected' ? 'Conectado' : connection.status === 'connecting' ? 'Conectando...' : 'Desconectado'}
                  </span>
                </div>
                {connection.phone_number && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Número:</span>
                    <span className="font-medium text-[#111b21]">{connection.phone_number}</span>
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={handleGenerateQR}
                    disabled={qrLoading}
                    className="rounded-lg bg-[#25d366] px-4 py-2 font-semibold text-white transition hover:bg-[#1ebe5b] disabled:opacity-60"
                  >
                    {qrLoading ? "Generando..." : "Generar QR"}
                  </button>
                  <button
                    onClick={handleCheckStatus}
                    disabled={statusLoading}
                    className="rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                  >
                    {statusLoading ? "Verificando..." : "Verificar estado"}
                  </button>
                  {connection.status === 'connected' && (
                    <button
                      onClick={handleDisconnect}
                      className="rounded-lg border border-red-300 bg-red-50 px-4 py-2 font-medium text-red-600 hover:bg-red-100"
                    >
                      Desconectar
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* QR Code */}
          {qrCode && (
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-[#111b21] mb-4">
                Escanea este QR con WhatsApp
              </h2>
              <div className="flex justify-center">
                <img
                  src={`data:image/png;base64,${qrCode}`}
                  alt="QR Code"
                  className="w-64 h-64"
                />
              </div>
              <p className="mt-4 text-center text-sm text-gray-500">
                1. Abre WhatsApp en tu teléfono
                <br />
                2. Ve a Configuración → Aparatos conectados → Conectar un aparato
                <br />
                3. Escanea este código QR
              </p>
            </div>
          )}

          {/* Información del webhook */}
          <div className="rounded-2xl bg-blue-50 border border-blue-200 p-6">
            <h2 className="text-lg font-semibold text-blue-800 mb-2">
              Configuración del Webhook en Z-API
            </h2>
            <p className="text-sm text-blue-700 mb-2">
              Configura este URL en el panel de Z-API en la sección "Ao receber" / "On message received":
            </p>
            <code className="block bg-white rounded-lg px-3 py-2 text-sm text-blue-900 break-all">
              {process.env.NEXT_PUBLIC_APP_URL || 'https://tu-dominio.com'}/api/webhook/zapi
            </code>
          </div>
        </div>
      </div>
    </main>
  );
}
