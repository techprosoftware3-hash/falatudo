export type Locale = "es" | "pt" | "en";

export const locales: Locale[] = ["es", "pt", "en"];

export const localeNames: Record<Locale, string> = {
  es: "Español",
  pt: "Português",
  en: "English",
};

const es = {
  common: {
    appName: "FalaTudo",
    logOut: "Cerrar sesión",
    location: "Caxias do Sul — RS",
  },
  login: {
    subtitle: "Atención por WhatsApp e Instagram con IA",
    email: "Email",
    password: "Contraseña",
    submit: "Iniciar sesión",
    submitting: "Ingresando...",
    error: "Email o contraseña incorrectos. Intenta de nuevo.",
  },
  dashboard: {
    loading: "Cargando...",
    noConversations: "Aún no hay conversaciones.",
    connectCta: "Conectar WhatsApp o Instagram",
    connectChannels: "Conectar canales",
    selectConversation: "Selecciona una conversación para empezar",
    typeMessage: "Escribe un mensaje",
    suggest: "Sugerir respuesta con IA",
    suggesting: "Generando sugerencia...",
  },
  conectar: {
    title: "Conectar canales",
    subtitle:
      "Vincula WhatsApp, Instagram, Messenger y Mercado Libre para recibir mensajes aquí.",
    backToChat: "Volver al chat",
    whatsappTitle: "WhatsApp Business",
    whatsappDesc:
      "Recibe y responde mensajes de tu número comercial directamente en FalaTudo.",
    whatsappButton: "Conectar WhatsApp Business",
    instagramTitle: "Instagram",
    instagramDesc:
      "Atiende los DM de tu cuenta profesional sin salir de FalaTudo.",
    instagramButton: "Conectar Instagram",
    messengerTitle: "Facebook Messenger",
    messengerDesc:
      "Gestiona mensajes de tu página de Facebook Messenger con IA.",
    messengerButton: "Conectar Messenger",
    mercadoLibreTitle: "Mercado Libre",
    mercadoLibreDesc:
      "Atiende a compradores de Mercado Libre desde un solo lugar.",
    mercadoLibreButton: "Conectar Mercado Libre",
    howTitle: "Cómo funciona",
    steps: [
      "Crea una app en developers.facebook.com para Meta (WhatsApp/Instagram/Messenger) y Mercado Libre.",
      "Registra las URLs de webhook apuntando a tu servidor.",
      "Haz clic en conectar arriba y autoriza el acceso con tus cuentas.",
      "Los mensajes llegan automáticamente y la IA sugiere respuestas en tu idioma.",
    ],
    missingAppId: "Configura NEXT_PUBLIC_META_APP_ID en .env.local",
    redirecting: "Redirigiendo...",
  },
};

const pt = {
  common: {
    appName: "FalaTudo",
    logOut: "Sair",
    location: "Caxias do Sul — RS",
  },
  login: {
    subtitle: "Atendimento WhatsApp & Instagram com IA",
    email: "Email",
    password: "Senha",
    submit: "Entrar",
    submitting: "Entrando...",
    error: "Email ou senha incorretos. Tente novamente.",
  },
  dashboard: {
    loading: "Carregando...",
    noConversations: "Nenhuma conversa ainda.",
    connectCta: "Conectar WhatsApp ou Instagram",
    connectChannels: "Conectar canais",
    selectConversation: "Selecione uma conversa para começar",
    typeMessage: "Digite uma mensagem",
    suggest: "Sugerir resposta com IA",
    suggesting: "Gerando sugestão...",
  },
  conectar: {
    title: "Conectar canais",
    subtitle:
      "Vincule WhatsApp, Instagram, Messenger e Mercado Libre para receber mensagens aqui.",
    backToChat: "Voltar ao chat",
    whatsappTitle: "WhatsApp Business",
    whatsappDesc:
      "Receba e responda mensagens do seu número comercial direto pelo FalaTudo.",
    whatsappButton: "Conectar WhatsApp Business",
    instagramTitle: "Instagram",
    instagramDesc:
      "Atenda DMs da sua conta profissional sem sair do FalaTudo.",
    instagramButton: "Conectar Instagram",
    messengerTitle: "Facebook Messenger",
    messengerDesc:
      "Gerencie mensagens da sua página do Facebook Messenger com IA.",
    messengerButton: "Conectar Messenger",
    mercadoLibreTitle: "Mercado Libre",
    mercadoLibreDesc:
      "Atenda compradores do Mercado Libre em um só lugar.",
    mercadoLibreButton: "Conectar Mercado Libre",
    howTitle: "Como funciona",
    steps: [
      "Crie um app em developers.facebook.com para Meta (WhatsApp/Instagram/Messenger) e Mercado Libre.",
      "Cadastre as URLs de webhook apontando para seu servidor.",
      "Clique em conectar acima e autorize o acesso com suas contas.",
      "As mensagens chegam automaticamente e a IA sugere respostas no seu idioma.",
    ],
    missingAppId: "Configure NEXT_PUBLIC_META_APP_ID no .env.local",
    redirecting: "Redirecionando...",
  },
};

const en = {
  common: {
    appName: "FalaTudo",
    logOut: "Log out",
    location: "Caxias do Sul — RS",
  },
  login: {
    subtitle: "WhatsApp & Instagram support with AI",
    email: "Email",
    password: "Password",
    submit: "Sign in",
    submitting: "Signing in...",
    error: "Incorrect email or password. Please try again.",
  },
  dashboard: {
    loading: "Loading...",
    noConversations: "No conversations yet.",
    connectCta: "Connect WhatsApp or Instagram",
    connectChannels: "Connect channels",
    selectConversation: "Select a conversation to start",
    typeMessage: "Type a message",
    suggest: "Suggest AI reply",
    suggesting: "Generating suggestion...",
  },
  conectar: {
    title: "Connect channels",
    subtitle:
      "Link WhatsApp, Instagram, Messenger, and Mercado Libre to receive messages here.",
    backToChat: "Back to chat",
    whatsappTitle: "WhatsApp Business",
    whatsappDesc:
      "Receive and reply to messages from your business number right in FalaTudo.",
    whatsappButton: "Connect WhatsApp Business",
    instagramTitle: "Instagram",
    instagramDesc:
      "Handle DMs from your professional account without leaving FalaTudo.",
    instagramButton: "Connect Instagram",
    messengerTitle: "Facebook Messenger",
    messengerDesc:
      "Manage messages from your Facebook Messenger page with AI.",
    messengerButton: "Connect Messenger",
    mercadoLibreTitle: "Mercado Libre",
    mercadoLibreDesc:
      "Handle Mercado Libre buyers in one place.",
    mercadoLibreButton: "Connect Mercado Libre",
    howTitle: "How it works",
    steps: [
      "Create an app at developers.facebook.com for Meta (WhatsApp/Instagram/Messenger) and Mercado Libre.",
      "Register webhook URLs pointing to your server.",
      "Click connect above and authorize access with your accounts.",
      "Messages arrive automatically and AI suggests replies in your language.",
    ],
    missingAppId: "Set NEXT_PUBLIC_META_APP_ID in .env.local",
    redirecting: "Redirecting...",
  },
};

export const translations = { es, pt, en } as const;

export type Translations = typeof pt;
