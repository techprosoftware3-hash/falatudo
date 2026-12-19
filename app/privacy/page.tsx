"use client";

import { LanguageSwitcher } from "@/components/language-switcher";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#f0f2f5] px-4 py-10">
      <div className="absolute right-4 top-4">
        <LanguageSwitcher />
      </div>
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold text-[#111b21]">Política de Privacidad</h1>
        <div className="mt-8 rounded-2xl bg-white p-8 shadow-sm">
          <p className="text-sm text-gray-500">Última actualización: Enero 2025</p>
          
          <h2 className="mt-6 text-xl font-semibold text-[#111b21]">1. Información que Recopilamos</h2>
          <p className="mt-2 text-gray-600">
            Recopilamos la siguiente información para proporcionar nuestros servicios:
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-gray-600">
            <li>Información de cuenta: nombre, email</li>
            <li>Información de negocio: nombre, descripción, productos, horarios</li>
            <li>Mensajes de clientes (para procesar con IA)</li>
            <li>Información de conexión con plataformas (tokens OAuth)</li>
          </ul>

          <h2 className="mt-6 text-xl font-semibold text-[#111b21]">2. Cómo Usamos tu Información</h2>
          <p className="mt-2 text-gray-600">
            Usamos tu información para:
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-gray-600">
            <li>Proporcionar y mejorar nuestros servicios</li>
            <li>Generar sugerencias de respuesta con IA</li>
            <li>Comunicarte sobre tu cuenta</li>
            <li>Analizar tendencias de uso</li>
          </ul>

          <h2 className="mt-6 text-xl font-semibold text-[#111b21]">3. Protección de Datos</h2>
          <p className="mt-2 text-gray-600">
            Implementamos medidas de seguridad para proteger tu información:
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-gray-600">
            <li>Encriptación en tránsito y en reposo</li>
            <li>Acceso restringido a datos de usuario</li>
            <li>Auditoría de accesos</li>
            <li>Cumplimiento con GDPR</li>
          </ul>

          <h2 className="mt-6 text-xl font-semibold text-[#111b21]">4. Compartición de Información</h2>
          <p className="mt-2 text-gray-600">
            No vendemos ni compartimos tu información personal con terceros, excepto:
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-gray-600">
            <li>Con proveedores de servicios necesarios (OpenRouter para IA, Supabase para base de datos)</li>
            <li>Cuando sea requerido por ley</li>
            <li>Con tu consentimiento explícito</li>
          </ul>

          <h2 className="mt-6 text-xl font-semibold text-[#111b21]">5. Tus Derechos</h2>
          <p className="mt-2 text-gray-600">
            Tienes derecho a:
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-gray-600">
            <li>Acceder a tus datos personales</li>
            <li>Corregir información inexacta</li>
            <li>Eliminar tu cuenta y datos</li>
            <li>Exportar tus datos</li>
            <li>Optar de comunicaciones de marketing</li>
          </ul>

          <h2 className="mt-6 text-xl font-semibold text-[#111b21]">6. Retención de Datos</h2>
          <p className="mt-2 text-gray-600">
            Conservamos tus datos mientras tengas una cuenta activa. Después de eliminar tu cuenta, tus datos serán eliminados dentro de 30 días.
          </p>

          <h2 className="mt-6 text-xl font-semibold text-[#111b21]">7. Cambios a esta Política</h2>
          <p className="mt-2 text-gray-600">
            Podemos actualizar esta política de privacidad. Notificaremos a los usuarios de cambios significativos.
          </p>

          <h2 className="mt-6 text-xl font-semibold text-[#111b21]">8. Contacto</h2>
          <p className="mt-2 text-gray-600">
            Para preguntas sobre privacidad, contáctanos en privacy@falatudo.com
          </p>
        </div>
      </div>
    </main>
  );
}
