/**
 * ============================================================================
 * POTUDO FF — CONFIGURAÇÃO CENTRAL (site.config.js)
 * ============================================================================
 * Centralize aqui todos os links reais, produtos, demonstração e análise.
 * Nunca insira chaves secretas ou tokens privados neste arquivo público.
 *
 * Comportamento automático para campos vazios:
 * - Links não preenchidos exibem o botão correspondente como "Indisponível"
 *   (sem usar "#" ou endereços fictícios).
 * - Campos de produto vazios (descrição, benefícios, compatibilidade) não são
 *   exibidos até serem confirmados e preenchidos aqui.
 * - Produtos sem imagem configurada exibem capa tipográfica provisória.
 */

window.SITE_CONFIG = {
  // 1. Marca e identidade
  brand: {
    name: "POTUDO FF",
    subtitle: "Central oficial de vendas",
    prompt: "Escolha onde prefere realizar sua compra",
    logo: "./assets/logo-potudo.webp?v=2",
    // Links dos ícones sociais exibidos abaixo do nome (estilo Beacons)
    socials: {
      instagram: "https://www.instagram.com/potudoff?utm_source=ig_web_button_share_sheet&gwpx=ZDNlZDc0MzIxNw==",
      tiktok: "https://www.tiktok.com/@013minato?is_from_webapp=1&sender_device=pc",
      youtube: "https://youtube.com/@potudoff?si=IHMLu8vjCCFXXUhJ"
    }
  },

  // 2. Canais da página inicial
  channels: {
    discord: {
      title: "Comprar pelo Discord",
      description: "Adquira seu produto pelo nosso servidor oficial",
      url: "https://discord.gg/XDdZJN7hsy"
    },
    whatsapp: {
      title: "Comprar pelo WhatsApp",
      description: "Compre com atendimento personalizado",
      // Número oficial com DDI + DDD + número (somente dígitos)
      phone: "5513996824980",
      // Mensagem inicial opcional preenchida ao abrir a conversa
      message: "Olá! Gostaria de adquirir um produto da POTUDO FF"
    },
    site: {
      title: "Comprar pelo site",
      description: "Compre de forma rápida e automática"
    }
  },

  // 3. Produtos da loja integrada (exibidos exatamente nesta ordem)
  products: [
    {
      id: "painel-headtrick",
      name: "Painel Headtrick",
      price: 19.99,
      // TODO: Caminho ou URL da imagem oficial (ex: "./assets/painel-headtrick.jpg")
      image: "",
      // TODO: Preencha apenas com descrição confirmada
      description: "",
      // TODO: Liste apenas benefícios reais confirmados (ex: ["Item 1", "Item 2"])
      benefits: [],
      // TODO: Informe apenas a compatibilidade confirmada (ex: "Android e iOS")
      compatibility: "",
      // Links reais de checkout por sistema operacional
      checkoutUrls: {
        android: "https://zyrocheckout.com/checkout/v5/high/paine-headtrick-android",
        ios: "https://zyrocheckout.com/checkout/v5/high/painel-headtrick-ios"
      },
      // Vídeo de demonstração exibido logo abaixo deste card (entre os dois produtos)
      inlineDemo: {
        src: "./assets/painel-headtrick-demo.mp4?v=2",
        cover: "./assets/painel-headtrick-demo-cover.webp?v=2",
        width: 720,
        height: 720
      }
    },
    {
      id: "auxilio-de-mira",
      name: "Auxílio de Mira",
      price: 14.99,
      // TODO: Caminho ou URL da imagem oficial (ex: "./assets/auxilio-de-mira.jpg")
      image: "",
      // TODO: Preencha apenas com descrição confirmada
      description: "",
      // TODO: Liste apenas benefícios reais confirmados
      benefits: [],
      // TODO: Informe apenas a compatibilidade confirmada
      compatibility: "",
      // Links reais de checkout por sistema operacional
      checkoutUrls: {
        android: "https://zyrocheckout.com/checkout/v5/high/checkout-ipzgj3jm",
        ios: "https://zyrocheckout.com/checkout/v5/high/auxilio-de-mira-ios"
      },
      // Vídeo de demonstração exibido dentro do próprio card do Auxílio de Mira
      inlineDemo: {
        src: "./assets/auxilio-de-mira-demo.mp4?v=1",
        cover: "./assets/auxilio-de-mira-demo-cover.webp?v=1",
        width: 720,
        height: 720
      }
    }
  ],

  // 4. Serviço de análise e rastreamento (somente IDs públicos)
  analytics: {
    enabled: true,
    // Google Analytics 4 (ex: "G-XXXXXXXXXX")
    ga4MeasurementId: "",
    // Meta Pixel (ex: "123456789012345")
    metaPixelId: "",
    // TikTok Pixel (ex: "CXXXXXXXXXXXXXXXXX")
    tiktokPixelId: "",
    // Endpoint público de coleta de eventos no servidor próprio (opcional)
    endpoint: "/api/track"
  }
};
