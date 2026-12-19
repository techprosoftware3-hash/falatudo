# Guía para Compartir FalaTudo con Otros Usuarios

## Modelo Multi-Tenant de FalaTudo

FalaTudo está diseñado como una aplicación **multi-tenant**, lo que significa que cada usuario puede:

1. **Registrarse** con su propia cuenta
2. **Conectar sus propias redes** (WhatsApp, Instagram, Messenger, Mercado Libre)
3. **Configurar su perfil de negocio** con sus datos
4. **Cargar sus propios productos** desde Excel
5. **Recibir mensajes** de sus clientes en su dashboard

Cada usuario tiene sus datos aislados gracias a las políticas de Row Level Security (RLS) de Supabase.

## Pasos para Compartir la App

### 1. Desplegar la Aplicación

Primero necesitas desplegar la app en un servidor público. Las opciones recomendadas:

#### Opción A: Vercel (Más Fácil)
```bash
npm install -g vercel
vercel
```

Sigue las instrucciones:
- Conecta tu cuenta de GitHub/GitLab
- Selecciona el proyecto
- Configura las variables de entorno en Vercel
- Despliega

#### Opción B: VPS con dominio propio
- Compra un VPS (DigitalOcean, AWS, etc.)
- Configura Node.js
- Despliega con `npm run build && npm start`
- Configura dominio y SSL con Let's Encrypt

### 2. Configurar las Apps de Meta para Multi-Tenant

El sistema está diseñado para que **cada usuario conecte sus propias cuentas** de Meta. No necesitas crear una sola app que maneje todas las cuentas.

#### Dos enfoques:

**Enfoque 1: Cada usuario crea su propia app de Meta (Recomendado para negocios individuales)**
- Cada vendedor va a developers.facebook.com
- Crea su propia app
- Conecta su WhatsApp/Instagram/Messenger
- Usa FalaTudo para centralizar sus mensajes

**Enfoque 2: App compartida (Para agencias que gestionan múltiples clientes)**
- Creas una sola app de Meta
- Los usuarios se conectan a través de OAuth
- La app debe tener permisos suficientes para gestionar múltiples cuentas

### 3. Configurar Mercado Libre para Multi-Tenant

Cada usuario debe:
1. Ir a developers.mercadolibre.com
2. Crear su propia aplicación
3. Conectarla en FalaTudo

### 4. Variables de Entorno en Producción

En tu servidor desplegado, configura:

```env
# Supabase (Compartido por todos los usuarios)
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key

# Meta (Si usas app compartida)
NEXT_PUBLIC_META_APP_ID=tu-app-id
META_APP_SECRET=tu-app-secret
META_VERIFY_TOKEN=un-token-aleatorio-seguro

# Mercado Libre (Si usas app compartida)
MERCADO_LIBRE_APP_ID=tu-app-id-ml
MERCADO_LIBRE_CLIENT_SECRET=tu-client-secret-ml
MERCADO_LIBRE_REDIRECT_URI=https://tu-dominio.com/api/oauth/mercado-libre/callback

# OpenRouter (IA - compartido)
OPENROUTER_API_KEY=sk-or-...
OPENROUTER_MODEL=openai/gpt-4o-mini

# URL pública
NEXT_PUBLIC_APP_URL=https://tu-dominio.com
```

### 5. Permitir Registro de Usuarios

Asegúrate de que Supabase tenga habilitado el registro de usuarios (Email/Password o OAuth).

En Supabase:
1. Ve a Authentication → Providers
2. Habilita Email provider
3. Configura confirmaciones de email según necesites

### 6. Flujo para un Nuevo Usuario

Cuando un nuevo usuario quiere usar FalaTudo:

1. **Registro:**
   - Va a `https://tu-dominio.com/login`
   - Se registra con email y contraseña

2. **Configurar negocio:**
   - Va a `/negocio`
   - Completa: nombre, descripción, horarios, dirección, teléfono

3. **Cargar productos:**
   - Descarga el modelo Excel
   - Completa con sus productos
   - Sube el archivo

4. **Conectar redes:**
   - Va a `/conectar`
   - Clic en "Conectar WhatsApp" → Autoriza su cuenta Meta
   - Clic en "Conectar Instagram" → Autoriza su cuenta Meta
   - Clic en "Conectar Messenger" → Autoriza su cuenta Meta
   - Clic en "Conectar Mercado Libre" → Autoriza su cuenta ML

5. **Recibir mensajes:**
   - Los mensajes de sus clientes llegan al dashboard
   - La IA sugiere respuestas basadas en sus productos
   - Puede activar auto-responder por conversación

## Seguridad y Aislamiento de Datos

FalaTudo usa **Row Level Security (RLS)** de Supabase para asegurar que:

- ✅ Cada usuario solo ve sus propias conversaciones
- ✅ Cada usuario solo ve sus propios productos
- ✅ Cada usuario solo gestiona sus propias cuentas conectadas
- ✅ Los mensajes de un usuario no son visibles para otros

### Políticas RLS configuradas:

```sql
-- Usuarios solo ven su propio perfil
create policy "users own profile" on public.users
  for all using (auth.uid() = id);

-- Usuarios solo ven sus propias cuentas conectadas
create policy "own channel accounts" on public.channel_accounts
  for all using (auth.uid() = user_id);

-- Usuarios solo ven sus propias conversaciones
create policy "own conversations" on public.conversations
  for all using (auth.uid() = user_id);

-- Usuarios solo ven sus propios mensajes
create policy "messages via conversation" on public.messages
  for all using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id and c.user_id = auth.uid()
    )
  );

-- Usuarios solo ven su propio perfil de negocio
create policy "own business profile" on public.business_profiles
  for all using (auth.uid() = user_id);

-- Usuarios solo ven sus propios productos
create policy "own products" on public.products
  for all using (auth.uid() = user_id);
```

## Modelo de Negocio Opcional

Si quieres monetizar FalaTudo, puedes:

### Plan Freemium
- **Gratis:** Hasta X conversaciones/mes, sin auto-responder
- **Premium:** Conversaciones ilimitadas, auto-responder, catálogo de productos

### Plan por Usuario
- Cobrar una suscripción mensual por usuario activo

### Plan por Mensaje
- Cobrar por mensaje procesado con IA

Para implementar esto, necesitarías:
1. Agregar tabla `subscriptions` en Supabase
2. Agregar middleware para verificar suscripción
3. Limitar funcionalidades según el plan

## Resumen

Para compartir FalaTudo:

1. **Despliega** la app en Vercel o VPS
2. **Configura** las variables de entorno en producción
3. **Habilita** el registro de usuarios en Supabase
4. **Comparte** la URL con tus usuarios
5. **Cada usuario** se registra, configura su negocio y conecta sus propias redes

El sistema maneja automáticamente el aislamiento de datos gracias a Supabase RLS.
