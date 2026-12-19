"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LanguageSwitcher } from "@/components/language-switcher";

type Customer = {
  id: string;
  customer_identifier: string;
  customer_name: string | null;
  email: string | null;
  phone: string | null;
  total_purchases: number;
  total_spent: number;
  notes: string | null;
  tags: string[];
  created_at: string;
};

export default function CustomersPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [form, setForm] = useState({
    customer_identifier: "",
    customer_name: "",
    email: "",
    phone: "",
    notes: "",
    tags: "",
  });

  useEffect(() => {
    loadCustomers();
  }, [search]);

  async function loadCustomers() {
    const params = new URLSearchParams();
    if (search) params.append("search", search);

    const res = await fetch(`/api/customers?${params.toString()}`);
    const data = await res.json();
    setCustomers(data.customers || []);
    setLoading(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();

    const method = editingCustomer ? "PUT" : "POST";
    const url = "/api/customers";
    const body = editingCustomer ? { ...form, id: editingCustomer.id } : form;

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...body,
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      }),
    });

    if (res.ok) {
      setShowModal(false);
      setEditingCustomer(null);
      setForm({
        customer_identifier: "",
        customer_name: "",
        email: "",
        phone: "",
        notes: "",
        tags: "",
      });
      loadCustomers();
    } else {
      alert("Error al guardar cliente");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar este cliente?")) return;

    const res = await fetch(`/api/customers?id=${id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      loadCustomers();
    }
  }

  function openModal(customer?: Customer) {
    if (customer) {
      setEditingCustomer(customer);
      setForm({
        customer_identifier: customer.customer_identifier,
        customer_name: customer.customer_name || "",
        email: customer.email || "",
        phone: customer.phone || "",
        notes: customer.notes || "",
        tags: customer.tags.join(", "),
      });
    } else {
      setEditingCustomer(null);
      setForm({
        customer_identifier: "",
        customer_name: "",
        email: "",
        phone: "",
        notes: "",
        tags: "",
      });
    }
    setShowModal(true);
  }

  return (
    <main className="min-h-screen bg-[#f0f2f5] px-4 py-10">
      <div className="absolute right-4 top-4">
        <LanguageSwitcher />
      </div>
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#111b21]">CRM - Clientes</h1>
            <p className="mt-1 text-sm text-gray-500">
              Gestiona información de tus clientes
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
              onClick={() => openModal()}
              className="rounded-lg bg-[#25d366] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1ebe5b]"
            >
              Nuevo cliente
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Buscar por nombre, email o teléfono..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
          />
        </div>

        {loading ? (
          <p className="text-center text-gray-500">Cargando...</p>
        ) : customers.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <p className="text-gray-500">
              No tienes clientes registrados. Agrega tu primero.
            </p>
            <button
              onClick={() => openModal()}
              className="mt-4 rounded-lg bg-[#25d366] px-6 py-2 font-semibold text-white transition hover:bg-[#1ebe5b]"
            >
              Agregar cliente
            </button>
          </div>
        ) : (
          <div className="rounded-2xl bg-white shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Cliente
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Contacto
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Compras
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Tags
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {customers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-[#111b21]">
                        {customer.customer_name || "Sin nombre"}
                      </div>
                      <div className="text-sm text-gray-500">
                        {customer.customer_identifier}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {customer.email && <div>{customer.email}</div>}
                      {customer.phone && <div>{customer.phone}</div>}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="text-gray-600">{customer.total_purchases} compras</div>
                      <div className="font-medium text-[#111b21]">
                        ${customer.total_spent || 0}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {customer.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => openModal(customer)}
                        className="text-sm text-[#25d366] hover:text-[#1ebe5b] mr-3"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(customer.id)}
                        className="text-sm text-red-500 hover:text-red-700"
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

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6">
              <h2 className="text-xl font-bold text-[#111b21]">
                {editingCustomer ? "Editar cliente" : "Nuevo cliente"}
              </h2>
              <form onSubmit={handleSave} className="mt-4 space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Identificador * (teléfono, username, etc.)
                  </label>
                  <input
                    type="text"
                    required
                    value={form.customer_identifier}
                    onChange={(e) => setForm({ ...form, customer_identifier: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                    placeholder="+54 11 1234 5678"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Nombre
                  </label>
                  <input
                    type="text"
                    value={form.customer_name}
                    onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                    placeholder="María López"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                    placeholder="maria@email.com"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Teléfono
                  </label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                    placeholder="+54 11 1234 5678"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Notas
                  </label>
                  <textarea
                    rows={2}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                    placeholder="Notas sobre el cliente..."
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Tags (separados por coma)
                  </label>
                  <input
                    type="text"
                    value={form.tags}
                    onChange={(e) => setForm({ ...form, tags: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#25d366] focus:ring-1 focus:ring-[#25d366]"
                    placeholder="VIP, Frecuente, Nuevo"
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
