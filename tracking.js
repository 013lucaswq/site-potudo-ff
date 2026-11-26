/**
 * ============================================================================
 * POTUDO FF — ANÁLISE CENTRALIZADA DE EVENTOS
 * ============================================================================
 * Eventos consistentes:
 * - page_view (apenas na abertura inicial)
 * - purchase_channel_click (channel: "discord" | "whatsapp" | "site")
 * - checkout_click (product_id) -> tratado como intenção de compra
 * - demo_click
 *
 * Vendas confirmadas são registradas apenas mediante confirmação externa
 * da plataforma de pagamento (via webhook no servidor).
 */

(function () {
  const STORAGE_KEY = "potudo_analytics_v2";
  const cfg = (window.SITE_CONFIG && window.SITE_CONFIG.analytics) || {};
  const enabled = cfg.enabled !== false;

  let pageViewSent = false;

  function defaultState() {
    return {
      pageViews: 0,
      channels: {
        discord: 0,
        whatsapp: 0,
        site: 0
      },
      checkoutClicks: {},
      demoClicks: 0,
      confirmedSales: 0,
      lastUpdated: new Date().toISOString()
    };
  }

  function loadLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        ...defaultState(),
        ...parsed,
        channels: { ...defaultState().channels, ...(parsed.channels || {}) },
        checkoutClicks: parsed.checkoutClicks || {}
      };
    } catch {
      return defaultState();
    }
  }

  function saveLocal(state) {
    state.lastUpdated = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignora erro em modo privado restrito
    }
  }

  function detectSource() {
    const params = new URLSearchParams(window.location.search);
    const utm = params.get("utm_source");
    if (utm) return utm.toLowerCase();

    const ua = navigator.userAgent || "";
    if (/BytedanceWebview|TikTok|musical_ly|Aweme/i.test(ua)) return "tiktok_inapp";
    if (/Instagram/i.test(ua)) return "instagram_inapp";
    return "direct";
  }

  function initProviders() {
    if (!enabled) return;

    // Google Analytics 4
    if (cfg.ga4MeasurementId) {
      const id = cfg.ga4MeasurementId.trim();
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () {
        window.dataLayer.push(arguments);
      };
      window.gtag("js", new Date());
      window.gtag("config", id, { send_page_view: false });

      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
      document.head.appendChild(script);
    }

    // Meta Pixel
    if (cfg.metaPixelId) {
      const id = cfg.metaPixelId.trim();
      !(function (f, b, e, v, n, t, s) {
        if (f.fbq) return;
        n = f.fbq = function () {
          n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        if (!f._fbq) f._fbq = n;
        n.push = n;
        n.loaded = true;
        n.version = "2.0";
        n.queue = [];
        t = b.createElement(e);
        t.async = true;
        t.src = v;
        s = b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t, s);
      })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      window.fbq("init", id);
    }

    // TikTok Pixel
    if (cfg.tiktokPixelId) {
      const id = cfg.tiktokPixelId.trim();
      !(function (w, d, t) {
        w.TiktokAnalyticsObject = t;
        const ttq = (w[t] = w[t] || []);
        ttq.methods = [
          "page",
          "track",
          "identify",
          "instances",
          "debug",
          "on",
          "off",
          "once",
          "ready",
          "alias",
          "group",
          "enableCookie",
          "disableCookie"
        ];
        ttq.setAndDefer = function (obj, method) {
          obj[method] = function () {
            obj.push([method].concat(Array.prototype.slice.call(arguments, 0)));
          };
        };
        for (let i = 0; i < ttq.methods.length; i++) {
          ttq.setAndDefer(ttq, ttq.methods[i]);
        }
        ttq.load = function (pixelId) {
          const s = d.createElement("script");
          s.type = "text/javascript";
          s.async = true;
          s.src = `https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${encodeURIComponent(pixelId)}&lib=${t}`;
          const first = d.getElementsByTagName("script")[0];
          first.parentNode.insertBefore(s, first);
        };
        ttq.load(id);
      })(window, document, "ttq");
    }
  }

  function dispatchProviders(eventName, params = {}) {
    if (!enabled) return;

    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params);
    }

    if (typeof window.fbq === "function") {
      if (eventName === "page_view") {
        window.fbq("track", "PageView");
      } else if (eventName === "checkout_click") {
        window.fbq("track", "InitiateCheckout", {
          content_ids: [params.product_id],
          value: params.price,
          currency: "BRL"
        });
      } else {
        window.fbq("trackCustom", eventName, params);
      }
    }

    if (window.ttq && typeof window.ttq.track === "function") {
      if (eventName === "page_view") {
        window.ttq.page();
      } else if (eventName === "checkout_click") {
        window.ttq.track("InitiateCheckout", {
          content_id: params.product_id,
          value: params.price,
          currency: "BRL"
        });
      } else {
        window.ttq.track(eventName, params);
      }
    }
  }

  function sendBeacon(eventName, params = {}) {
    if (!enabled || !cfg.endpoint) return;
    if (window.location.protocol !== "http:" && window.location.protocol !== "https:") return;

    const host = window.location.hostname || "";
    const isExternalEndpoint = /^https?:\/\//i.test(cfg.endpoint);
    const isLocalNodeServer =
      host === "localhost" ||
      host === "127.0.0.1" ||
      host.startsWith("192.168.") ||
      host.endsWith(".trycloudflare.com");

    // Evita requisições 404 ao endpoint relativo /api/track em hospedagem estática (ex: Hostinger)
    if (!isExternalEndpoint && !isLocalNodeServer) return;

    const payload = JSON.stringify({
      event: eventName,
      params,
      source: detectSource(),
      timestamp: new Date().toISOString()
    });

    try {
      if (navigator.sendBeacon) {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon(cfg.endpoint, blob);
      } else {
        fetch(cfg.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true
        }).catch(() => {});
      }
    } catch {
      // Sem bloqueio de navegação
    }
  }

  const analytics = {
    init() {
      initProviders();
      this.trackPageView();
    },

    trackPageView() {
      if (!enabled || pageViewSent) return;
      pageViewSent = true;

      const state = loadLocal();
      state.pageViews += 1;
      saveLocal(state);

      const params = { source: detectSource() };
      dispatchProviders("page_view", params);
      sendBeacon("page_view", params);
    },

    trackChannelClick(channel) {
      if (!enabled) return;
      if (channel !== "discord" && channel !== "whatsapp" && channel !== "site") return;

      const state = loadLocal();
      state.channels[channel] = (state.channels[channel] || 0) + 1;
      saveLocal(state);

      const params = { channel };
      dispatchProviders("purchase_channel_click", params);
      sendBeacon("purchase_channel_click", params);
    },

    trackCheckoutClick(product, os = "") {
      if (!enabled || !product) return;

      const state = loadLocal();
      state.checkoutClicks[product.id] = (state.checkoutClicks[product.id] || 0) + 1;
      saveLocal(state);

      const params = {
        product_id: product.id,
        product_name: product.name,
        price: Number(product.price) || 0,
        os: os || undefined,
        intent: "purchase_intent"
      };
      dispatchProviders("checkout_click", params);
      sendBeacon("checkout_click", params);
    },

    trackDemoClick(mode) {
      if (!enabled) return;

      const state = loadLocal();
      state.demoClicks += 1;
      saveLocal(state);

      const params = { mode };
      dispatchProviders("demo_click", params);
      sendBeacon("demo_click", params);
    },

    getLocalSummary() {
      return loadLocal();
    },

    resetLocalSummary() {
      saveLocal(defaultState());
    }
  };

  window.POTUDO_ANALYTICS = analytics;
})();
