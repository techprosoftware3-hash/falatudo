# FalaTudo

Central de atendimento para pequenos negócios de Caxias do Sul — recebe mensagens de WhatsApp Business e Instagram DM, exibe num layout estilo WhatsApp Web e sugere respostas com IA (OpenRouter, tom de vendedor gaúcho em pt-BR).

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Supabase (Auth + Postgres + RLS)
- Meta Graph API v21.0 (WhatsApp Cloud API + Instagram Messaging)
- OpenRouter (`openai/gpt-4o-mini` por padrão, configurável via `OPENROUTER_MODEL`)

## Setup local

```bash
npm install
cp .env.example .env.local   # preencha as variáveis
npm run dev
```

## Banco de dados

Rode `supabase/schema.sql` no SQL Editor do Supabase. Ele cria as tabelas `users`, `channel_accounts`, `conversations` e `messages` com RLS.

## Deploy na Vercel

1. Suba o repo no GitHub e importe na Vercel.
2. Configure todas as variáveis de `.env.example` no painel da Vercel.
3. Deploy. Aponte os webhooks da Meta para:
   - `https://seu-app.vercel.app/api/webhook/whatsapp`
   - `https://seu-app.vercel.app/api/webhook/instagram`
   com verify token = `META_VERIFY_TOKEN`.
4. Em `/conectar`, clique para autorizar WhatsApp/Instagram via OAuth.

## Rotas

| Rota | Descrição |
|---|---|
| `/login` | Login email/senha (Supabase Auth) |
| `/dashboard` | Chat 2 colunas estilo WhatsApp Web |
| `/conectar` | OAuth Meta para WhatsApp Business e Instagram |
| `/api/webhook/whatsapp` | Recebe mensagens do WhatsApp Cloud API |
| `/api/webhook/instagram` | Recebe DMs do Instagram |
| `/api/send-message` | Envia resposta do empreendedor via Meta API |
| `/api/ai-suggest` | Sugestão de resposta via OpenRouter |
| `/api/oauth/callback` | Callback do OAuth da Meta |
