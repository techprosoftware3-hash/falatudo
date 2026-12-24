"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n/provider";
import type { Locale } from "@/lib/i18n/translations";
import { LanguageSwitcher } from "@/components/language-switcher";
import { PendingPaymentsBadge } from "@/components/pending-payments-badge";
import type { Conversation, Message } from "@/lib/supabase/types";

type ConversationWithLast = Conversation & {
  lastMessage?: Message;
  auto_reply_enabled?: boolean;
  ai_enabled?: boolean;
};

const BCP47: Record<Locale, string> = {
  es: "es-ES",
  pt: "pt-BR",
  en: "en-US",
};

function formatTime(iso: string, bcp47: string) {
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay)
    return d.toLocaleTimeString(bcp47, { hour: "2-digit", minute: "2-digit" });
  return d.toLocaleDateString(bcp47, { day: "2-digit", month: "2-digit" });
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

const AVATAR_COLORS = [
  "bg-[#00a884]",
  "bg-[#e1306c]",
  "bg-[#7f66ff]",
  "bg-[#f59e0b]",
  "bg-[#0ea5e9]",
];

function avatarColor(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 997;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

export default function DashboardClient() {
  const router = useRouter();
  const supabase = createClient();
  const { t, locale } = useI18n();

  const [conversations, setConversations] = useState<ConversationWithLast[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [sending, setSending] = useState(false);
  const [suggesting, setSuggesting] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [pendingPaymentsCount, setPendingPaymentsCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const bcp47 = BCP47[locale];

  const loadConversations = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push("/login");
      return;
    }

    const { data: convs } = await supabase
      .from("conversations")
      .select("*")
      .eq("user_id", user.id)
      .order("last_message_at", { ascending: false });

    if (!convs || convs.length === 0) {
      setConversations([]);
      setLoadingConvs(false);
      return;
    }

    const ids = convs.map((c) => c.id);
    const { data: msgs } = await supabase
      .from("messages")
      .select("*")
      .in("conversation_id", ids)
      .order("created_at", { ascending: false });

    const lastByConv = new Map<string, Message>();
    for (const m of msgs ?? []) {
      if (!lastByConv.has(m.conversation_id)) lastByConv.set(m.conversation_id, m);
    }

    setConversations(
      convs.map((c) => ({ ...c, lastMessage: lastByConv.get(c.id) }))
    );
    setLoadingConvs(false);

    setSelectedId((prev) => prev ?? convs[0]?.id ?? null);
  }, [supabase, router]);

  const loadPendingPaymentsCount = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: paymentProofs } = await supabase
      .from("payment_proofs")
      .select("id")
      .eq("user_id", user.id)
      .eq("status", "pending");

    setPendingPaymentsCount(paymentProofs?.length || 0);
  }, [supabase]);

  const loadMessages = useCallback(
    async (conversationId: string) => {
      const { data } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });
      if (data) setMessages(data);
    },
    [supabase]
  );

  useEffect(() => {
    loadConversations();
    loadPendingPaymentsCount();
    const t = setInterval(loadConversations, 10000);
    const pt = setInterval(loadPendingPaymentsCount, 15000);
    return () => {
      clearInterval(t);
      clearInterval(pt);
    };
  }, [loadConversations, loadPendingPaymentsCount]);

  useEffect(() => {
    if (!selectedId) return;
    loadMessages(selectedId);
    const t = setInterval(() => loadMessages(selectedId), 5000);
    return () => clearInterval(t);
  }, [selectedId, loadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const selected = useMemo(
    () => conversations.find((c) => c.id === selectedId) ?? null,
    [conversations, selectedId]
  );

  async function handleSend() {
    const text = input.trim();
    if (!text || !selectedId || sending) return;
    setSending(true);

    const optimistic: Message = {
      id: `tmp-${Date.now()}`,
      conversation_id: selectedId,
      sender: "entrepreneur",
      text,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);
    setInput("");

    await fetch("/api/send-message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversation_id: selectedId, text }),
    });

    setSending(false);
    loadMessages(selectedId);
    loadConversations();
  }

  async function handleSuggest() {
    if (!selectedId || suggesting) return;
    setSuggesting(true);

    const { data: lastClientMsg } = await supabase
      .from("messages")
      .select("text, image_url")
      .eq("conversation_id", selectedId)
      .eq("sender", "client")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const res = await fetch("/api/ai-suggest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: lastClientMsg?.text ?? "",
        imageUrl: lastClientMsg?.image_url ?? null,
        channel: selected?.channel,
        locale,
      }),
    });

    const json = await res.json();
    if (json.suggestion) setInput(json.suggestion);
    setSuggesting(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <div className="flex h-screen bg-white">
      {/* Columna izquierda — lista de conversas */}
      <aside className="flex w-full flex-col border-r border-[#e9edef] bg-[#f0f2f5] md:w-[30%] md:min-w-[320px] md:max-w-[420px]">
        <div className="flex items-center justify-between bg-[#f0f2f5] px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ffd93d] font-bold text-[#111b21]">
              FT
            </div>
            <span className="text-lg font-semibold text-[#111b21]">
              {t.common.appName}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <PendingPaymentsBadge />
            <LanguageSwitcher />
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="rounded-full p-2 text-gray-600 hover:bg-gray-200"
                title="Menú"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              {showMenu && (
                <div className="absolute right-0 top-full mt-2 w-48 rounded-lg bg-white shadow-lg border border-gray-200 py-2 z-50">
                  <button
                    onClick={() => { router.push("/negocio"); setShowMenu(false); }}
                    className="flex w-full items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    Negocio
                  </button>
                  <button
                    onClick={() => { router.push("/conectar"); setShowMenu(false); }}
                    className="flex w-full items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                    Conectar
                  </button>
                  <button
                    onClick={() => { router.push("/whatsapp"); setShowMenu(false); }}
                    className="flex w-full items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    Mi WhatsApp
                  </button>
                  <button
                    onClick={() => { router.push("/analytics"); setShowMenu(false); }}
                    className="flex w-full items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    Analytics
                  </button>
                  <button
                    onClick={() => { router.push("/templates"); setShowMenu(false); }}
                    className="flex w-full items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                    </svg>
                    Plantillas
                  </button>
                  <button
                    onClick={() => { router.push("/customers"); setShowMenu(false); }}
                    className="flex w-full items-center justify-between px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <div className="flex items-center gap-3">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      CRM
                    </div>
                    {pendingPaymentsCount > 0 && (
                      <div className="flex items-center gap-1">
                        <svg className="h-4 w-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-500 px-1.5 text-xs font-bold text-white">
                          {pendingPaymentsCount}
                        </span>
                      </div>
                    )}
                  </button>
                  <button
                    onClick={() => { router.push("/campaigns"); setShowMenu(false); }}
                    className="flex w-full items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                    </svg>
                    Campañas
                  </button>
                  <button
                    onClick={() => { router.push("/notifications"); setShowMenu(false); }}
                    className="flex w-full items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    Notificaciones
                  </button>
                  <button
                    onClick={() => { router.push("/export"); setShowMenu(false); }}
                    className="flex w-full items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Exportar
                  </button>
                  <button
                    onClick={() => { router.push("/chatbot"); setShowMenu(false); }}
                    className="flex w-full items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    Chatbot
                  </button>
                  <div className="border-t border-gray-200 my-1"></div>
                  <button
                    onClick={() => { handleLogout(); setShowMenu(false); }}
                    className="flex w-full items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loadingConvs ? (
            <p className="p-6 text-center text-sm text-gray-500">
              {t.dashboard.loading}
            </p>
          ) : conversations.length === 0 ? (
            <div className="p-6 text-center">
              <p className="mb-3 text-sm text-gray-500">
                {t.dashboard.noConversations}
              </p>
              <button
                onClick={() => router.push("/conectar")}
                className="rounded-lg bg-[#25d366] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1ebe5b]"
              >
                {t.dashboard.connectCta}
              </button>
            </div>
          ) : (
            conversations.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedId(c.id)}
                className={`flex w-full items-center gap-3 border-b border-[#e9edef] px-3 py-3 text-left hover:bg-[#f5f6f6] ${
                  selectedId === c.id ? "bg-[#f0f2f5]" : "bg-white"
                }`}
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white ${avatarColor(c.contact_name)}`}
                >
                  {initials(c.contact_name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="truncate font-medium text-[#111b21]">
                      {c.contact_name}
                    </span>
                    <span className="ml-2 shrink-0 text-xs text-gray-500">
                      {formatTime(c.last_message_at, bcp47)}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <span className="truncate text-sm text-gray-500">
                      {c.lastMessage?.text ?? "—"}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase text-white ${
                        c.channel === "whatsapp"
                          ? "bg-[#25d366]"
                          : "bg-[#e1306c]"
                      }`}
                    >
                      {c.channel === "whatsapp" ? "WA" : "IG"}
                    </span>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </aside>

      {/* Columna derecha — chat */}
      <main className="hidden flex-1 flex-col bg-[#efeae2] md:flex">
        {selected ? (
          <>
            <header className="flex items-center justify-between bg-[#f0f2f5] px-4 py-3 shadow-sm">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full text-white ${avatarColor(selected.contact_name)}`}
                >
                  {initials(selected.contact_name)}
                </div>
                <div>
                  <p className="font-medium text-[#111b21]">{selected.contact_name}</p>
                  <p className="text-xs text-gray-500">
                    {selected.channel === "whatsapp"
                      ? "WhatsApp Business"
                      : "Instagram"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selected.auto_reply_enabled ?? false}
                    onChange={async (e) => {
                      await supabase
                        .from("conversations")
                        .update({ auto_reply_enabled: e.target.checked })
                        .eq("id", selected.id);
                    }}
                    className="h-4 w-4 accent-[#25d366]"
                  />
                  <span className="text-gray-600">Auto-responder IA</span>
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selected.ai_enabled ?? true}
                    onChange={async (e) => {
                      await supabase
                        .from("conversations")
                        .update({ ai_enabled: e.target.checked })
                        .eq("id", selected.id);
                    }}
                    className="h-4 w-4 accent-[#25d366]"
                  />
                  <span className="text-gray-600">IA Activa</span>
                </label>
              </div>
            </header>

            <div className="flex-1 space-y-1 overflow-y-auto px-6 py-4">
              {messages.map((m) => {
                const isClient = m.sender === "client";
                return (
                  <div
                    key={m.id}
                    className={`flex ${isClient ? "justify-start" : "justify-end"}`}
                  >
                    <div
                      className={`max-w-[65%] rounded-lg px-3 py-2 shadow-sm ${
                        isClient
                          ? "bg-[#d9fdd3] text-[#111b21]"
                          : "bg-white text-[#111b21]"
                      }`}
                    >
                      {m.image_url && (
                        <img
                          src={m.image_url}
                          alt="Imagen"
                          className="mb-2 max-h-48 w-auto rounded"
                        />
                      )}
                      {m.file_url && (
                        <a
                          href={m.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mb-2 flex items-center gap-2 text-blue-500 hover:text-blue-700 underline"
                        >
                          📄 Ver archivo
                        </a>
                      )}
                      {m.text && (
                        <p className="whitespace-pre-wrap text-[14.5px] leading-snug">
                          {m.text}
                        </p>
                      )}
                      <p className="mt-1 text-right text-[11px] text-[#667781]">
                        {new Date(m.created_at).toLocaleTimeString(bcp47, {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            <div className="bg-[#f0f2f5] px-4 py-3">
              <button
                onClick={handleSuggest}
                disabled={suggesting}
                className="mb-2 w-full rounded-lg bg-[#ffd93d] py-2 text-sm font-semibold text-[#111b21] transition hover:bg-[#f0c800] disabled:opacity-60"
              >
                {suggesting ? t.dashboard.suggesting : `✨ ${t.dashboard.suggest}`}
              </button>
              <div className="flex items-center gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder={t.dashboard.typeMessage}
                  className="flex-1 rounded-full border border-gray-300 bg-white px-4 py-2.5 outline-none focus:border-[#25d366]"
                />
                <button
                  onClick={handleSend}
                  disabled={sending || !input.trim()}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[#25d366] text-white transition hover:bg-[#1ebe5b] disabled:opacity-50"
                  title={t.dashboard.typeMessage}
                >
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                  </svg>
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-gray-400">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-[#f0f2f5]">
                <svg className="h-10 w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <p className="text-lg">{t.common.appName}</p>
              <p className="text-sm">{t.dashboard.selectConversation}</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
