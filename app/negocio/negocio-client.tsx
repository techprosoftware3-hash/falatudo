"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n/provider";
import { LanguageSwitcher } from "@/components/language-switcher";

type BusinessProfile = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  products: string | null;
  business_hours: string | null;
  contact_phone: string | null;
  address: string | null;
};

export default function NegocioClient() {
  const supabase = createClient();
  const { t } = useI18n();

  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    products: "",
    business_hours: "",
    contact_phone: "",
    address: "",
  });

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("business_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (data) {
      setProfile(data);
      setForm({
        name: data.name,
        description: data.description ?? "",
        products: data.products ?? "",
        business_hours: data.business_hours ?? "",
        contact_phone: data.contact_phone ?? "",
        address: data.address ?? "",
      });
    }
    setLoading(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from("business_profiles")
      .upsert({
        user_id: user.id,
        name: form.name,
        description: form.description || null,
        products: form.products || null,
        business_hours: form.business_hours || null,
        contact_phone: form.contact_phone || null,
        address: form.address || null,
      });

    setSaving(false);

    if (error) {
      alert("Error al guardar: " + error.message);
      return;
    }

    await loadProfile();
    alert("Datos guardados");
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f0f2f5] p-6">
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
            <h1 className="text-2xl font-bold text-[#111b21]">
              Perfil del negocio
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Configura los datos para que la IA responda con contexto.
            </p>
          </div>
          <button
            onClick={() => (window.location.href = "/dashboard")}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Volver al chat
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-6 rounded-2xl bg-white p-8 shadow-sm">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Nombre del negocio *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
              placeholder="Mi Tienda"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Descripción
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
              placeholder="Vendemos ropa, calzado y accesorios..."
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Productos / Servicios
            </label>
            <textarea
              value={form.products}
              onChange={(e) => setForm({ ...form, products: e.target.value })}
              rows={3}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
              placeholder="Zapatos masculinos tallas 38-44, camisetas, jeans..."
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Horarios de atención
            </label>
            <input
              type="text"
              value={form.business_hours}
              onChange={(e) => setForm({ ...form, business_hours: e.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
              placeholder="Lun a Vie 9-18h, Sáb 9-13h"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Teléfono de contacto
            </label>
            <input
              type="text"
              value={form.contact_phone}
              onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
              placeholder="+55 54 99999-9999"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Dirección
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
              placeholder="Rua Example, 123 - Centro"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-[#25d366] py-2.5 font-semibold text-white transition hover:bg-[#1ebe5b] disabled:opacity-60"
          >
            {saving ? "Guardando..." : "Guardar"}
          </button>
        </form>
      </div>
    </main>
  );
}
