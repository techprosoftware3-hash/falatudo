"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LanguageSwitcher } from "@/components/language-switcher";
import { PendingPaymentsBadge } from "@/components/pending-payments-badge";

type Template = {
  id: string;
  name: string;
  content: string;
  shortcut_key: string | null;
  category: string | null;
  created_at: string;
};

export default function TemplatesPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [form, setForm] = useState({
    name: "",
    content: "",
    shortcut_key: "",
    category: "",
  });

  useEffect(() => {
    loadTemplates();
  }, []);

  async function loadTemplates() {
    const res = await fetch("/api/templates");
    const data = await res.json();
    setTemplates(data.templates || []);
    setLoading(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();

    const method = editingTemplate ? "PUT" : "POST";
    const url = "/api/templates";
    const body = editingTemplate ? { ...form, id: editingTemplate.id } : form;

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      setShowModal(false);
      setEditingTemplate(null);
      setForm({ name: "", content: "", shortcut_key: "", category: "" });
      loadTemplates();
    } else {
      alert("Error al guardar plantilla");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar esta plantilla?")) return;

    const res = await fetch(`/api/templates?id=${id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      loadTemplates();
    }
  }

  function openModal(template?: Template) {
    if (template) {
      setEditingTemplate(template);
      setForm({
        name: template.name,
        content: template.content,
        shortcut_key: template.shortcut_key || "",
        category: template.category || "",
      });
    } else {
      setEditingTemplate(null);
      setForm({ name: "", content: "", shortcut_key: "", category: "" });
    }
    setShowModal(true);
  }

  return (
    <main className="min-h-screen bg-[#f0f2f5] px-4 py-10">
      <div className="absolute right-4 top-4">
        <LanguageSwitcher />
      </div>
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#111b21]">Plantillas de Respuesta</h1>
            <p className="mt-1 text-sm text-gray-500">
              Guarda respuestas frecuentes para usar rápidamente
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
              onClick={() => openModal()}
              className="rounded-lg bg-[#25d366] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1ebe5b]"
            >
              Nueva plantilla
            </button>
          </div>
        </div>

        {loading ? (
          <p className="text-center text-gray-500">Cargando...</p>
        ) : templates.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <p className="text-gray-500">
              No tienes plantillas guardadas. Crea tu primera para responder más rápido.
            </p>
            <button
              onClick={() => openModal()}
              className="mt-4 rounded-lg bg-[#25d366] px-6 py-2 font-semibold text-white transition hover:bg-[#1ebe5b]"
            >
              Crear plantilla
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {templates.map((template) => (
              <div
                key={template.id}
                className="rounded-2xl bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold text-[#111b21]">
                        {template.name}
                      </h3>
                      {template.shortcut_key && (
                        <span className="rounded-full bg-[#25d366]/10 px-2 py-1 text-xs font-semibold text-[#25d366]">
                          {template.shortcut_key}
                        </span>
                      )}
                      {template.category && (
                        <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600">
                          {template.category}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-gray-600">{template.content}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openModal(template)}
                      className="text-sm text-[#25d366] hover:text-[#1ebe5b]"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(template.id)}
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
              <h2 className="text-xl font-bold text-[#111b21]">
                {editingTemplate ? "Editar plantilla" : "Nueva plantilla"}
              </h2>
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
                    placeholder="Ej: Saludo inicial"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Contenido *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                    placeholder="Hola, gracias por contactarnos..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Tecla rápida (opcional)
                    </label>
                    <input
                      type="text"
                      value={form.shortcut_key}
                      onChange={(e) => setForm({ ...form, shortcut_key: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                      placeholder="Ej: 1, 2, Ctrl+1"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Categoría (opcional)
                    </label>
                    <input
                      type="text"
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                      placeholder="Ej: Saludos, Precio, Pedidos"
                    />
                  </div>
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
