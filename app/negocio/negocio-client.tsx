"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { LanguageSwitcher } from "@/components/language-switcher";
import { PendingPaymentsBadge } from "@/components/pending-payments-badge";
import * as XLSX from "xlsx";

type Product = {
  id: string;
  name: string;
  color: string | null;
  size: string | null;
  model: string | null;
  price: number | null;
  description: string | null;
  expiration_date: string | null;
  image_url: string | null;
  created_at: string;
};

export default function NegocioClient() {
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
    products: "",
    business_hours: "",
    contact_phone: "",
    address: "",
  });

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

  async function loadProducts() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("products")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (data) {
      setProducts(data);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/products/upload", {
        method: "POST",
        body: formData,
      });

      const result = await res.json();

      if (!res.ok) {
        alert("Error: " + (result.error || "Error al subir archivo"));
        setUploading(false);
        return;
      }

      alert(result.message);
      await loadProducts();

      // Mark onboarding step as complete
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("onboarding_progress").upsert({
          user_id: user.id,
          step: "products",
          completed: true,
        });
      }
    } catch {
      alert("Error al procesar el archivo");
    }

    setUploading(false);
    // Reset input
    e.target.value = "";
  }

  async function handleDeleteProduct(id: string) {
    if (!confirm("¿Eliminar este producto?")) return;

    const res = await fetch(`/api/products?id=${id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      await loadProducts();
    } else {
      alert("Error al eliminar producto");
    }
  }

  function downloadTemplate() {
    // Crear datos de ejemplo
    const templateData = [
      {
        nombre: "Producto ejemplo 1",
        color: "Rojo",
        tamaño: "M",
        modelo: "Modelo A",
        precio: 100,
        descripcion: "Descripción del producto",
        "fecha de vencimiento": "2025-12-31",
        foto: "https://ejemplo.com/foto1.jpg",
      },
      {
        nombre: "Producto ejemplo 2",
        color: "Azul",
        tamaño: "L",
        modelo: "Modelo B",
        precio: 150,
        descripcion: "Otra descripción",
        "fecha de vencimiento": "2026-06-30",
        foto: "https://ejemplo.com/foto2.jpg",
      },
    ];

    // Convertir a hoja de cálculo
    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Productos");

    // Descargar
    XLSX.writeFile(workbook, "modelo_productos.xlsx");
  }

  useEffect(() => {
    loadProfile();
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase]);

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
      }, { onConflict: "user_id" });

    setSaving(false);

    if (error) {
      alert("Error al guardar: " + error.message);
      return;
    }

    // Mark onboarding step as complete
    await supabase.from("onboarding_progress").upsert({
      user_id: user.id,
      step: "profile",
      completed: true,
    });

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
          <div className="flex gap-2">
            <PendingPaymentsBadge />
            <button
              onClick={() => (window.location.href = "/dashboard")}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Volver al chat
            </button>
          </div>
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

        {/* Sección de productos */}
        <div className="mt-8 rounded-2xl bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-[#111b21]">
              Catálogo de productos
            </h2>
            <div className="flex gap-2">
              <button
                onClick={downloadTemplate}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 transition hover:bg-gray-50"
              >
                Descargar modelo
              </button>
              <label className="cursor-pointer rounded-lg bg-[#25d366] px-4 py-2 font-semibold text-white transition hover:bg-[#1ebe5b] disabled:opacity-60">
                {uploading ? "Subiendo..." : "Subir Excel"}
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <p className="mb-4 text-sm text-gray-500">
            El Excel debe tener las columnas: nombre, color, tamaño, modelo, precio, descripcion, fecha de vencimiento, foto (opcional)
          </p>

          {products.length === 0 ? (
            <p className="py-8 text-center text-gray-500">
              No hay productos cargados. Sube un archivo Excel para comenzar.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-left">
                    <th className="pb-3 font-medium text-gray-700">Nombre</th>
                    <th className="pb-3 font-medium text-gray-700">Color</th>
                    <th className="pb-3 font-medium text-gray-700">Tamaño</th>
                    <th className="pb-3 font-medium text-gray-700">Modelo</th>
                    <th className="pb-3 font-medium text-gray-700">Precio</th>
                    <th className="pb-3 font-medium text-gray-700">Vencimiento</th>
                    <th className="pb-3 font-medium text-gray-700">Foto</th>
                    <th className="pb-3 font-medium text-gray-700"></th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id} className="border-b border-gray-100">
                      <td className="py-3">{product.name}</td>
                      <td className="py-3">{product.color || "-"}</td>
                      <td className="py-3">{product.size || "-"}</td>
                      <td className="py-3">{product.model || "-"}</td>
                      <td className="py-3">{product.price ? `$${product.price}` : "-"}</td>
                      <td className="py-3">
                        {product.expiration_date
                          ? new Date(product.expiration_date).toLocaleDateString()
                          : "-"}
                      </td>
                      <td className="py-3">
                        {product.image_url ? (
                          <a
                            href={product.image_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-500 hover:text-blue-700 underline"
                          >
                            Ver foto
                          </a>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => handleDeleteProduct(product.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
