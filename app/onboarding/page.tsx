"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LanguageSwitcher } from "@/components/language-switcher";

type OnboardingStep = "profile" | "products" | "channels";

const steps: { id: OnboardingStep; title: string; description: string }[] = [
  {
    id: "profile",
    title: "Configura tu negocio",
    description: "Completa el perfil de tu negocio para que la IA responda con contexto.",
  },
  {
    id: "products",
    title: "Carga tus productos",
    description: "Sube tu catálogo desde Excel para que la IA conozca precios y stock.",
  },
  {
    id: "channels",
    title: "Conecta tus canales",
    description: "Vincula WhatsApp, Instagram, Messenger y Mercado Libre.",
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const supabase = createClient();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [completedSteps, setCompletedSteps] = useState<Set<OnboardingStep>>(new Set());

  useEffect(() => {
    loadProgress();
  }, []);

  async function loadProgress() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push("/login");
      return;
    }

    const { data } = await supabase
      .from("onboarding_progress")
      .select("*")
      .eq("user_id", user.id);

    if (data) {
      const completed = new Set<OnboardingStep>(
        data.filter((p) => p.completed).map((p) => p.step as OnboardingStep)
      );
      setCompletedSteps(completed);

      // Find first incomplete step
      const firstIncomplete = steps.findIndex((s) => !completed.has(s.id));
      setCurrentStep(firstIncomplete >= 0 ? firstIncomplete : steps.length - 1);
    }

    setLoading(false);
  }

  async function markStepComplete(step: OnboardingStep) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("onboarding_progress").upsert({
      user_id: user.id,
      step,
      completed: true,
    });

    setCompletedSteps((prev) => new Set([...prev, step]));

    // Move to next step
    const nextIndex = steps.findIndex((s) => s.id === step) + 1;
    if (nextIndex < steps.length) {
      setCurrentStep(nextIndex);
    } else {
      // Onboarding complete
      await supabase.from("onboarding_progress").delete().eq("user_id", user.id);
      router.push("/dashboard");
    }
  }

  async function skipStep() {
    const nextIndex = currentStep + 1;
    if (nextIndex < steps.length) {
      setCurrentStep(nextIndex);
    } else {
      router.push("/dashboard");
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f0f2f5] flex items-center justify-center">
        <p className="text-gray-500">Cargando...</p>
      </main>
    );
  }

  const currentStepData = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;

  return (
    <main className="min-h-screen bg-[#f0f2f5] px-4 py-10">
      <div className="absolute right-4 top-4">
        <LanguageSwitcher />
      </div>
      <div className="mx-auto max-w-2xl">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="mb-2 flex justify-between text-sm text-gray-600">
            <span>Paso {currentStep + 1} de {steps.length}</span>
            <span>{Math.round(((currentStep + 1) / steps.length) * 100)}%</span>
          </div>
          <div className="h-2 rounded-full bg-gray-200">
            <div
              className="h-2 rounded-full bg-[#25d366] transition-all duration-300"
              style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Step indicator */}
        <div className="mb-8 flex justify-between">
          {steps.map((step, index) => (
            <div key={step.id} className="flex flex-col items-center">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full ${
                  index < currentStep
                    ? "bg-[#25d366] text-white"
                    : index === currentStep
                    ? "bg-[#25d366] text-white ring-4 ring-[#25d366]/20"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {index < currentStep ? (
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                ) : (
                  index + 1
                )}
              </div>
              <span className="mt-2 text-xs text-gray-600">{step.title}</span>
            </div>
          ))}
        </div>

        {/* Current step content */}
        <div className="rounded-2xl bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-[#111b21]">
            {currentStepData.title}
          </h1>
          <p className="mt-2 text-gray-600">{currentStepData.description}</p>

          {currentStepData.id === "profile" && (
            <div className="mt-6">
              <button
                onClick={() => {
                  router.push("/negocio");
                  markStepComplete("profile");
                }}
                className="w-full rounded-lg bg-[#25d366] px-6 py-3 font-semibold text-white transition hover:bg-[#1ebe5b]"
              >
                Configurar perfil del negocio
              </button>
            </div>
          )}

          {currentStepData.id === "products" && (
            <div className="mt-6">
              <button
                onClick={() => {
                  router.push("/negocio");
                  markStepComplete("products");
                }}
                className="w-full rounded-lg bg-[#25d366] px-6 py-3 font-semibold text-white transition hover:bg-[#1ebe5b]"
              >
                Cargar productos desde Excel
              </button>
            </div>
          )}

          {currentStepData.id === "channels" && (
            <div className="mt-6">
              <button
                onClick={() => {
                  router.push("/conectar");
                  markStepComplete("channels");
                }}
                className="w-full rounded-lg bg-[#25d366] px-6 py-3 font-semibold text-white transition hover:bg-[#1ebe5b]"
              >
                Conectar canales
              </button>
            </div>
          )}

          <div className="mt-4 flex justify-between">
            <button
              onClick={skipStep}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Omitir por ahora
            </button>
            {isLastStep && (
              <button
                onClick={() => router.push("/dashboard")}
                className="text-sm font-medium text-[#25d366] hover:text-[#1ebe5b]"
              >
                Ir al dashboard
              </button>
            )}
          </div>
        </div>

        {/* Skip all */}
        <div className="mt-4 text-center">
          <button
            onClick={() => router.push("/dashboard")}
            className="text-sm text-gray-500 hover:text-gray-700 underline"
          >
            Saltar onboarding completo
          </button>
        </div>
      </div>
    </main>
  );
}
