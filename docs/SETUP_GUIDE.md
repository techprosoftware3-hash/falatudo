# Guía de Configuración Completa - FalaTudo

## Estado Actual del Sistema

✅ **Funcionalidades implementadas:**
- Multiplataforma: WhatsApp, Instagram, Facebook Messenger, Mercado Libre
- Autenticación con Supabase
- Webhooks para recibir mensajes de todas las plataformas
- IA (OpenRouter) para sugerir respuestas
- Auto-responder configurable por conversación
- Carga de productos desde Excel
- IA consulta catálogo de productos para respuestas informadas
- Dashboard de conversaciones unificado
- Perfil de negocio configurables

## Pasos para Poner en Producción

### 1. Configurar Variables de Entorno

Copia `.env.example` a `.env.local` y configura:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key

# Meta (Facebook/Instagram/WhatsApp/Messenger)
NEXT_PUBLIC_META_APP_ID=tu-app-id
META_APP_SECRET=tu-app-secret
META_VERIFY_TOKEN=un-token-aleatorio-seguro

# Mercado Libre
MERCADO_LIBRE_APP_ID=tu-app-id-ml
MERCADO_LIBRE_CLIENT_SECRET=tu-client-secret-ml
MERCADO_LIBRE_REDIRECT_URI=https://tu-dominio.com/api/oauth/mercado-libre/callback

# OpenRouter (IA)
OPENROUTER_API_KEY=sk-or-...
OPENROUTER_MODEL=openai/gpt-4o-mini

# URL pública de la app
NEXT_PUBLIC_APP_URL=https://tu-dominio.com
```

### 2. Configurar Base de Datos en Supabase

Ejecuta las migrations en orden en el SQL Editor de Supabase:

1. **`supabase/schema.sql`** - Tablas principales
2. **`supabase/migrations/001_add_business_profile.sql`** - Perfil de negocio
3. **`supabase/migrations/002_add_mercado_libre_tokens.sql`** - Tokens de ML
4. **`supabase/migrations/003_add_products_table.sql`** - Tabla de productos

### 3. Crear Apps en Meta for Developers

#### App de Meta (WhatsApp/Instagram/Messenger)
1. Ve a [developers.facebook.com](https://developers.facebook.com/)
2. Crea una nueva app tipo "Business"
3. Agrega productos:
   - **Facebook Login** - Para OAuth
   - **WhatsApp Cloud API** - Para WhatsApp
   - **Instagram Graph API** - Para Instagram
   - **Messenger** - Para Facebook Messenger

#### Configurar Webhooks

**WhatsApp:**
- Callback URL: `https://tu-dominio.com/api/webhook/whatsapp`
- Verify Token: usa `META_VERIFY_TOKEN` de tu .env
- Suscribir a: `messages`

**Instagram:**
- Callback URL: `https://tu-dominio.com/api/webhook/instagram`
- Verify Token: usa `META_VERIFY_TOKEN` de tu .env
- Suscribir a: `messages`

**Messenger:**
- Callback URL: `https://tu-dominio.com/api/webhook/messenger`
- Verify Token: usa `META_VERIFY_TOKEN` de tu .env
- Suscribir a: `messages`

> **IMPORTANTE:** Para Instagram y Messenger necesitas pasar por App Review. Ver `docs/META_APP_REVIEW.md`

### 4. Crear App en Mercado Libre

1. Ve a [developers.mercadolibre.com](https://developers.mercadolibre.com/)
2. Crea una aplicación
3. Configura:
   - Callback URL: `https://tu-dominio.com/api/oauth/mercado-libre/callback`
4. Obtén `MERCADO_LIBRE_APP_ID` y `MERCADO_LIBRE_CLIENT_SECRET`

#### Configurar Webhook de Mercado Libre (opcional)
- Topic: `messages`
- URL: `https://tu-dominio.com/api/webhook/mercado-libre`

### 5. Desplegar la Aplicación

#### Opción A: Vercel (Recomendado)
```bash
npm install -g vercel
vercel
```

#### Opción B: Docker
```bash
docker build -t falatudo .
docker run -p 3000:3000 --env-file .env.local falatudo
```

#### Opción C: VPS con PM2
```bash
npm run build
pm2 start npm --name "falatudo" -- start
```

### 6. Configurar URL Pública en Meta

Después de desplegar, actualiza:
- `NEXT_PUBLIC_APP_URL` con tu dominio real
- Callback URLs en Meta apps con tu dominio real
- Mercado Libre redirect URI con tu dominio real

### 7. Probar el Sistema

1. **Login:** Ingresa en `/login` con email/contraseña
2. **Configurar negocio:** Ve a `/negocio` y completa el perfil
3. **Cargar productos:** Descarga el modelo Excel, completa tus productos y súbelo
4. **Conectar canales:** Ve a `/conectar` y conecta tus plataformas
5. **Probar webhooks:** Envía mensajes de prueba desde cada plataforma

## Notas Importantes

### Sobre App Review de Meta
- **WhatsApp:** Funciona sin App Review (Embedded Signup)
- **Instagram:** Requiere App Review para permisos `instagram_basic` y `instagram_manage_messages`
- **Messenger:** Requiere App Review para permisos `pages_messaging`
- Mientras esperas aprobación, puedes agregar "testers" en tu app Meta

### Sobre OneDrive
El proyecto está en OneDrive, lo cual puede causar problemas con Next.js build. Recomiendo:
- Mover el proyecto fuera de OneDrive
- O usar `npm run dev` para desarrollo

### Sobre Tokens de Mercado Libre
Los tokens de Mercado Libre expiran en 6 horas. El sistema guarda `refresh_token` pero necesitas implementar un cron job para renovarlos automáticamente.

## Flujos del Sistema

### Flujo de Mensajes
1. Cliente envía mensaje → Webhook recibe
2. Sistema guarda mensaje en `conversations` y `messages`
3. Si auto-reply activado:
   - IA consulta productos del negocio
   - IA genera sugerencia basada en catálogo
   - Sistema envía respuesta automáticamente

### Flujo de Productos
1. Usuario descarga modelo Excel
2. Completa con sus productos
3. Sube archivo en `/negocio`
4. Sistema procesa Excel y guarda en tabla `products`
5. IA usa catálogo para respuestas informadas

## Resumen de Archivos Principales

| Archivo | Función |
|---------|---------|
| `app/api/webhook/whatsapp/route.ts` | Webhook WhatsApp |
| `app/api/webhook/instagram/route.ts` | Webhook Instagram |
| `app/api/webhook/messenger/route.ts` | Webhook Messenger |
| `app/api/webhook/mercado-libre/route.ts` | Webhook Mercado Libre |
| `app/api/products/upload/route.ts` | Subir Excel de productos |
| `app/api/ai-suggest/route.ts` | Generar sugerencias con IA |
| `app/negocio/negocio-client.tsx` | Página de configuración de negocio |
| `app/conectar/conectar-client.tsx` | Página de conexión de canales |
| `app/dashboard/dashboard-client.tsx` | Dashboard de conversaciones |

## Soporte

Para problemas:
- Revisa logs del servidor
- Verifica configuración de webhooks en Meta/Mercado Libre
- Confirma que las variables de entorno estén correctas
- Verifica que las migrations de Supabase se ejecutaron
