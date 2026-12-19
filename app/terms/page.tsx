"use client";

import { LanguageSwitcher } from "@/components/language-switcher";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#f0f2f5] px-4 py-10">
      <div className="absolute right-4 top-4">
        <LanguageSwitcher />
      </div>
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold text-[#111b21]">Términos de Servicio</h1>
        <div className="mt-8 rounded-2xl bg-white p-8 shadow-sm">
          <p className="text-sm text-gray-500">Última actualización: Enero 2025</p>
          
          <h2 className="mt-6 text-xl font-semibold text-[#111b21]">1. Aceptación de los Términos</h2>
          <p className="mt-2 text-gray-600">
            Al usar FalaTudo, aceptas estos términos de servicio. Si no estás de acuerdo, por favor no uses la plataforma.
          </p>

          <h2 className="mt-6 text-xl font-semibold text-[#111b21]">2. Servicios</h2>
          <p className="mt-2 text-gray-600">
            FalaTudo proporciona una plataforma de atención al cliente omnicanal con IA para vendedores online. Los servicios incluyen:
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-gray-600">
            <li>Centralización de mensajes de WhatsApp, Instagram, Messenger y Mercado Libre</li>
            <li>Sugerencias de respuesta con IA</li>
            <li>Auto-responder configurable</li>
            <li>Gestión de catálogo de productos</li>
            <li>Analytics y métricas</li>
          </ul>

          <h2 className="mt-6 text-xl font-semibold text-[#111b21]">3. Responsabilidades del Usuario</h2>
          <p className="mt-2 text-gray-600">
            Como usuario, eres responsable de:
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-gray-600">
            <li>Mantener la seguridad de tu cuenta</li>
            <li>Usar la plataforma de acuerdo con las leyes locales</li>
            <li>No enviar spam o mensajes no solicitados</li>
            <li>Respetar las políticas de WhatsApp, Instagram, Messenger y Mercado Libre</li>
            <li>No violar derechos de terceros</li>
          </ul>

          <h2 className="mt-6 text-xl font-semibold text-[#111b21]">4. Precios y Pagos</h2>
          <p className="mt-2 text-gray-600">
            FalaTudo ofrece planes gratuitos y de pago. Los pagos se procesan a través de Stripe. Los planes de pago se renuevan automáticamente mensualmente.
          </p>

          <h2 className="mt-6 text-xl font-semibold text-[#111b21]">5. Cancelación</h2>
          <p className="mt-2 text-gray-600">
            Puedes cancelar tu suscripción en cualquier momento desde tu panel de cuenta. No hay reembolsos por meses ya pagados.
          </p>

          <h2 className="mt-6 text-xl font-semibold text-[#111b21]">6. Limitación de Responsabilidad</h2>
          <p className="mt-2 text-gray-600">
            FalaTudo no es responsable por:
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-gray-600">
            <li>Interrupciones del servicio causadas por terceros (Meta, Mercado Libre, etc.)</li>
            <li>Pérdida de datos debido a acciones del usuario</li>
            <li>Uso indebido de la plataforma</li>
          </ul>

          <h2 className="mt-6 text-xl font-semibold text-[#111b21]">7. Propiedad Intelectual</h2>
          <p className="mt-2 text-gray-600">
            FalaTudo y su contenido son propiedad exclusiva de la empresa. No puedes copiar, modificar o distribuir el software sin autorización.
          </p>

          <h2 className="mt-6 text-xl font-semibold text-[#111b21]">8. Modificaciones</h2>
          <p className="mt-2 text-gray-600">
            Nos reservamos el derecho de modificar estos términos en cualquier momento. Los usuarios serán notificados de cambios significativos.
          </p>

          <h2 className="mt-6 text-xl font-semibold text-[#111b21]">9. Contacto</h2>
          <p className="mt-2 text-gray-600">
            Para preguntas sobre estos términos, contáctanos en support@falatudo.com
          </p>
        </div>
      </div>
    </main>
  );
}
