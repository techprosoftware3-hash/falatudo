# Guía de configuración de Mercado Libre para FalaTudo

Para conectar Mercado Libre a FalaTudo, necesitas crear una aplicación en el Mercado Libre Developers.

## Pasos para crear la aplicación

### 1. Crear cuenta de desarrollador

1. Ve a [developers.mercadolibre.com](https://developers.mercadolibre.com/)
2. Regístrate con tu cuenta de Mercado Libre
3. Navega a "My Applications" → "Create Application"

### 2. Configurar la aplicación

Completa el formulario:
- **Name**: "FalaTudo" (o el nombre de tu negocio)
- **Description**: "Plataforma omnicanal para vendedores online"
- **Callback URL**: `https://tu-dominio.com/api/oauth/mercado-libre/callback`

### 3. Obtener credenciales

Después de crear la app, obtendrás:
- **App ID**: Tu `MERCADO_LIBRE_APP_ID`
- **Client Secret**: Tu `MERCADO_LIBRE_CLIENT_SECRET`

### 4. Configurar webhooks (opcional pero recomendado)

Para recibir mensajes automáticamente:

1. En tu aplicación, ve a la sección "Notifications"
2. Agrega un webhook con:
   - **Topic**: `messages`
   - **URL**: `https://tu-dominio.com/api/webhook/mercado-libre`

## Variables de entorno

Agrega esto a tu `.env.local`:

```env
MERCADO_LIBRE_APP_ID=tu-app-id
MERCADO_LIBRE_CLIENT_SECRET=tu-client-secret
MERCADO_LIBRE_REDIRECT_URI=https://tu-dominio.com/api/oauth/mercado-libre/callback
```

## Flujo de OAuth

1. El usuario hace clic en "Conectar Mercado Libre"
2. Es redirigido a `auth.mercadolibre.com/authorization`
3. El usuario autoriza la aplicación
4. Mercado Libre redirige al callback con un `code`
5. El backend intercambia el `code` por un `access_token` y `refresh_token`
6. Los tokens se guardan en la base de datos

## Refresh Tokens

Los tokens de Mercado Libre expiran en 6 horas por defecto. El sistema guarda el `refresh_token` para poder renovar el `access_token` automáticamente.

Para implementar el refresh automático, puedes agregar un cron job o un endpoint que:

1. Verifique si el token está por expirar
2. Use el refresh token para obtener un nuevo access token
3. Actualice la base de datos con el nuevo token

## Permisos necesarios

La aplicación necesita:
- `read` - Para leer mensajes de compradores
- `write` - Para enviar respuestas automáticas

## Documentación oficial

- [Mercado Libre OAuth](https://developers.mercadolibre.com/es_ar/authorization-and-authentication)
- [Mercado Libre Messages API](https://developers.mercadolibre.com/es_ar/messages-api)
- [Mercado Libre Notifications](https://developers.mercadolibre.com/es_ar/notifications)
