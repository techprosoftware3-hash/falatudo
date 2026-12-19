# Guía de App Review de Meta para FalaTudo

Para que FalaTudo funcione correctamente con Instagram y Facebook Messenger, es necesario pasar por el proceso de **App Review** de Meta. Los permisos `instagram_basic` y `pages_messaging` requieren aprobación previa.

## Permisos necesarios

### Instagram
- `instagram_basic` - Para leer mensajes de Instagram Direct
- `instagram_manage_messages` - Para enviar respuestas automáticas
- `pages_read_engagement` - Para acceder a la página conectada a Instagram

### Facebook Messenger
- `pages_messaging` - Para recibir y enviar mensajes por Messenger
- `pages_read_engagement` - Para acceder a información de la página

## Pasos para solicitar permisos

### 1. Crear la App en Meta for Developers

1. Ve a [developers.facebook.com](https://developers.facebook.com/)
2. Crea una nueva app:
   - Selecciona "Business" como tipo de app
   - Nombre: "FalaTudo" (o el nombre de tu negocio)
   - Contacto: tu email
3. Agrega el producto **Facebook Login**:
   - Configura el dominio de tu app
   - Configura el callback URL: `https://tu-dominio.com/api/oauth/callback`

### 2. Configurar Webhooks

#### Instagram Webhook
1. Agrega el producto **Instagram Graph API**
2. Configura el webhook:
   - Callback URL: `https://tu-dominio.com/api/webhook/instagram`
   - Verify Token: usa el valor de `META_VERIFY_TOKEN` en tu `.env`
3. Suscríbete a los campos:
   - `messages` - Para recibir mensajes entrantes

#### Messenger Webhook
1. Agrega el producto **Messenger**
2. Configura el webhook:
   - Callback URL: `https://tu-dominio.com/api/webhook/messenger`
   - Verify Token: usa el valor de `META_VERIFY_TOKEN` en tu `.env`
3. Suscríbete a los campos:
   - `messages` - Para recibir mensajes entrantes

### 3. Solicitar permisos en App Review

1. Ve a **App Review** en el dashboard de tu app
2. Clic en "Request" para cada permiso:
   - `instagram_basic`
   - `instagram_manage_messages`
   - `pages_messaging`
   - `pages_read_engagement`

3. Para cada permiso, completa el formulario:

#### Instagram Basic
- **Propósito**: "Permitir que los vendedores lean mensajes de Instagram Direct para responder con IA"
- **Video de demo**: Graba un video mostrando:
  - Tu página de negocio conectada a Instagram
  - La app recibiendo un mensaje de Instagram
  - La app mostrando el mensaje en el dashboard
  - La app sugiriendo una respuesta con IA

#### Instagram Manage Messages
- **Propósito**: "Permitir que la app envíe respuestas automáticas a clientes por Instagram Direct"
- **Video de demo**: Muestra:
  - Un cliente enviando un mensaje
  - La app generando una respuesta con IA
  - La respuesta siendo enviada automáticamente

#### Pages Messaging
- **Propósito**: "Permitir que los vendedores reciban y respondan mensajes de Facebook Messenger"
- **Video de demo**: Muestra:
  - Tu página de Facebook recibiendo mensajes
  - La app mostrando los mensajes en el dashboard
  - Respuestas enviadas automáticamente

### 4. Preparar el video de demo

Meta requiere un video de demostración para aprobar permisos de mensajería. El video debe mostrar:

1. **Contexto del negocio**:
   - Tu página de negocio/Instagram
   - Tu tipo de negocio (ej. tienda online, servicios)

2. **Flujo de usuario**:
   - Cliente envía mensaje por Instagram/Messenger
   - El mensaje aparece en FalaTudo
   - La IA sugiere una respuesta
   - El vendedor puede editar y enviar la respuesta
   - El cliente recibe la respuesta

3. **Configuración de la app**:
   - Cómo el vendedor conecta su cuenta
   - Cómo activa/desactiva auto-respuestas

### 5. Submit y esperar revisión

1. Después de completar el formulario y subir el video, envía la solicitud
2. Meta suele responder en 2-5 días hábiles
3. Recibirás un email con la decisión

### 6. Permisos en modo desarrollo

Mientras esperas la aprobación completa, puedes usar los permisos en **modo desarrollo**:

- Solo funcionará para usuarios que son **testers** de tu app
- Agrega testers en **Roles > Testers** en el dashboard
- Estos usuarios pueden usar todas las funcionalidades de Instagram/Messenger

## Alternativa: Embedded Signup

Para evitar el App Review completo, Meta ofrece **Embedded Signup** para WhatsApp:

1. Agrega el producto **WhatsApp Cloud API**
2. Configura el Embedded Signup en tu app
3. Los usuarios pueden conectar su WhatsApp directamente sin que tú necesites permisos globales
4. Esto NO funciona para Instagram o Messenger (aún requieren App Review)

## Referencias

- [Meta App Review Documentation](https://developers.facebook.com/docs/app-review)
- [Instagram Graph API](https://developers.facebook.com/docs/instagram)
- [Messenger Platform](https://developers.facebook.com/docs/messenger-platform)
- [WhatsApp Cloud API](https://developers.facebook.com/docs/whatsapp/cloud-api)

## Variables de entorno necesarias

```env
# Meta (Facebook/Instagram/WhatsApp/Messenger)
NEXT_PUBLIC_META_APP_ID=tu-app-id
META_APP_SECRET=tu-app-secret
META_VERIFY_TOKEN=un-token-aleatorio-seguro
```

El `META_VERIFY_TOKEN` debe ser un string aleatorio que usas para verificar que las solicitudes webhook vienen de Meta.
