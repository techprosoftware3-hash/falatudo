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
      "Vincula tu WhatsApp Business e Instagram para recibir mensajes aquí.",
    backToChat: "Volver al chat",
    whatsappTitle: "WhatsApp Business",
    whatsappDesc:
      "Recibe y responde mensajes de tu número comercial directamente en FalaTudo.",
    whatsappButton: "Conectar WhatsApp Business",
    instagramTitle: "Instagram",
    instagramDesc:
      "Atiende los DM de tu cuenta profesional sin salir de FalaTudo.",
    instagramButton: "Conectar Instagram",
    howTitle: "Cómo funciona",
    steps: [
      "Crea una app en developers.facebook.com y configura el producto WhatsApp / Instagram.",
      "Registra la URL de retorno (callback) del webhook apuntando a tu Vercel.",
      "Haz clic en conectar arriba y autoriza el acceso con tu cuenta Meta.",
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
      "Vincule seu WhatsApp Business e Instagram para receber mensagens aqui.",
    backToChat: "Voltar ao chat",
    whatsappTitle: "WhatsApp Business",
    whatsappDesc:
      "Receba e responda mensagens do seu número comercial direto pelo FalaTudo.",
    whatsappButton: "Conectar WhatsApp Business",
    instagramTitle: "Instagram",
    instagramDesc:
      "Atenda DMs da sua conta profissional sem sair do FalaTudo.",
    instagramButton: "Conectar Instagram",
    howTitle: "Como funciona",
    steps: [
      "Crie um app em developers.facebook.com e configure o produto WhatsApp / Instagram.",
      "Cadastre a URL de retorno (callback) do webhook apontando para sua Vercel.",
      "Clique em conectar acima e autorize o acesso com sua conta Meta.",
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
      "Link your WhatsApp Business and Instagram to receive messages here.",
    backToChat: "Back to chat",
    whatsappTitle: "WhatsApp Business",
    whatsappDesc:
      "Receive and reply to messages from your business number right in FalaTudo.",
    whatsappButton: "Connect WhatsApp Business",
    instagramTitle: "Instagram",
    instagramDesc:
      "Handle DMs from your professional account without leaving FalaTudo.",
    instagramButton: "Connect Instagram",
    howTitle: "How it works",
    steps: [
      "Create an app at developers.facebook.com and set up the WhatsApp / Instagram product.",
      "Register the webhook callback URL pointing to your Vercel deployment.",
      "Click connect above and authorize access with your Meta account.",
      "Messages arrive automatically and AI suggests replies in your language.",
    ],
    missingAppId: "Set NEXT_PUBLIC_META_APP_ID in .env.local",
    redirecting: "Redirecting...",
  },
};

export const translations = { es, pt, en } as const;

export type Translations = typeof pt;
