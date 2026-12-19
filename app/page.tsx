import Link from "next/link";
import { LanguageSwitcher } from "@/components/language-switcher";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-white to-[#f0f2f5]">
      <div className="absolute right-4 top-4 z-50">
        <LanguageSwitcher />
      </div>

      {/* Navigation */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#25d366]">
            <svg className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
            </svg>
          </div>
          <span className="text-xl font-bold text-[#111b21]">FalaTudo</span>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            Iniciar sesión
          </Link>
          <Link
            href="/login"
            className="rounded-lg bg-[#25d366] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1ebe5b]"
          >
            Empezar gratis
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-8">
          <div className="flex flex-col justify-center">
            <h1 className="text-4xl font-bold text-[#111b21] sm:text-5xl lg:text-6xl">
              Centraliza tu atención al cliente en un solo lugar
            </h1>
            <p className="mt-6 text-lg text-gray-600">
              Responde a clientes de WhatsApp, Instagram, Messenger y Mercado Libre con IA.
              Ahorra tiempo, vende más y nunca pierdas un mensaje.
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/login"
                className="rounded-lg bg-[#25d366] px-8 py-3 text-center font-semibold text-white transition hover:bg-[#1ebe5b]"
              >
                Comenzar gratis
              </Link>
              <Link
                href="#features"
                className="rounded-lg border border-gray-300 px-8 py-3 text-center font-medium text-gray-700 transition hover:bg-gray-50"
              >
                Ver características
              </Link>
            </div>
            <p className="mt-4 text-sm text-gray-500">
              ✓ Sin tarjeta de crédito • ✓ Configuración en 5 minutos
            </p>
          </div>
          <div className="flex items-center justify-center">
            <div className="rounded-2xl bg-white p-6 shadow-xl">
              <div className="space-y-4">
                <div className="flex items-start gap-3 rounded-lg bg-[#f0f2f5] p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#25d366]">
                    <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">María López</p>
                    <p className="text-sm text-gray-600">¿Cuánto cuesta el zapato rojo talla 38?</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-lg bg-[#25d366]/10 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#25d366]">
                    <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#25d366]">IA FalaTudo</p>
                    <p className="text-sm text-gray-700">El zapato rojo talla 38 cuesta $45. ¿Te interesa en alguna otra talla o color? 👟</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Logos */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-center text-sm text-gray-500">
          Conecta con tus clientes en sus plataformas favoritas
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-8 opacity-60">
          <svg className="h-8 w-8 text-[#25d366]" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
          </svg>
          <svg className="h-8 w-8 text-[#e1306c]" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
          </svg>
          <svg className="h-8 w-8 text-[#0084ff]" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z" />
          </svg>
          <svg className="h-8 w-8 text-[#fff159]" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl font-bold text-[#111b21]">
          Todo lo que necesitas para vender más
        </h2>
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#25d366]/10">
              <svg className="h-6 w-6 text-[#25d366]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-[#111b21]">Multiplataforma</h3>
            <p className="mt-2 text-gray-600">
              WhatsApp, Instagram, Messenger y Mercado Libre en un solo dashboard. Nunca más cambies entre apps.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#25d366]/10">
              <svg className="h-6 w-6 text-[#25d366]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-[#111b21]">IA que responde por ti</h3>
            <p className="mt-2 text-gray-600">
              Respuestas inteligentes basadas en tu catálogo de productos. Activa el auto-responder y ahorra horas.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#25d366]/10">
              <svg className="h-6 w-6 text-[#25d366]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-[#111b21]">Catálogo de productos</h3>
            <p className="mt-2 text-gray-600">
              Carga tus productos desde Excel. La IA conoce precios, tallas, colores y stock para responder mejor.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#25d366]/10">
              <svg className="h-6 w-6 text-[#25d366]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-[#111b21]">Respuesta en segundos</h3>
            <p className="mt-2 text-gray-600">
              No pierdas ventas por respuestas lentas. La IA sugiere respuestas instantáneas y las envía automáticamente.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#25d366]/10">
              <svg className="h-6 w-6 text-[#25d366]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-[#111b21]">Analytics incluido</h3>
            <p className="mt-2 text-gray-600">
              Métricas de conversaciones, tiempo de respuesta y productos más consultados. Toma decisiones basadas en datos.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#25d366]/10">
              <svg className="h-6 w-6 text-[#25d366]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-[#111b21]">Seguridad garantizada</h3>
            <p className="mt-2 text-gray-600">
              Tus datos están protegidos con encriptación y políticas de acceso. Cada usuario tiene sus datos aislados.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl font-bold text-[#111b21]">
          Planes para cada etapa de tu negocio
        </h2>
        <div className="mt-12 grid gap-8 sm:grid-cols-3">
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
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 01-1.414-1.414z" clipRule="evenodd" />
                </svg>
                Auto-responder
              </li>
            </ul>
            <Link
              href="/login"
              className="mt-8 block rounded-lg border border-gray-300 px-6 py-3 text-center font-medium text-gray-700 transition hover:bg-gray-50"
            >
              Comenzar gratis
            </Link>
          </div>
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
            <Link
              href="/login"
              className="mt-8 block rounded-lg bg-[#25d366] px-6 py-3 text-center font-semibold text-white transition hover:bg-[#1ebe5b]"
            >
              Empezar con Pro
            </Link>
          </div>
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
            <Link
              href="/login"
              className="mt-8 block rounded-lg border border-gray-300 px-6 py-3 text-center font-medium text-gray-700 transition hover:bg-gray-50"
            >
              Contactar ventas
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl font-bold text-[#111b21]">Preguntas frecuentes</h2>
        <div className="mt-12 space-y-4">
          <details className="rounded-lg bg-white p-6 shadow-sm">
            <summary className="cursor-pointer font-semibold text-[#111b21]">
              ¿Necesito descargar una app?
            </summary>
            <p className="mt-2 text-gray-600">
              No, FalaTudo funciona 100% en el navegador. Solo necesitas una conexión a internet y tu cuenta de Meta/Mercado Libre.
            </p>
          </details>
          <details className="rounded-lg bg-white p-6 shadow-sm">
            <summary className="cursor-pointer font-semibold text-[#111b21]">
              ¿Puedo usar mi WhatsApp Business actual?
            </summary>
            <p className="mt-2 text-gray-600">
              Sí, conectas tu WhatsApp Business existente a través de OAuth. No necesitas cambiar tu número ni crear uno nuevo.
            </p>
          </details>
          <details className="rounded-lg bg-white p-6 shadow-sm">
            <summary className="cursor-pointer font-semibold text-[#111b21]">
              ¿La IA responde automáticamente sin mi aprobación?
            </summary>
            <p className="mt-2 text-gray-600">
              Tú decides. Puedes activar el auto-responder por conversación o dejarlo desactivado y solo usar las sugerencias que te da la IA.
            </p>
          </details>
          <details className="rounded-lg bg-white p-6 shadow-sm">
            <summary className="cursor-pointer font-semibold text-[#111b21]">
              ¿Mis datos están seguros?
            </summary>
            <p className="mt-2 text-gray-600">
              Absolutamente. Usamos encriptación y cada usuario tiene sus datos aislados. Nunca compartimos tu información con terceros.
            </p>
          </details>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold text-[#111b21]">
          ¿Listo para mejorar tu atención al cliente?
        </h2>
        <p className="mt-4 text-lg text-gray-600">
          Únete a cientos de vendedores que ya usan FalaTudo para vender más.
        </p>
        <Link
          href="/login"
          className="mt-8 inline-block rounded-lg bg-[#25d366] px-8 py-3 font-semibold text-white transition hover:bg-[#1ebe5b]"
        >
          Comenzar gratis
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-8 md:flex-row md:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#25d366]">
                  <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                  </svg>
                </div>
                <span className="font-bold text-[#111b21]">FalaTudo</span>
              </div>
              <p className="mt-2 text-sm text-gray-500">
                Atención al cliente omnicanal con IA
              </p>
            </div>
            <div className="flex gap-6 text-sm">
              <Link href="/terms" className="text-gray-600 hover:text-gray-900">
                Términos
              </Link>
              <Link href="/privacy" className="text-gray-600 hover:text-gray-900">
                Privacidad
              </Link>
              <Link href="/help" className="text-gray-600 hover:text-gray-900">
                Ayuda
              </Link>
            </div>
          </div>
          <p className="mt-8 text-center text-sm text-gray-500">
            © 2025 FalaTudo. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </main>
  );
}
