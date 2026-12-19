"use client";

import Link from "next/link";
import { LanguageSwitcher } from "@/components/language-switcher";

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-[#f0f2f5] px-4 py-10">
      <div className="absolute right-4 top-4">
        <LanguageSwitcher />
      </div>
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#111b21]">Planes</h1>
            <p className="mt-1 text-sm text-gray-500">
              Elige el plan que mejor se adapte a tu negocio
            </p>
          </div>
          <Link
            href="/dashboard"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Volver al dashboard
          </Link>
        </div>

        <div className="grid gap-8 sm:grid-cols-3">
          {/* Free */}
          <div className="rounded-2xl border border-gray-200 bg-white p-8">
            <h3 className="text-xl font-semibold text-[#111b21]">Free</h3>
            <p className="mt-4 text-4xl font-bold text-[#111b21]">$0<span className="text-lg font-normal text-gray-500">/mes</span></p>
            <ul className="mt-6 space-y-3">
              <li className="flex items-center gap-2 text-gray-600">
                <svg className="h-5 w-5 text-[#25d366]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                50 conversaciones/mes
              </li>
              <li className="flex items-center gap-2 text-gray-600">
                <svg className="h-5 w-5 text-[#25d366]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                1 canal
              </li>
              <li className="flex items-center gap-2 text-gray-600">
                <svg className="h-5 w-5 text-[#25d366]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Catálogo de productos
              </li>
              <li className="flex items-center gap-2 text-gray-400">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 01-1.414-1.414z" clipRule="evenodd" />
                </svg>
                Auto-responder
              </li>
              <li className="flex items-center gap-2 text-gray-400">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 01-1.414-1.414z" clipRule="evenodd" />
                </svg>
                Analytics
              </li>
            </ul>
            <Link
              href="/dashboard"
              className="mt-8 block rounded-lg border border-gray-300 px-6 py-3 text-center font-medium text-gray-700 transition hover:bg-gray-50"
            >
              Plan actual
            </Link>
          </div>

          {/* Pro */}
          <div className="rounded-2xl border-2 border-[#25d366] bg-white p-8 shadow-lg">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-[#111b21]">Pro</h3>
              <span className="rounded-full bg-[#25d366]/10 px-3 py-1 text-xs font-semibold text-[#25d366]">Popular</span>
            </div>
            <p className="mt-4 text-4xl font-bold text-[#111b21]">$19<span className="text-lg font-normal text-gray-500">/mes</span></p>
            <ul className="mt-6 space-y-3">
              <li className="flex items-center gap-2 text-gray-600">
                <svg className="h-5 w-5 text-[#25d366]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                500 conversaciones/mes
              </li>
              <li className="flex items-center gap-2 text-gray-600">
                <svg className="h-5 w-5 text-[#25d366]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                3 canales
              </li>
              <li className="flex items-center gap-2 text-gray-600">
                <svg className="h-5 w-5 text-[#25d366]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Auto-responder con IA
              </li>
              <li className="flex items-center gap-2 text-gray-600">
                <svg className="h-5 w-5 text-[#25d366]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Analytics básico
              </li>
              <li className="flex items-center gap-2 text-gray-600">
                <svg className="h-5 w-5 text-[#25d366]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Plantillas de respuestas
              </li>
            </ul>
            <button
              onClick={() => handleSubscribe("pro")}
              className="mt-8 w-full rounded-lg bg-[#25d366] px-6 py-3 font-semibold text-white transition hover:bg-[#1ebe5b]"
            >
              Suscribirse a Pro
            </button>
          </div>

          {/* Business */}
          <div className="rounded-2xl border border-gray-200 bg-white p-8">
            <h3 className="text-xl font-semibold text-[#111b21]">Business</h3>
            <p className="mt-4 text-4xl font-bold text-[#111b21]">$49<span className="text-lg font-normal text-gray-500">/mes</span></p>
            <ul className="mt-6 space-y-3">
              <li className="flex items-center gap-2 text-gray-600">
                <svg className="h-5 w-5 text-[#25d366]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Conversaciones ilimitadas
              </li>
              <li className="flex items-center gap-2 text-gray-600">
                <svg className="h-5 w-5 text-[#25d366]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Canales ilimitados
              </li>
              <li className="flex items-center gap-2 text-gray-600">
                <svg className="h-5 w-5 text-[#25d366]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                CRM básico
              </li>
              <li className="flex items-center gap-2 text-gray-600">
                <svg className="h-5 w-5 text-[#25d366]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Campañas de marketing
              </li>
              <li className="flex items-center gap-2 text-gray-600">
                <svg className="h-5 w-5 text-[#25d366]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Soporte prioritario
              </li>
            </ul>
            <button
              onClick={() => handleSubscribe("business")}
              className="mt-8 w-full rounded-lg border border-gray-300 px-6 py-3 font-medium text-gray-700 transition hover:bg-gray-50"
            >
              Suscribirse a Business
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

async function handleSubscribe(plan: string) {
  const res = await fetch("/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ plan }),
  });

  const data = await res.json();

  if (data.url) {
    window.location.href = data.url;
  } else {
    alert("Error al iniciar checkout");
  }
}
